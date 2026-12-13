import * as THREE from 'three';

const SELECTION_GLOW_STRENGTH = { group: 0.9, subgroup: 1.05, single: 1.2, multi: 1.2 };

export class BarBuilder {
    constructor(scene, camera, renderer, registry, onSceneChanged) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.registry = registry;
        this.onSceneChanged = onSceneChanged;

        this.modules = [];
        this.selectedModule = null;
        this.selectionMode = 'single'; // grupa, podgrupa, pojedynczy obiekt lub wybór wielokrotny
        this.selectionSubgroup = null; // 'bars' | 'back' | null
        this.socketHandles = []; // Kropki połączeniowe 3D

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        // Podgląd pod myszką (Ghost Preview)
        this.ghostModule = null;
        this.ghostModelKey = null;
        this.ghostRotation = 0;
        this.ghostSnapContext = null;
        this.lastGhostIntersect = null;
        this.highlightGhost = false;
        this.isShiftDown = false;
        this.onGhostChanged = null; // callback (isGhostActive, isShiftDown)
        this.onSingleModulePlaced = null; // callback (moduleData) po postawieniu pojedynczego elementu

        // Materiał kropki połączeniowej (złota świecąca kropka w stylu Artbar)
        this.socketGeom = new THREE.SphereGeometry(0.14, 16, 16);
        this.socketMat = new THREE.MeshBasicMaterial({
            color: 0xFACB7D,
            transparent: true,
            opacity: 0.95
        });
        // Wspólne geometrie i materiały uchwytów złączy (tworzone raz, żeby nie wyciekała pamięć GPU)
        this.socketHitGeom = new THREE.SphereGeometry(0.35, 8, 8);
        this.socketHitMat = new THREE.MeshBasicMaterial({ visible: false });
        this.socketRingGeom = new THREE.RingGeometry(0.18, 0.23, 24);
        this.socketRingGeom.rotateX(-Math.PI / 2);
        this.socketRingMat = new THREE.MeshBasicMaterial({
            color: 0xFACB7D,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.6
        });

        // Wykrywanie kolizji: obrys modułu na podłodze liczony z geometrii szablonu
        this.footprintCache = new Map();
        this.collisionTolerance = 0.05; // do ok. 10 cm zachodzenia obrysów (styki, wewnętrzne narożniki) nie jest kolizją
        this.ghostBlocked = false;
        this.lastPlaceBlocked = false;
        this._idSeq = 0;

        this.highlightedModules = new Set();
        this.nextGroupId = 1;

        // Zapamiętanie stanu podniesionego obiektu do przeniesienia (move/pickup)
        this.pickedUpOriginal = null;
        this.ghostGroupItems = null;

        // Trójwymiarowe strzałki przesuwania podglądu (dla ekranów dotykowych)
        this.moveGizmo = null;
        this.moveGizmoArrows = [];
        this.moveGizmoFrame = null;
        this.activeMoveArrow = null;
        this.pickedUpGroupOriginal = null;

        // Reguła „regał/lodówka za barem": ten sam obrót, zaplecze leży za barem w strefie obsługi.
        // depth = odległość środków wzdłuż osi baru (m), overlap = minimalne zachodzenie na siebie wzdłuż frontu (m)
        this.backRule = { minDepth: 0.7, maxDepth: 2.6, minOverlap: 0.2 };

        // Haki ustawiane przez aplikację (wygląd i LED są przypisane do numeru układu)
        this.onGroupSplit = null;      // (staryNumer, nowyNumer) – odcięta część dostaje kopię wyglądu
        this.onGroupMerge = null;
        this.sceneChangeDepth = 0;
        this.sceneChangePending = false;
        this.onGroupsChanged = null;   // (zmienioneModuły) – po przenumerowaniu układów
        this.isGroupPinned = () => false;  // układ właśnie edytowany w panelu (jego numer nie może przepaść)
        this.hasOwnLook = () => false;     // czy układ ma własny wygląd/LED
        this.lastSync = null;          // wynik ostatniej synchronizacji { changed, joined }
    }

    /** Zapewnia numer układu modułowi (łącząc go z połączonymi sąsiadami, jeśli ich nie mają). */
    ensureGroupId(mod) {
        if (!mod) return null;
        if (!mod.groupId) {
            const id = this.nextGroupId++;
            const linked = this.getConnectedModules(mod);
            const existing = linked.find(m => m.groupId);
            const gid = existing ? existing.groupId : id;
            linked.forEach(m => { if (!m.groupId) m.groupId = gid; });
            mod.groupId = gid;
        }
        return mod.groupId;
    }

    /** Moduły należące do tego samego układu (postawionego razem) albo połączone ze sobą. */
    getGroupMembers(mod) {
        if (!mod) return [];
        if (mod.groupId) {
            const g = this.modules.filter(m => m.groupId === mod.groupId);
            if (g.length) return g;
        }
        return this.getConnectedModules(mod);
    }

    isBarModuleKey(modelKey) {
        return modelKey === 'BAR_STRAIGHT' || modelKey === 'BAR_CORNER_RIGHT' || modelKey === 'BAR_CORNER_LEFT' || modelKey === 'BAR_CORNER';
    }

    isBackModuleKey(modelKey) {
        return modelKey === 'BACK_SHELF' || modelKey === 'BACK_FRIDGE' || modelKey === 'BACK_FRIDGE_SLIM';
    }

    getSubgroupTypeFor(mod) {
        if (!mod) return null;
        if (this.isBarModuleKey(mod.modelKey)) return 'bars';
        if (this.isBackModuleKey(mod.modelKey)) return 'back';
        return null;
    }

    /** Podgrupa typu w ramach układu: same bary ALBO samo zaplecze (regały + lodówki). */
    getSubgroupMembers(mod) {
        if (!mod) return [];
        const group = this.getGroupMembers(mod);
        const type = this.getSubgroupTypeFor(mod);
        if (type === 'bars') return group.filter(m => this.isBarModuleKey(m.modelKey));
        if (type === 'back') return group.filter(m => this.isBackModuleKey(m.modelKey));
        return [mod];
    }

    /** Dodaje poświatę w przebiegu, który już renderuje materiały modułu. */
    prepareSelectionGlow(moduleData) {
        const strength = { value: 0 };
        const materials = new Map();
        const prepareMaterial = (source) => {
            if (!source?.isMeshStandardMaterial) return source;
            if (materials.has(source)) return materials.get(source);

            // Fronty i inne edytowalne materiały mają już osobną instancję.
            const material = source.userData.isInstanceMaterial ? source : source.clone();
            material.userData.isInstanceMaterial = true;
            const compile = source.onBeforeCompile;
            const cacheKey = source.customProgramCacheKey();
            material.onBeforeCompile = function (shader, renderer) {
                compile.call(this, shader, renderer);
                shader.uniforms.selectionGlowStrength = strength;
                shader.fragmentShader = shader.fragmentShader
                    .replace('#include <common>', '#include <common>\nuniform float selectionGlowStrength;')
                    .replace('#include <opaque_fragment>', `
                        if (selectionGlowStrength > 0.0) {
                            vec3 viewDir = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);
                            float rim = 1.0 - clamp(abs(dot(nonPerturbedNormal, viewDir)), 0.0, 1.0);
                            outgoingLight += vec3(1.0, 0.52, 0.13) * selectionGlowStrength * (0.25 + 0.85 * rim * rim);
                        }
                        #include <opaque_fragment>
                    `);
            };
            material.customProgramCacheKey = () => cacheKey + '|selection-glow';
            material.needsUpdate = true;
            materials.set(source, material);
            return material;
        };

        moduleData.mesh.getObjectByName('PivotCalibrationNode')?.traverse(object => {
            if (!object.isMesh || object.userData.isLedMesh) return;
            object.material = Array.isArray(object.material)
                ? object.material.map(prepareMaterial)
                : prepareMaterial(object.material);
        });
        return strength;
    }

    updateSelectionGlow() {
        const targets = new Set(this.getSelectedMoveTargets());
        this.highlightedModules.forEach(moduleData => {
            if (!targets.has(moduleData)) moduleData.selectionGlow.value = 0;
        });
        targets.forEach(moduleData => {
            moduleData.selectionGlow ??= this.prepareSelectionGlow(moduleData);
        });
        this.highlightedModules = targets;
        this.setSelectionGlowVisible(true);
    }

    setSelectionGlowVisible(visible) {
        const strength = visible ? SELECTION_GLOW_STRENGTH[this.selectionMode] : 0;
        this.highlightedModules.forEach(moduleData => {
            moduleData.selectionGlow.value = strength;
        });
    }

    /**
     * Zwraca liczbę poszczególnych elementów w scenie
     */
    getStats() {
        const counts = {
            BAR_STRAIGHT: 0,
            BAR_CORNER: 0,
            BAR_CORNER_RIGHT: 0,
            BAR_CORNER_LEFT: 0,
            BACK_SHELF: 0,
            BACK_FRIDGE: 0,
            BACK_FRIDGE_SLIM: 0,
            totalFrontMeters: 0
        };

        this.modules.forEach(m => {
            if (m.modelKey === 'BAR_STRAIGHT') {
                counts.BAR_STRAIGHT++;
                counts.totalFrontMeters += 1.5;
            } else if (m.modelKey === 'BAR_CORNER_RIGHT' || m.modelKey === 'BAR_CORNER') {
                counts.BAR_CORNER_RIGHT++;
                counts.BAR_CORNER++;
                counts.totalFrontMeters += 0.95;
            } else if (m.modelKey === 'BAR_CORNER_LEFT') {
                counts.BAR_CORNER_LEFT++;
                counts.BAR_CORNER++;
                counts.totalFrontMeters += 0.95;
            } else if (m.modelKey === 'BACK_SHELF') {
                counts.BACK_SHELF++;
            } else if (m.modelKey === 'BACK_FRIDGE') {
                counts.BACK_FRIDGE++;
            } else if (m.modelKey === 'BACK_FRIDGE_SLIM') {
                counts.BACK_FRIDGE_SLIM++;
            }
        });

        return counts;
    }

    notifyChange() {
        if (this.sceneChangeDepth) {
            this.sceneChangePending = true;
            return;
        }
        if (this.selectedModule) this.updateSelectionGlow();
        if (this.onSceneChanged) {
            this.onSceneChanged(this.getStats());
        }
    }

    batchSceneChanges(change) {
        this.sceneChangeDepth++;
        try {
            return change();
        } finally {
            this.sceneChangeDepth--;
            if (!this.sceneChangeDepth && this.sceneChangePending) {
                this.sceneChangePending = false;
                this.notifyChange();
            }
        }
    }

    // Podniesiony moduł przechowuje grafikę do zatwierdzenia lub anulowania przesunięcia.
    getTrackedModules() {
        return [
            ...this.modules,
            ...(this.pickedUpGroupOriginal?.modules || []),
            ...(this.pickedUpOriginal ? [this.pickedUpOriginal] : [])
        ];
    }

    captureLayout() {
        return this.getTrackedModules().map(mod => ({
            id: mod.id,
            modelKey: mod.modelKey,
            position: mod.position.toArray(),
            rotationY: mod.rotationY,
            groupId: mod.groupId ?? null,
            attachedTo: mod.attachedTo ?? null
        }));
    }

    restoreLayout(layout) {
        this.deselectModule();
        const kept = new Map(layout.map(mod => [mod.id, mod.modelKey]));
        for (const mod of [...this.modules]) {
            if (kept.get(mod.id) !== mod.modelKey) this.removeModule(mod);
        }
        const existing = new Map(this.modules.map(mod => [mod.id, mod]));
        const ordered = [];
        for (const saved of layout) {
            const pos = new THREE.Vector3().fromArray(saved.position);
            const mod = existing.get(saved.id) || this.addModule(saved.modelKey, pos, saved.rotationY, saved);
            if (!mod) continue;
            mod.position.copy(pos);
            mod.rotationY = mod.mesh.rotation.y = saved.rotationY;
            mod.groupId = saved.groupId;
            mod.attachedTo = saved.attachedTo;
            ordered.push(mod);
        }
        this.modules = ordered;
        this.notifyChange();
    }

    disposeObjectResources(root) {
        if (!root) return;
        const materials = new Set();
        root.traverse(child => {
            if (!child.isMesh) return;
            if (child.geometry?.userData?.isInstanceGeometry) {
                child.geometry.dispose();
            }
            if (!child.material) return;
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach(mat => materials.add(mat));
        });
        for (const mat of materials) {
            if (!mat) continue;
            if (mat.map?.userData?.isFrontClone) {
                mat.map.dispose();
                mat.map = null;
            }
            if (mat.userData?.isInstanceMaterial) {
                mat.dispose();
            }
        }
    }

    _applyGhostMaterialStyle(root) {
        if (!root) return;
        const makeFaded = (m) => {
            const target = m.userData?.isInstanceMaterial ? m : m.clone();
            target.transparent = true;
            target.opacity = 0.55;
            target.depthWrite = false;
            target.userData = { ...(target.userData || {}), isInstanceMaterial: true };
            return target;
        };
        root.traverse(child => {
            if (child.isMesh && child.material) {
                child.material = Array.isArray(child.material)
                    ? child.material.map(makeFaded)
                    : makeFaded(child.material);
            }
        });
    }

    clearScene() {
        this.deselectModule();
        this.cancelGhost();

        this.modules.forEach(m => {
            this.scene.remove(m.mesh);
            this.disposeObjectResources(m.mesh);
        });
        this.modules = [];
        this.notifyChange();
    }

    /**
     * Eksportuje stan układu wraz z bitmapą do obiektu JSON
     */
    exportProject(brandingDataUrl = null, brandingSettings = null, ledSettings = null) {
        return {
            app: 'ArtbarConfigurator',
            version: '1.0',
            savedAt: new Date().toISOString(),
            brandingDataUrl: brandingDataUrl,
            brandingSettings: brandingSettings,
            ledSettings: ledSettings,
            modules: this.modules.map(m => ({
                id: m.id,
                modelKey: m.modelKey,
                position: {
                    x: Number(m.mesh.position.x.toFixed(4)),
                    y: Number(m.mesh.position.y.toFixed(4)),
                    z: Number(m.mesh.position.z.toFixed(4))
                },
                rotationY: Number(m.rotationY.toFixed(4)),
                groupId: m.groupId || null
            }))
        };
    }

    /**
     * Wczytuje układ z obiektu JSON
     */
    /**
     * Sprawdza cały plik projektu przed zmianą sceny. Zwraca listę poprawnych modułów albo rzuca błąd
     * (wtedy scena zostaje nietknięta).
     */
    validateProjectModules(projectData) {
        if (!projectData || typeof projectData !== 'object' || !Array.isArray(projectData.modules)) {
            throw new Error('Niepoprawny format pliku konfiguracji Artbar.');
        }
        if (projectData.modules.length > 500) {
            throw new Error('Plik zawiera zbyt wiele modułów.');
        }
        const known = this.registry.templates;
        const num = (v) => {
            const n = typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);
            return Number.isFinite(n) ? n : NaN;
        };
        return projectData.modules.map((item, i) => {
            const where = `moduł ${i + 1}`;
            if (!item || typeof item !== 'object') throw new Error(`Niepoprawny ${where}.`);
            if (typeof item.modelKey !== 'string' || !known.has(item.modelKey)) {
                throw new Error(`Nieznany typ elementu (${where}).`);
            }
            const p = item.position || {};
            const x = num(p.x), y = num(p.y ?? 0), z = num(p.z);
            const rot = num(item.rotationY ?? 0);
            if ([x, y, z, rot].some(Number.isNaN) || Math.abs(x) > 200 || Math.abs(z) > 200 || Math.abs(y) > 5) {
                throw new Error(`Niepoprawna pozycja lub obrót (${where}).`);
            }
            const gid = num(item.groupId);
            return {
                modelKey: item.modelKey,
                position: new THREE.Vector3(x, y, z),
                rotationY: rot,
                groupId: Number.isInteger(gid) && gid > 0 ? gid : null
            };
        });
    }

    importProject(projectData) {
        const modules = this.validateProjectModules(projectData);

        this.clearScene();

        modules.forEach(item => {
            this.addModule(item.modelKey, item.position, item.rotationY, { groupId: item.groupId });
        });

        this.notifyChange();
        // Stare projekty: regał postawiony osobno za barem trafia do jego układu (zapisane układy nie są rozdzielane)
        this.syncGroups({ allowSplit: false });
        return {
            brandingDataUrl: projectData.brandingDataUrl || null,
            brandingSettings: projectData.brandingSettings || null,
            ledSettings: projectData.ledSettings || null
        };
    }

    /**
     * Stawia moduł w konkretnym punkcie i o zadanym kącie
     */
    addModule(modelKey, position = new THREE.Vector3(), rotationY = 0, { id, groupId = null, attachedTo = null } = {}) {
        const mesh = this.registry.instantiate(modelKey);
        if (!mesh) return null;

        mesh.position.copy(position);
        mesh.rotation.y = rotationY;
        this.scene.add(mesh);

        const moduleData = {
            id: id ?? this.createModuleId(),
            modelKey: modelKey,
            mesh: mesh,
            position: mesh.position,
            rotationY: rotationY,
            groupId,
            attachedTo
        };

        if (groupId) this.nextGroupId = Math.max(this.nextGroupId, groupId + 1);
        this.modules.push(moduleData);
        if (this.onModuleAdded) {
            this.onModuleAdded(moduleData);
        }
        this.notifyChange();
        return moduleData;
    }

    /** Unikalny identyfikator modułu (wcześniej Date.now() + losowa liczba 0–999 potrafiło się powtórzyć). */
    createModuleId() {
        const rand = (typeof crypto !== 'undefined' && crypto.randomUUID)
            ? crypto.randomUUID().slice(0, 8)
            : Math.random().toString(36).slice(2, 10);
        let id;
        do {
            id = `mod_${Date.now().toString(36)}_${(++this._idSeq).toString(36)}_${rand}`;
        } while (this.modules.some(m => m.id === id));
        return id;
    }

    removeModule(moduleData) {
        if (!moduleData) return;
        if (this.selectedModule === moduleData) {
            this.deselectModule();
        }

        const idx = this.modules.indexOf(moduleData);
        if (idx !== -1) {
            this.scene.remove(moduleData.mesh);
            this.disposeObjectResources(moduleData.mesh);
            this.modules.splice(idx, 1);
            this.notifyChange();
        }
    }

    /** Usuwa zaznaczenie; zwraca liczbę usuniętych modułów (0, gdy nic nie było zaznaczone). */
    removeSelected() {
        if (!this.selectedModule) return 0;
        const targets = this.selectionMode === 'multi' ? [...this.multiSelection] : [this.selectedModule];
        this.batchSceneChanges(() => {
            targets.forEach(mod => this.removeModule(mod));
            this.syncGroups();
        });
        return targets.length;
    }

    // ==========================================
    // KOLIZJE
    // ==========================================

    /** Prostokąt zajmowany przez moduł na podłodze, w układzie lokalnym (bez obrotu). */
    getLocalFootprint(modelKey) {
        const key = modelKey === 'BAR_CORNER' ? 'BAR_CORNER_RIGHT' : modelKey;
        if (this.footprintCache.has(key)) return this.footprintCache.get(key);
        const mesh = this.registry.instantiate(key);
        if (!mesh) return null;
        mesh.position.set(0, 0, 0);
        mesh.rotation.set(0, 0, 0);
        mesh.updateMatrixWorld(true);
        const box = new THREE.Box3();
        mesh.traverse(child => {
            if (!child.isMesh || !child.geometry || child.userData?.isLedMesh || child.userData?.isLogoPlane) return;
            if (!child.geometry.boundingBox) child.geometry.computeBoundingBox();
            box.union(child.geometry.boundingBox.clone().applyMatrix4(child.matrixWorld));
        });
        this.disposeObjectResources(mesh);
        if (box.isEmpty()) return null;
        const fp = { minX: box.min.x, maxX: box.max.x, minZ: box.min.z, maxZ: box.max.z };
        this.footprintCache.set(key, fp);
        return fp;
    }

    /** Obrys modułu w świecie (AABB w płaszczyźnie XZ), pomniejszony o tolerancję styku. */
    getWorldFootprint(modelKey, position, rotationY) {
        const local = this.getLocalFootprint(modelKey);
        if (!local) return null;
        const cos = Math.cos(rotationY), sin = Math.sin(rotationY);
        let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
        for (const [x, z] of [[local.minX, local.minZ], [local.maxX, local.minZ], [local.maxX, local.maxZ], [local.minX, local.maxZ]]) {
            // Obrót wokół osi Y (jak w three.js)
            const wx = x * cos + z * sin + position.x;
            const wz = -x * sin + z * cos + position.z;
            minX = Math.min(minX, wx); maxX = Math.max(maxX, wx);
            minZ = Math.min(minZ, wz); maxZ = Math.max(maxZ, wz);
        }
        const e = this.collisionTolerance;
        return { minX: minX + e, maxX: maxX - e, minZ: minZ + e, maxZ: maxZ - e };
    }

    footprintsOverlap(a, b) {
        return !!a && !!b && a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ;
    }

    /** Czy element postawiony w danym miejscu nachodzi na którykolwiek moduł sceny (poza pominiętymi). */
    collidesAt(modelKey, position, rotationY, ignore = []) {
        const fp = this.getWorldFootprint(modelKey, position, rotationY);
        if (!fp) return false;
        return this.modules.some(m => !ignore.includes(m) &&
            this.footprintsOverlap(fp, this.getWorldFootprint(m.modelKey, m.mesh.position, m.mesh.rotation.y)));
    }

    /** Lista elementów podglądu (pojedynczy element albo cały układ) z pozycjami w świecie. */
    getGhostParts() {
        if (!this.ghostModule) return [];
        this.ghostModule.updateMatrixWorld(true);
        if (this.ghostGroupItems) {
            const parts = [];
            const pos = new THREE.Vector3();
            this.ghostModule.children.forEach(child => {
                const key = child.userData?.ghostKey;
                if (!key) return;
                child.getWorldPosition(pos);
                parts.push({ modelKey: key, position: pos.clone(), rotationY: this.ghostModule.rotation.y + child.rotation.y });
            });
            return parts;
        }
        return [{
            modelKey: this.currentGhostMeshKey || this.ghostModelKey,
            position: this.ghostModule.position.clone(),
            rotationY: this.ghostModule.rotation.y
        }];
    }

    /** Przelicza, czy podgląd koliduje, i barwi go na czerwono. */
    updateGhostBlocked() {
        const blocked = this.getGhostParts().some(p => this.collidesAt(p.modelKey, p.position, p.rotationY));
        const changed = blocked !== this.ghostBlocked;
        this.ghostBlocked = blocked;
        if (!this.ghostModule) return blocked;
        if (blocked || changed) {
            this.ghostModule.traverse(child => {
                if (!child.isMesh || !child.material) return;
                (Array.isArray(child.material) ? child.material : [child.material]).forEach(m => {
                    if (!m.emissive) return;
                    m.userData.ghostBaseEmissive ??= m.emissive.getHex();
                    m.userData.ghostBaseEmissiveIntensity ??= m.emissiveIntensity;
                    if (blocked) {
                        m.emissive.setHex(0xff2a2a);
                        m.emissiveIntensity = 0.6;
                    } else {
                        m.emissive.setHex(m.userData.ghostBaseEmissive);
                        m.emissiveIntensity = m.userData.ghostBaseEmissiveIntensity;
                    }
                });
            });
            if (!blocked) this.setGhostVisualSnap(!!this.ghostSnapContext);
        }
        return blocked;
    }

    /** Czy obecne położenie zaznaczonych modułów nachodzi na inne moduły. */
    selectionCollides(targets = this.getSelectedMoveTargets()) {
        return targets.some(m => this.collidesAt(m.modelKey, m.mesh.position, m.mesh.rotation.y, targets));
    }

    /**
     * Usuwa cały układ (bar razem z regałami i lodówkami, które do niego należą)
     */
    removeSelectedGroup() {
        const anchor = this.selectedModule;
        if (!anchor) return 0;
        if (this.selectionMode === 'multi') {
            const count = this.multiSelection.length;
            this.removeSelected();
            return count;
        }

        const connectedModules = this.getGroupMembers(anchor);
        if (connectedModules.length === 0) {
            this.removeSelected();
            return 1;
        }

        const count = connectedModules.length;
        this.deselectModule();

        const removedIds = new Set(connectedModules.map(m => m.id));

        connectedModules.forEach(mod => {
            const idx = this.modules.indexOf(mod);
            if (idx !== -1) {
                this.scene.remove(mod.mesh);
                this.disposeObjectResources(mod.mesh);
                this.modules.splice(idx, 1);
            }
        });

        // Wyczyść ewentualne referencje attachedTo do usuniętych modułów
        this.modules.forEach(m => {
            if (m.attachedTo && removedIds.has(m.attachedTo.parentModuleId)) {
                m.attachedTo = null;
            }
        });

        this.notifyChange();
        return count;
    }

    /** Obraca cały układ zaznaczonego modułu o 90° wokół zaznaczonego modułu. */
    rotateSelectedGroup(deltaAngle = Math.PI / 2) {
        const anchor = this.selectedModule;
        if (!anchor) return 0;
        const members = ['subgroup', 'multi'].includes(this.selectionMode) ? this.getSelectedMoveTargets() : this.getGroupMembers(anchor);
        const pivot = anchor.mesh.position.clone();
        const up = new THREE.Vector3(0, 1, 0);
        const before = members.map(m => [m, m.mesh.position.clone(), m.rotationY]);
        members.forEach(m => {
            const rel = m.mesh.position.clone().sub(pivot).applyAxisAngle(up, deltaAngle);
            m.mesh.position.copy(pivot).add(rel);
            m.rotationY += deltaAngle;
            m.mesh.rotation.y = m.rotationY;
        });
        // Obrót, po którym układ wszedłby w inny moduł, jest cofany
        if (this.selectionCollides(members)) {
            before.forEach(([m, pos, rot]) => {
                m.mesh.position.copy(pos);
                m.rotationY = rot;
                m.mesh.rotation.y = rot;
            });
            this.lastRotateBlocked = true;
            return 0;
        }
        this.lastRotateBlocked = false;
        if (this.selectionMode === 'single') {
            this.generateSocketHandles(anchor);
        }
        this.updateMoveGizmo(this.camera);
        this.notifyChange();
        this.syncGroups({ focus: anchor });
        return members.length;
    }

    rotateSelected(deltaAngle = Math.PI / 2) {
        if (!this.selectedModule) return;
        if (this.selectionMode === 'multi') return this.rotateSelectedGroup(deltaAngle);
        const prevRot = this.selectedModule.rotationY;
        this.selectedModule.rotationY += deltaAngle;
        this.selectedModule.mesh.rotation.y = this.selectedModule.rotationY;
        if (this.selectionCollides([this.selectedModule])) {
            this.selectedModule.rotationY = prevRot;
            this.selectedModule.mesh.rotation.y = prevRot;
            this.lastRotateBlocked = true;
            return false;
        }
        this.lastRotateBlocked = false;
        if (this.selectionMode === 'single') {
            this.generateSocketHandles(this.selectedModule);
        }
        this.updateMoveGizmo(this.camera);
        this.notifyChange();
        // Po obrocie element może zacząć (lub przestać) pasować do baru
        this.syncGroups({ focus: this.selectedModule });
        return true;
    }

    _expandBoxWithoutLedRig(box, obj, skipObj = null) {
        if (!obj || obj === skipObj) return;
        if (obj.isMesh && obj.geometry) {
            if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
            if (obj.geometry.boundingBox) {
                box.union(obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld));
            }
        }
        if (obj.children) {
            for (let i = 0; i < obj.children.length; i++) {
                this._expandBoxWithoutLedRig(box, obj.children[i], skipObj);
            }
        }
    }

    getSelectionBounds() {
        const targets = this.getSelectedMoveTargets();
        if (!targets.length) return null;
        const box = new THREE.Box3();
        targets.forEach(m => {
            if (!m?.mesh) return;
            m.mesh.updateMatrixWorld(true);
            this._expandBoxWithoutLedRig(box, m.mesh, m.ledRig);
        });
        return box.isEmpty() ? null : box;
    }

    getSelectedMoveTargets() {
        if (!this.selectedModule) return [];
        if (this.selectionMode === 'multi') return this.multiSelection;
        if (this.selectionMode === 'group') {
            const members = this.getGroupMembers(this.selectedModule);
            return members.length ? members : [this.selectedModule];
        }
        if (this.selectionMode === 'subgroup') {
            const sub = this.getSubgroupMembers(this.selectedModule);
            return sub.length ? sub : [this.selectedModule];
        }
        return [this.selectedModule];
    }

    setSelectionLevel(mode) {
        if (!this.selectedModule) return;
        this.selectModule(this.selectedModule, mode);
    }

    /**
     * Przesuwa aktualnie zaznaczony obiekt lub cały moduł względem pozycji początkowych.
     */
    moveSelectedTo(startPositions, rawDelta, { snap = 0.25, allowSocketSnap = false, nudgeFrom = null } = {}) {
        const targets = this.getSelectedMoveTargets();
        if (!targets.length || !startPositions || !rawDelta) return false;
        // Ostatnie poprawne położenie: ruch, który wszedłby w inny moduł, zostaje zatrzymany
        const lastValid = targets.map(m => [m, m.mesh.position.clone(), m.rotationY, m.attachedTo]);

        if (targets.length === 1 && allowSocketSnap) {
            const mod = targets[0];
            const startPos = startPositions.get(mod) || mod.mesh.position;
            const rawTarget = startPos.clone().add(rawDelta);
            let snapCandidate = this.isBarKey(mod.modelKey)
                ? this.findMovedBarSnap(mod, rawTarget)
                : this.findBestSocketSnap(rawTarget, mod.modelKey, mod.rotationY, mod);
            if (snapCandidate && nudgeFrom) {
                const distNew = snapCandidate.targetPos.distanceTo(rawTarget);
                const distOld = snapCandidate.targetPos.distanceTo(nudgeFrom);
                if (!(distNew <= 0.45 && (distNew < distOld - 0.01 || distNew < 0.05))) {
                    snapCandidate = null;
                }
            }
            if (snapCandidate) {
                mod.mesh.position.copy(snapCandidate.targetPos);
                mod.rotationY = snapCandidate.targetRot;
                mod.mesh.rotation.y = snapCandidate.targetRot;
                mod.attachedTo = {
                    parentModuleId: snapCandidate.parentModule.id,
                    parentModelKey: snapCandidate.parentModule.modelKey,
                    socketId: snapCandidate.socketDef.id
                };
            } else {
                const snappedX = Math.round(rawTarget.x / snap) * snap;
                const snappedZ = Math.round(rawTarget.z / snap) * snap;
                mod.mesh.position.set(snappedX, startPos.y, snappedZ);
                mod.attachedTo = null;
            }
        } else {
            const anchor = this.selectedModule;
            const anchorStart = startPositions.get(anchor) || anchor.mesh.position;
            const targetAnchorX = Math.round((anchorStart.x + rawDelta.x) / snap) * snap;
            const targetAnchorZ = Math.round((anchorStart.z + rawDelta.z) / snap) * snap;
            const dx = targetAnchorX - anchorStart.x;
            const dz = targetAnchorZ - anchorStart.z;

            targets.forEach(m => {
                const sp = startPositions.get(m);
                if (!sp || !m.mesh) return;
                m.mesh.position.set(sp.x + dx, sp.y, sp.z + dz);
            });
        }

        if (this.selectionCollides(targets)) {
            lastValid.forEach(([m, pos, rot, att]) => {
                m.mesh.position.copy(pos);
                m.rotationY = rot;
                m.mesh.rotation.y = rot;
                m.attachedTo = att;
            });
            this.lastMoveBlocked = true;
            return false;
        }
        this.lastMoveBlocked = false;

        // Uchwyty złączy odświeżamy dopiero po zakończeniu ruchu (finishSelectedMove)
        this.clearSocketHandles();
        this.updateMoveGizmo(this.camera);
        return true;
    }

    finishSelectedMove() {
        if (!this.selectedModule) return;
        const sel = this.selectedModule;
        const prevMode = this.selectionMode;
        this.syncGroups({ focus: sel });
        if (this.selectionMode === 'single') this.generateSocketHandles(sel);
        const members = this.getGroupMembers(sel);
        const subMembers = this.getSubgroupMembers(sel);
        if ((prevMode === 'group' && members.length < 2) || (prevMode === 'subgroup' && subMembers.length < 2)) {
            this.selectionMode = 'single';
            this.selectionSubgroup = null;
            this.generateSocketHandles(sel);
        }
        this.updateMoveGizmo(this.camera);
        this.notifyChange();
    }

    /**
     * Zwraca punkt kotwiczenia menu (środek górnej krawędzi modułu, podgrupy lub całej grupy) w przestrzeni świata 3D
     */
    getSelectedModuleAnchor() {
        if (!this.selectedModule || !this.selectedModule.mesh) return null;
        if (this.selectionMode !== 'single') {
            const box = this.getSelectionBounds();
            if (box) {
                return new THREE.Vector3(
                    (box.min.x + box.max.x) / 2,
                    Math.max(1.15, Math.min(2.05, box.max.y)),
                    (box.min.z + box.max.z) / 2
                );
            }
        }
        const pos = this.selectedModule.mesh.position;
        let height = 1.15;
        if (this.selectedModule.modelKey === 'BACK_SHELF') {
            height = 1.85;
        } else if (this.selectedModule.modelKey === 'BACK_FRIDGE' || this.selectedModule.modelKey === 'BACK_FRIDGE_SLIM') {
            height = 1.95;
        }
        return new THREE.Vector3(pos.x, height, pos.z);
    }

    /**
     * Podnosi zaznaczony moduł ze sceny do trybu przemieszczania (Ghost / Move mode)
     */
    pickupModule(moduleData = null) {
        const mod = moduleData || this.selectedModule;
        if (!mod) return null;

        // Jeśli jakikolwiek inny ghost był aktywny, wyczyść go przed podniesieniem
        this.cancelGhost();

        const orig = {
            id: mod.id,
            modelKey: mod.modelKey,
            position: mod.mesh.position.clone(),
            rotationY: mod.rotationY,
            attachedTo: mod.attachedTo,
            groupId: mod.groupId || null
        };

        // Zapamiętaj dane do ewentualnego przywrócenia przy anulowaniu (ESC/PPM)
        this.pickedUpOriginal = orig;
        this.removeModule(mod);

        // Jeśli to narożnik, używamy typu uniwersalnego 'BAR_CORNER', aby dopasowywał się do nowego złącza
        const ghostKey = (orig.modelKey === 'BAR_CORNER_RIGHT' || orig.modelKey === 'BAR_CORNER_LEFT')
            ? 'BAR_CORNER'
            : orig.modelKey;

        this.ghostModelKey = ghostKey;
        this.ghostRotation = (orig.rotationY % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
        this.ghostSnapContext = null;
        this.lastGhostIntersect = orig.position.clone();

        this.createGhostMesh(orig.modelKey);
        if (this.ghostModule) {
            this.ghostModule.position.copy(orig.position);
            this.ghostModule.rotation.y = this.ghostRotation;
            this.setGhostVisualSnap(false);
        }

        if (this.onGhostChanged) {
            this.onGhostChanged(true, this.isShiftDown);
        }

        return orig;
    }

    /**
     * Zwraca pozycje wszystkich gniazd modułu w przestrzeni świata 3D
     */
    getModuleWorldSockets(m) {
        const defs = this.registry.getSocketDefinitions(m.modelKey);
        return defs.map(d => {
            const pos = d.position.clone();
            pos.applyAxisAngle(new THREE.Vector3(0, 1, 0), m.mesh.rotation.y);
            pos.add(m.mesh.position);
            return { id: d.id, pos: pos, def: d };
        });
    }

    /**
     * Zwraca bezpośrednio połączone moduły sąsiednie (wg logicznego attachedTo oraz fizycznego styku gniazd)
     */
    getDirectNeighbors(mod, includeLogical = true) {
        const neighbors = [];
        const threshold = 0.28; // promień tolerancji styków złączy (28 cm)
        const modSockets = this.getModuleWorldSockets(mod);

        for (const other of this.modules) {
            if (other === mod) continue;

            // Sprawdź relację logiczną (pomijana przy ustalaniu układów z samej geometrii – może być nieaktualna)
            if (includeLogical && (other.attachedTo?.parentModuleId === mod.id || mod.attachedTo?.parentModuleId === other.id)) {
                neighbors.push(other);
                continue;
            }

            // Regał / lodówka stojące za barem (obrócone tak samo) tworzą z nim jeden moduł
            if (this.isBackBehindBar(mod, other) || this.isBackBehindBar(other, mod)) {
                neighbors.push(other);
                continue;
            }

            // Sprawdź fizyczny styk gniazd w świecie 3D
            const otherSockets = this.getModuleWorldSockets(other);
            let isConnected = false;

            for (const s1 of modSockets) {
                for (const s2 of otherSockets) {
                    if (s1.pos.distanceTo(s2.pos) < threshold) {
                        isConnected = true;
                        break;
                    }
                }
                if (isConnected) break;
            }

            if (isConnected) {
                neighbors.push(other);
                continue;
            }

            // Specjalne sprawdzenie dla regałów połączonych pod kątem 90 stopni (styk narożników tylnych)
            if (mod.modelKey === 'BACK_SHELF' && other.modelKey === 'BACK_SHELF') {
                const getCorners = (m) => {
                    const p = m.mesh.position;
                    const r = m.mesh.rotation.y;
                    const c1 = new THREE.Vector3(0.75, 0, -0.335).applyAxisAngle(new THREE.Vector3(0, 1, 0), r).add(p);
                    const c2 = new THREE.Vector3(-0.75, 0, -0.335).applyAxisAngle(new THREE.Vector3(0, 1, 0), r).add(p);
                    return [c1, c2];
                };
                const corners1 = getCorners(mod);
                const corners2 = getCorners(other);
                let cornerConnected = false;
                for (const c1 of corners1) {
                    for (const c2 of corners2) {
                        if (c1.distanceTo(c2) < 0.15) {
                            cornerConnected = true;
                            break;
                        }
                    }
                    if (cornerConnected) break;
                }
                if (cornerConnected) {
                    neighbors.push(other);
                }
            }
        }

        return neighbors;
    }

    isBarKey(key) {
        return key === 'BAR_STRAIGHT' || (typeof key === 'string' && key.startsWith('BAR_CORNER'));
    }

    isBackKey(key) {
        return key === 'BACK_SHELF' || key === 'BACK_FRIDGE' || key === 'BACK_FRIDGE_SLIM';
    }

    /**
     * Czy `back` (regał / lodówka) stoi za `bar` (bar prosty / narożnik) tak, jak w układzie baru:
     * - ten sam obrót (front regału patrzy na bar),
     * - leży po stronie obsługi (tył baru), w odległości od minDepth do maxDepth,
     * - oba elementy zachodzą na siebie wzdłuż frontu (nie wystarczy samo „gdzieś za barem").
     */
    isBackBehindBar(back, bar) {
        if (!back || !bar || !this.isBackKey(back.modelKey) || !this.isBarKey(bar.modelKey)) return false;
        const rb = bar.mesh.rotation.y;
        if (!this.isSameRotation(back.mesh.rotation.y, rb)) return false;

        const dx = back.mesh.position.x - bar.mesh.position.x;
        const dz = back.mesh.position.z - bar.mesh.position.z;
        const sin = Math.sin(rb), cos = Math.cos(rb);
        const along = dx * cos - dz * sin;      // wzdłuż frontu baru (lokalne X)
        const depth = -(dx * sin + dz * cos);   // za barem, w stronę zaplecza (lokalne -Z)

        const rule = this.backRule;
        if (depth < rule.minDepth || depth > rule.maxDepth) return false;

        const barW = (this.registry.getCalibrationFor(bar.modelKey) || {}).width || 1.5;
        const backW = (this.registry.getCalibrationFor(back.modelKey) || {}).width || 1.5;
        return Math.abs(along) < (barW / 2 + backW / 2 - rule.minOverlap);
    }

    /**
     * Automatyczne wykrywanie modułów (układów): każdy zestaw elementów, które się stykają
     * (gniazda, regały pod kątem 90°, regał/lodówka za barem), dostaje wspólny numer układu.
     * - łączenie: elementy z różnych układów, które zetknęły się ze sobą, trafiają do jednego
     *   (zostaje numer układu z większą liczbą elementów, przy remisie ten z własnym wyglądem, potem starszy),
     * - rozdzielanie (allowSplit): część, która przestała się stykać, dostaje własny numer
     *   i kopię wyglądu układu, z którego wyszła.
     * `focus` – element, który właśnie postawiono/obrócono (do komunikatu o dołączeniu).
     */
    syncGroups({ allowSplit = true, focus = null } = {}) {
        const mods = this.modules;
        this.lastSync = null;
        if (!mods.length) return null;

        // 1. Składowe spójności z samej geometrii
        const index = new Map(mods.map((m, i) => [m, i]));
        const parent = mods.map((_, i) => i);
        const find = (i) => {
            while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; }
            return i;
        };
        mods.forEach((m, i) => {
            this.getDirectNeighbors(m, false).forEach(n => {
                const j = index.get(n);
                if (j === undefined) return;
                const a = find(i), b = find(j);
                if (a !== b) parent[a] = b;
            });
        });
        const byRoot = new Map();
        mods.forEach((m, i) => {
            const r = find(i);
            if (!byRoot.has(r)) byRoot.set(r, []);
            byRoot.get(r).push(m);
        });
        const comps = [...byRoot.values()];

        // 2. Ile elementów każdego numeru leży w której składowej
        const before = new Map(mods.map(m => [m, m.groupId || null]));
        const counts = comps.map(list => {
            const c = new Map();
            list.forEach(m => { if (m.groupId) c.set(m.groupId, (c.get(m.groupId) || 0) + 1); });
            return c;
        });

        // 3. Przy rozdzielaniu numer zachowuje składowa, która ma go najwięcej (remis: starsza)
        const keeper = new Map();
        if (allowSplit) {
            counts.forEach((c, ci) => c.forEach((n, id) => {
                const cur = keeper.get(id);
                if (cur === undefined || n > counts[cur].get(id)) keeper.set(id, ci);
            }));
        }

        // 4. Numer dla każdej składowej
        comps.forEach((list, ci) => {
            const c = counts[ci];
            const candidates = [...c.keys()].filter(id => !allowSplit || keeper.get(id) === ci);
            let chosen;
            if (candidates.length) {
                candidates.sort((a, b) =>
                    (Number(!!this.isGroupPinned(b)) - Number(!!this.isGroupPinned(a))) ||
                    (c.get(b) - c.get(a)) ||
                    (Number(!!this.hasOwnLook(b)) - Number(!!this.hasOwnLook(a))) ||
                    (a - b));
                chosen = candidates[0];
            } else {
                chosen = this.nextGroupId++;
                let donor = null, best = 0;
                c.forEach((n, id) => { if (n > best) { best = n; donor = id; } });
                if (donor != null && this.onGroupSplit) this.onGroupSplit(donor, chosen);
            }
            if (c.size > 1) {
                const absorbed = [...c.keys()].filter(id => id !== chosen)
                    .sort((a, b) => c.get(b) - c.get(a) || a - b);
                this.onGroupMerge?.(chosen, absorbed);
            }
            list.forEach(m => { m.groupId = chosen; });
        });

        // 5. Co się zmieniło
        const changed = mods.filter(m => before.get(m) !== m.groupId);
        let joined = 0;
        if (focus && changed.some(m => m.groupId === focus.groupId)) {
            const size = mods.filter(m => m.groupId === focus.groupId).length;
            if (size > 1) joined = size;
        }
        this.lastSync = { changed: changed.length, joined };
        if (changed.length) {
            this.notifyChange();
            if (this.onGroupsChanged) this.onGroupsChanged(changed);
        }
        return this.lastSync;
    }

    /**
     * Przeszukuje graf połączeń (BFS) i zwraca wszystkie moduły w połączonym układzie
     */
    getConnectedModules(startModule) {
        if (!startModule) return [];

        const visited = new Set();
        const queue = [startModule];
        visited.add(startModule);

        while (queue.length > 0) {
            const current = queue.shift();
            const neighbors = this.getDirectNeighbors(current);

            for (const neighbor of neighbors) {
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    queue.push(neighbor);
                }
            }
        }

        return Array.from(visited);
    }

    /**
     * Podnosi cały połączony układ (wybrany moduł oraz wszystkie fizycznie/logicznie połączone z nim moduły)
     */
    pickupGroup(moduleData = null) {
        const anchor = moduleData || this.selectedModule;
        if (!anchor) return null;

        this.cancelGhost();

        const connectedModules = this.getGroupMembers(anchor);
        if (connectedModules.length <= 1) {
            return this.pickupModule(anchor);
        }

        const origList = connectedModules.map(m => ({
            id: m.id,
            modelKey: m.modelKey,
            position: m.mesh.position.clone(),
            rotationY: m.rotationY,
            attachedTo: m.attachedTo,
            groupId: m.groupId || null
        }));
        // Przeniesiony układ zachowuje swój numer, a więc i własny wygląd frontów
        this.ghostGroupId = this.ensureGroupId(anchor);

        this.pickedUpGroupOriginal = {
            anchorId: anchor.id,
            modules: origList
        };

        const anchorPos = anchor.mesh.position.clone();
        const anchorRot = (anchor.rotationY % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);

        // Oblicz relatywne pozycje każdego modułu względem modułu bazowego
        const groupItems = connectedModules.map(m => {
            const worldPos = m.mesh.position.clone();
            const relPos = worldPos.sub(anchorPos).applyAxisAngle(new THREE.Vector3(0, 1, 0), -anchorRot);
            const relRot = (m.rotationY - anchorRot) % (2 * Math.PI);
            return {
                modelKey: m.modelKey,
                relPos: relPos,
                relRot: relRot,
                id: m.id,
                isAnchor: (m === anchor)
            };
        });

        // Usuń moduły grupy ze sceny
        this.batchSceneChanges(() => connectedModules.forEach(m => this.removeModule(m)));

        // Utwórz grupę ghost
        this.ghostGroupItems = groupItems;
        this.ghostModelKey = 'GROUP';
        this.ghostRotation = anchorRot;
        this.ghostSnapContext = null;
        this.lastGhostIntersect = anchorPos.clone();

        const groupMesh = new THREE.Group();
        groupItems.forEach(item => {
            const mesh = this.registry.instantiate(item.modelKey);
            if (!mesh) return;

            mesh.position.copy(item.relPos);
            mesh.rotation.y = item.relRot;
            mesh.userData.ghostKey = item.modelKey;

            this._applyGhostMaterialStyle(mesh);

            groupMesh.add(mesh);
        });

        groupMesh.position.copy(anchorPos);
        groupMesh.rotation.y = anchorRot;

        this.ghostModule = groupMesh;
        this.scene.add(this.ghostModule);

        if (this.onGhostChanged) {
            this.onGhostChanged(true, this.isShiftDown);
        }

        return this.pickedUpGroupOriginal;
    }

    selectModule(moduleData, mode = null) {
        this.deselectModule();
        if (!moduleData) return;
        this.selectedModule = moduleData;

        const members = this.getGroupMembers(moduleData);
        const subMembers = this.getSubgroupMembers(moduleData);
        let effectiveMode = 'single';
        if (mode === 'subgroup' && subMembers.length > 1) {
            effectiveMode = 'subgroup';
        } else if (mode === 'single') {
            effectiveMode = 'single';
        } else if (members.length > 1) {
            effectiveMode = 'group';
        }
        this.selectionMode = effectiveMode;
        this.selectionSubgroup = effectiveMode === 'subgroup' ? this.getSubgroupTypeFor(moduleData) : null;

        if (effectiveMode === 'single') {
            this.generateSocketHandles(moduleData);
        }

        this.updateSelectionGlow();
        this.setMoveGizmoVisible(true);
        this.updateMoveGizmo(this.camera);
        if (this.onSelectionChanged) this.onSelectionChanged(moduleData);
    }

    toggleModuleSelection(moduleData) {
        const targets = this.selectionMode === 'multi' ? this.multiSelection : [this.selectedModule];
        const next = targets.includes(moduleData) ? targets.filter(m => m !== moduleData) : [...targets, moduleData];
        this.selectModules(next.filter(Boolean));
    }

    selectModules(targets) {
        if (targets.length < 2) {
            this.selectModule(targets[0], 'single');
            return;
        }
        this.multiSelection = targets;
        this.selectedModule = targets[0];
        this.selectionMode = 'multi';
        this.selectionSubgroup = null;
        this.clearSocketHandles();
        this.updateSelectionGlow();
        this.setMoveGizmoVisible(true);
        this.updateMoveGizmo(this.camera);
        this.onSelectionChanged?.(this.selectedModule);
    }

    deselectModule() {
        const hadSelection = !!this.selectedModule;
        this.selectedModule = null;
        this.multiSelection = [];
        this.selectionMode = 'single';
        this.selectionSubgroup = null;
        this.clearSocketHandles();
        this.updateSelectionGlow();
        this.setMoveGizmoVisible(!!this.ghostModule);
        if (hadSelection && this.onSelectionChanged) this.onSelectionChanged(null);
    }

    clearSocketHandles() {
        this.socketHandles.forEach(h => this.scene.remove(h));
        this.socketHandles = [];
    }

    /**
     * Tworzy klikalne kropki na końcach zaznaczonego modułu
     */
    generateSocketHandles(moduleData) {
        this.clearSocketHandles();
        const defs = this.registry.getSocketDefinitions(moduleData.modelKey);

        defs.forEach(socketDef => {
            // Oblicz pozycję kropki w przestrzeni świata
            const worldPos = socketDef.position.clone();
            worldPos.applyAxisAngle(new THREE.Vector3(0, 1, 0), moduleData.mesh.rotation.y);
            worldPos.add(moduleData.mesh.position);

            // Oblicz wektor kierunku w przestrzeni świata
            const worldDir = socketDef.direction.clone();
            worldDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), moduleData.mesh.rotation.y);

            // Sprawdź czy dane gniazdo nie jest już zajęte przez inny moduł (również pod kątem narożnika 90°)
            if (this.isSocketOccupied(worldPos, moduleData, socketDef.id)) {
                return;
            }

            // Tworzymy widoczną kulkę z zewnętrznym pierścieniem poświaty
            const handleGroup = new THREE.Group();
            handleGroup.position.copy(worldPos);

            const sphere = new THREE.Mesh(this.socketGeom, this.socketMat);
            handleGroup.add(sphere);

            // Niewidzialna większa sfera trafienia (ułatwia kliknięcie myszą)
            const hitSphere = new THREE.Mesh(this.socketHitGeom, this.socketHitMat);
            handleGroup.add(hitSphere);

            // Pierścień poświaty wokół kropki (geometria i materiał współdzielone)
            const glow = new THREE.Mesh(this.socketRingGeom, this.socketRingMat);
            handleGroup.add(glow);

            handleGroup.userData = {
                isSocketHandle: true,
                parentModule: moduleData,
                socketDef: socketDef,
                worldPos: worldPos,
                worldDir: worldDir
            };

            this.scene.add(handleGroup);
            this.socketHandles.push(handleGroup);
        });
    }

    isSocketOccupied(worldPos, currentModule, socketId = null, ignoredModule = null) {
        const threshold = 0.35; // promień wykrywania zajętości
        for (const m of this.modules) {
            if (m === currentModule || m === ignoredModule) continue;
            // Sprawdź odległość środka modułu lub jego gniazd
            if (m.mesh.position.distanceTo(worldPos) < threshold) {
                return true;
            }
            const otherDefs = this.registry.getSocketDefinitions(m.modelKey);
            for (const oDef of otherDefs) {
                const oWorldPos = oDef.position.clone();
                oWorldPos.applyAxisAngle(new THREE.Vector3(0, 1, 0), m.mesh.rotation.y);
                oWorldPos.add(m.mesh.position);
                if (oWorldPos.distanceTo(worldPos) < threshold) {
                    return true;
                }
            }
        }

        // Specjalna kontrola dla narożników regałów (BACK_SHELF):
        // Jeśli przy danym złączu stoi już regał obrócony o 90 stopni, to dane złącze narożne jest zajęte
        if (currentModule?.modelKey === 'BACK_SHELF' && socketId) {
            const isRight = (socketId === 'right');
            const sign = isRight ? 1 : -1;
            const parentRot = currentModule.mesh.rotation.y;
            const parentPos = currentModule.mesh.position;
            const shelfOffset = 1.085; // 0.75 + 0.335
            const localShift = new THREE.Vector3(sign * shelfOffset, 0, -shelfOffset);
            localShift.applyAxisAngle(new THREE.Vector3(0, 1, 0), parentRot);
            const targetPos = parentPos.clone().add(localShift);

            const hasCornerShelf = this.modules.some(m => {
                if (m === currentModule || m === ignoredModule || m.modelKey !== 'BACK_SHELF') return false;
                return m.mesh.position.distanceTo(targetPos) < threshold;
            });
            if (hasCornerShelf) {
                return true;
            }
        }

        return false;
    }

    /**
     * Automatycznie rozpoznaje i dobiera odpowiedni wariant narożnika (prawy vs lewy)
     * w zależności od modułu bazowego i wybranego gniazda połączeniowego
     */
    resolveCornerVariant(parentModule, socketDef, requestedKey) {
        if (requestedKey !== 'BAR_CORNER') {
            return requestedKey;
        }

        if (!parentModule || !socketDef) {
            return 'BAR_CORNER_RIGHT';
        }

        // Gdy dołączamy do prostego baru:
        if (parentModule.modelKey === 'BAR_STRAIGHT') {
            if (socketDef.id === 'right') {
                return 'BAR_CORNER_RIGHT'; // Prawa strona baru -> zakręt do środka w prawo
            }
            if (socketDef.id === 'left') {
                return 'BAR_CORNER_LEFT';  // Lewa strona baru -> zakręt do środka w lewo
            }
        }

        // Gdy dołączamy do istniejącego narożnika:
        if (parentModule.modelKey === 'BAR_CORNER_RIGHT') {
            return 'BAR_CORNER_RIGHT';
        }
        if (parentModule.modelKey === 'BAR_CORNER_LEFT') {
            return 'BAR_CORNER_LEFT';
        }

        return 'BAR_CORNER_RIGHT';
    }

    /**
     * Oblicza docelową pozycję i kąt obrotu modułu dołączanego do danego gniazda
     */
    computeSocketAttachment(parentModule, socketDef, newModelKey) {
        const parentPos = parentModule.mesh.position;
        const parentRot = parentModule.mesh.rotation.y;

        // Rozwiąż ogólny typ 'BAR_CORNER' na dedykowany wariant lewy lub prawy
        const effectiveNewKey = this.resolveCornerVariant(parentModule, socketDef, newModelKey);

        // Wymiary z kalibracji
        const parentCal = this.registry.getCalibrationFor(parentModule.modelKey) || { width: 1.5 };
        const newCal = this.registry.getCalibrationFor(effectiveNewKey) || { width: 1.5 };

        const parentWidth = parentCal.width || 1.5;
        const newWidth = newCal.width || 1.5;
        const offset = (parentWidth / 2) + (newWidth / 2);

        let targetRot = parentRot;
        const targetPos = new THREE.Vector3();

        if (parentModule.modelKey === 'BAR_STRAIGHT') {
            if (socketDef.id === 'right') {
                const shift = new THREE.Vector3(offset, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), parentRot);
                targetPos.copy(parentPos).add(shift);
                targetRot = parentRot;
            } else if (socketDef.id === 'left') {
                const shift = new THREE.Vector3(-offset, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), parentRot);
                targetPos.copy(parentPos).add(shift);
                targetRot = parentRot;
            }
        } else if (parentModule.modelKey === 'BAR_CORNER_RIGHT' || parentModule.modelKey === 'BAR_CORNER') {
            if (socketDef.id === 'out') {
                targetRot = parentRot + Math.PI / 2;
                const shift = new THREE.Vector3(0, 0, -offset).applyAxisAngle(new THREE.Vector3(0, 1, 0), parentRot);
                targetPos.copy(parentPos).add(shift);

                const outCal = this.registry.getCalibrationFor('barCornerRightOut');
                if (outCal && (outCal.offsetX !== 0 || outCal.offsetY !== 0 || outCal.offsetZ !== 0)) {
                    const fineShift = new THREE.Vector3(outCal.offsetX || 0, outCal.offsetY || 0, outCal.offsetZ || 0)
                        .applyAxisAngle(new THREE.Vector3(0, 1, 0), targetRot);
                    targetPos.add(fineShift);
                }
            } else {
                const shift = new THREE.Vector3(-offset, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), parentRot);
                targetPos.copy(parentPos).add(shift);
                targetRot = parentRot;
            }
        } else if (parentModule.modelKey === 'BAR_CORNER_LEFT') {
            if (socketDef.id === 'out') {
                targetRot = parentRot - Math.PI / 2;
                const shift = new THREE.Vector3(0, 0, -offset).applyAxisAngle(new THREE.Vector3(0, 1, 0), parentRot);
                targetPos.copy(parentPos).add(shift);

                const outCal = this.registry.getCalibrationFor('barCornerLeftOut');
                if (outCal && (outCal.offsetX !== 0 || outCal.offsetY !== 0 || outCal.offsetZ !== 0)) {
                    const fineShift = new THREE.Vector3(outCal.offsetX || 0, outCal.offsetY || 0, outCal.offsetZ || 0)
                        .applyAxisAngle(new THREE.Vector3(0, 1, 0), targetRot);
                    targetPos.add(fineShift);
                }
            } else {
                const shift = new THREE.Vector3(offset, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), parentRot);
                targetPos.copy(parentPos).add(shift);
                targetRot = parentRot;
            }
        } else if (newModelKey === 'BACK_SHELF_90' || (parentModule.modelKey === 'BACK_SHELF' && newModelKey === 'BACK_SHELF_90')) {
            const isRight = (socketDef.id === 'right');
            const sign = isRight ? 1 : -1;
            const shelfOffset = 1.085; // 0.75 (szerokość/2) + 0.335 (głębokość/2)
            const localShift = new THREE.Vector3(sign * shelfOffset, 0, -shelfOffset);
            localShift.applyAxisAngle(new THREE.Vector3(0, 1, 0), parentRot);
            targetPos.copy(parentPos).add(localShift);
            targetRot = parentRot + sign * (Math.PI / 2);
            return { targetPos, targetRot, resolvedKey: 'BACK_SHELF' };
        } else {
            const sign = (socketDef.id === 'right') ? 1 : -1;
            const shift = new THREE.Vector3(sign * offset, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), parentRot);
            targetPos.copy(parentPos).add(shift);
            targetRot = parentRot;
        }

        return { targetPos, targetRot, resolvedKey: effectiveNewKey };
    }

    /**
     * Dołącza nowy moduł do wybranego gniazda (kropki)
     */
    attachModuleToSocket(parentModule, socketDef, newModelKey, original = null) {
        return this.batchSceneChanges(() => {
            const { targetPos, targetRot, resolvedKey } = this.computeSocketAttachment(parentModule, socketDef, newModelKey);
            this.lastPlaceBlocked = this.collidesAt(resolvedKey || newModelKey, targetPos, targetRot);
            if (this.lastPlaceBlocked) return null;
            const newModule = this.addModule(resolvedKey || newModelKey, targetPos, targetRot, {
                id: original?.id,
                groupId: original?.groupId || this.ensureGroupId(parentModule),
                attachedTo: {
                    parentModuleId: parentModule.id,
                    parentModelKey: parentModule.modelKey,
                    socketId: socketDef.id
                }
            });
            if (newModule) {
                this.selectModule(newModule, 'single');
                this.syncGroups({ focus: newModule });
            }
            return newModule;
        });
    }

    /**
     * Sprawdza czy dwa kąty w radianach reprezentują ten sam obrót (modulo 2*PI)
     */
    isSameRotation(rotA, rotB, tolerance = 0.08) {
        const norm = (angle) => {
            let a = angle % (2 * Math.PI);
            if (a < 0) a += 2 * Math.PI;
            return a;
        };
        const a1 = norm(rotA);
        const a2 = norm(rotB);
        const diff = Math.abs(a1 - a2);
        return Math.min(diff, 2 * Math.PI - diff) < tolerance;
    }

    /**
     * Sprawdza czy dwa kąty w radianach są do siebie prostopadłe (różnica 90° lub 270° modulo 2*PI)
     */
    isPerpendicularRotation(rotA, rotB, tolerance = 0.08) {
        const norm = (angle) => {
            let a = angle % (2 * Math.PI);
            if (a < 0) a += 2 * Math.PI;
            return a;
        };
        const a1 = norm(rotA);
        const a2 = norm(rotB);
        let diff = Math.abs(a1 - a2);
        if (diff > Math.PI) diff = 2 * Math.PI - diff;
        return Math.abs(diff - Math.PI / 2) < tolerance;
    }

    /**
     * Wyszukuje najbliższe kompatybilne i wolne gniazdo do przyciągnięcia (Magnetic Snap)
     */
    findMovedBarSnap(mod, rawTarget) {
        const up = new THREE.Vector3(0, 1, 0);
        const ports = this.getModuleWorldSockets(mod).map(({ pos, def }) => ({
            offset: pos.sub(mod.mesh.position),
            direction: def.direction.clone().applyAxisAngle(up, mod.rotationY)
        }));
        const bars = this.modules.filter(other => other !== mod && this.isBarKey(other.modelKey));
        const sockets = bars.flatMap(parentModule => this.getModuleWorldSockets(parentModule)
            .filter(({ pos, id }) => !this.isSocketOccupied(pos, parentModule, id, mod))
            .map(({ pos, def }) => ({
                parentModule, pos, socketDef: def,
                direction: def.direction.clone().applyAxisAngle(up, parentModule.rotationY)
            })));
        let best = null;
        for (const socket of sockets) {
            for (const port of ports) {
                if (port.direction.dot(socket.direction) > -0.95) continue;
                const targetPos = socket.pos.clone().sub(port.offset);
                const distance = targetPos.distanceTo(rawTarget);
                if (distance > 0.48 || bars.some(other => other.position.distanceTo(targetPos) < 0.4)) continue;
                const joins = ports.filter(end => sockets.some(other =>
                    other.direction.dot(end.direction) < -0.95 &&
                    targetPos.clone().add(end.offset).distanceToSquared(other.pos) < 0.025 ** 2)).length;
                if (!best || joins > best.joins || (joins === best.joins && distance < best.distance)) {
                    best = { ...socket, targetPos, targetRot: mod.rotationY, distance, joins };
                }
            }
        }
        return best;
    }

    findBestSocketSnap(cursorPoint, modelKey, currentRotation = this.ghostRotation, ignoreModule = null) {
        if (!cursorPoint || !modelKey) return null;

        let bestSnap = null;
        let minDistance = 1.10; // Promień przyciągania: 1.1m

        const isFridge = (k) => k === 'BACK_FRIDGE' || k === 'BACK_FRIDGE_SLIM';
        const isShelf = (k) => k === 'BACK_SHELF';

        for (const m of this.modules) {
            if (m === ignoreModule) continue;
            // Wymóg: lodówki przyciągają się do regałów (oraz między sobą) tylko wtedy, gdy są tak samo obrócone
            if (
                (isFridge(modelKey) && isShelf(m.modelKey)) ||
                (isShelf(modelKey) && isFridge(m.modelKey)) ||
                (isFridge(modelKey) && isFridge(m.modelKey))
            ) {
                if (currentRotation !== undefined && !this.isSameRotation(currentRotation, m.mesh.rotation.y)) {
                    continue;
                }
            }

            // Regał do regału: mogą łączyć się na wprost (taki sam obrót) LUB pod kątem 90 stopni (prostopadły obrót)
            if (isShelf(modelKey) && isShelf(m.modelKey)) {
                if (currentRotation !== undefined) {
                    const sameRot = this.isSameRotation(currentRotation, m.mesh.rotation.y);
                    const perpRot = this.isPerpendicularRotation(currentRotation, m.mesh.rotation.y);
                    if (!sameRot && !perpRot) {
                        continue;
                    }

                    // Jeśli regały są obrócone pod kątem 90 stopni, sprawdzamy narożne punkty przyciągania 90°
                    if (perpRot) {
                        const parentPos = m.mesh.position;
                        const parentRot = m.mesh.rotation.y;
                        const shelfOffset = 1.085; // 0.75 + 0.335

                        // 1. Sprawdź prawy narożnik (+90°)
                        if (this.isSameRotation(currentRotation, parentRot + Math.PI / 2)) {
                            const localShift = new THREE.Vector3(shelfOffset, 0, -shelfOffset);
                            localShift.applyAxisAngle(new THREE.Vector3(0, 1, 0), parentRot);
                            const targetPos = parentPos.clone().add(localShift);

                            const cornerLocal = new THREE.Vector3(0.75, 0.9, -0.335);
                            const cornerWorld = parentPos.clone().add(cornerLocal.applyAxisAngle(new THREE.Vector3(0, 1, 0), parentRot));

                            const dist = Math.min(cursorPoint.distanceTo(cornerWorld), cursorPoint.distanceTo(targetPos));
                            const isOccupied = this.modules.some(other => other !== m && other.mesh.position.distanceTo(targetPos) < 0.35);

                            if (!isOccupied && dist < minDistance) {
                                minDistance = dist;
                                bestSnap = {
                                    parentModule: m,
                                    socketDef: { id: 'right', label: 'Prawa strona (90°)' },
                                    targetPos: targetPos,
                                    targetRot: currentRotation,
                                    resolvedKey: 'BACK_SHELF',
                                    socketWorldPos: cornerWorld,
                                    distance: dist
                                };
                            }
                        }

                        // 2. Sprawdź lewy narożnik (-90°)
                        if (this.isSameRotation(currentRotation, parentRot - Math.PI / 2)) {
                            const localShift = new THREE.Vector3(-shelfOffset, 0, -shelfOffset);
                            localShift.applyAxisAngle(new THREE.Vector3(0, 1, 0), parentRot);
                            const targetPos = parentPos.clone().add(localShift);

                            const cornerLocal = new THREE.Vector3(-0.75, 0.9, -0.335);
                            const cornerWorld = parentPos.clone().add(cornerLocal.applyAxisAngle(new THREE.Vector3(0, 1, 0), parentRot));

                            const dist = Math.min(cursorPoint.distanceTo(cornerWorld), cursorPoint.distanceTo(targetPos));
                            const isOccupied = this.modules.some(other => other !== m && other.mesh.position.distanceTo(targetPos) < 0.35);

                            if (!isOccupied && dist < minDistance) {
                                minDistance = dist;
                                bestSnap = {
                                    parentModule: m,
                                    socketDef: { id: 'left', label: 'Lewa strona (90°)' },
                                    targetPos: targetPos,
                                    targetRot: currentRotation,
                                    resolvedKey: 'BACK_SHELF',
                                    socketWorldPos: cornerWorld,
                                    distance: dist
                                };
                            }
                        }

                        // Skoro to układ narożny 90°, równoległe gniazda na wprost nie mają zastosowania
                        continue;
                    }
                }
            }

            const defs = this.registry.getSocketDefinitions(m.modelKey);
            for (const socketDef of defs) {
                // Czy dany model może być podłączony do tego gniazda?
                const isCompatible = socketDef.compatible && (
                    socketDef.compatible.includes(modelKey) ||
                    (modelKey === 'BAR_CORNER' && (
                        socketDef.compatible.includes('BAR_CORNER') ||
                        socketDef.compatible.includes('BAR_CORNER_RIGHT') ||
                        socketDef.compatible.includes('BAR_CORNER_LEFT')
                    ))
                );

                if (!isCompatible) {
                    continue;
                }

                // Pozycja gniazda w świecie
                const socketWorldPos = socketDef.position.clone();
                socketWorldPos.applyAxisAngle(new THREE.Vector3(0, 1, 0), m.mesh.rotation.y);
                socketWorldPos.add(m.mesh.position);

                // Sprawdź czy gniazdo nie jest już zajęte
                if (this.isSocketOccupied(socketWorldPos, m, null, ignoreModule)) {
                    continue;
                }

                // Oblicz docelową pozycję modułu i rozwiąż wariant
                const { targetPos, targetRot, resolvedKey } = this.computeSocketAttachment(m, socketDef, modelKey);

                // Sprawdź odległość kursora od gniazda lub od docelowej pozycji modułu
                const distToSocket = cursorPoint.distanceTo(socketWorldPos);
                const distToTarget = cursorPoint.distanceTo(targetPos);
                const effectiveDist = Math.min(distToSocket, distToTarget);

                if (effectiveDist < minDistance) {
                    minDistance = effectiveDist;
                    bestSnap = {
                        parentModule: m,
                        socketDef: socketDef,
                        targetPos: targetPos,
                        targetRot: targetRot,
                        resolvedKey: resolvedKey,
                        socketWorldPos: socketWorldPos,
                        distance: effectiveDist
                    };
                }
            }
        }

        return bestSnap;
    }

    /**
     * Tryb stawiania pod kursorem (Ghost Mode)
     */
    startGhost(modelKey) {
        this.cancelGhost();
        this.deselectModule();

        this.ghostModelKey = modelKey;
        this.ghostRotation = 0;
        this.ghostSnapContext = null;
        this.lastGhostIntersect = null;

        const initialKey = (modelKey === 'BAR_CORNER') ? 'BAR_CORNER_RIGHT' : modelKey;
        this.createGhostMesh(initialKey);

        if (this.onGhostChanged) {
            this.onGhostChanged(true, this.isShiftDown);
        }
    }

    setShiftModifier(isDown) {
        if (this.isShiftDown === isDown) return;
        this.isShiftDown = isDown;
        if (this.ghostModule && this.lastGhostIntersect) {
            this.updateGhost(this.lastGhostIntersect, this.isShiftDown);
        }
        if (this.onGhostChanged) {
            this.onGhostChanged(!!this.ghostModule, this.isShiftDown);
        }
    }

    createGhostMesh(meshKey) {
        if (this.ghostModule) {
            this.scene.remove(this.ghostModule);
            this.disposeObjectResources(this.ghostModule);
            this.ghostModule = null;
        }

        const mesh = this.registry.instantiate(meshKey);
        if (!mesh) return;

        // Ustaw półprzezroczysty materiał podglądu (ghost)
        this._applyGhostMaterialStyle(mesh);

        this.ghostModule = mesh;
        this.currentGhostMeshKey = meshKey;
        this.scene.add(this.ghostModule);
    }

    switchGhostMesh(newMeshKey) {
        if (!this.ghostModule || this.currentGhostMeshKey === newMeshKey) return;

        const curPos = this.ghostModule.position.clone();
        const curRot = this.ghostModule.rotation.y;
        const isSnapped = !!this.ghostSnapContext;

        this.createGhostMesh(newMeshKey);

        if (this.ghostModule) {
            this.ghostModule.position.copy(curPos);
            this.ghostModule.rotation.y = curRot;
            this.setGhostVisualSnap(isSnapped);
        }
    }

    ensureMoveGizmo() {
        if (this.moveGizmo) return;
        const group = new THREE.Group();
        group.visible = false;

        // Obwiednia podglądu podczas stawiania elementu lub układu
        const frameGeom = new THREE.BufferGeometry();
        frameGeom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
        const frameMat = new THREE.LineBasicMaterial({
            color: 0xFACB7D,
            transparent: true,
            opacity: 0.65,
            depthTest: false
        });
        const frame = new THREE.LineLoop(frameGeom, frameMat);
        frame.renderOrder = 19;
        frame.visible = false;
        group.add(frame);
        this.moveGizmoFrame = frame;

        const defs = [
            { dir: '+x', axis: new THREE.Vector3(1, 0, 0), rotY: 0 },
            { dir: '-x', axis: new THREE.Vector3(-1, 0, 0), rotY: Math.PI },
            { dir: '+z', axis: new THREE.Vector3(0, 0, 1), rotY: -Math.PI / 2 },
            { dir: '-z', axis: new THREE.Vector3(0, 0, -1), rotY: Math.PI / 2 }
        ];

        const arrowShape = new THREE.Shape();
        arrowShape.moveTo(0.0, -0.08);
        arrowShape.lineTo(0.44, -0.08);
        arrowShape.lineTo(0.44, -0.25);
        arrowShape.lineTo(0.90, 0.0);
        arrowShape.lineTo(0.44, 0.25);
        arrowShape.lineTo(0.44, 0.08);
        arrowShape.lineTo(0.0, 0.08);
        arrowShape.closePath();
        const arrowGeom = new THREE.ExtrudeGeometry(arrowShape, { depth: 0.04, bevelEnabled: false });
        arrowGeom.rotateX(-Math.PI / 2);
        arrowGeom.translate(0, -0.015, 0);

        const borderShape = new THREE.Shape();
        borderShape.moveTo(-0.045, -0.125);
        borderShape.lineTo(0.395, -0.125);
        borderShape.lineTo(0.395, -0.315);
        borderShape.lineTo(0.99, 0.0);
        borderShape.lineTo(0.395, 0.315);
        borderShape.lineTo(0.395, 0.125);
        borderShape.lineTo(-0.045, 0.125);
        borderShape.closePath();
        const borderGeom = new THREE.ExtrudeGeometry(borderShape, { depth: 0.025, bevelEnabled: false });
        borderGeom.rotateX(-Math.PI / 2);
        borderGeom.translate(0, -0.02, 0);
        const borderMat = new THREE.MeshBasicMaterial({
            color: 0x0e0b07,
            transparent: true,
            opacity: 0.92,
            depthTest: false,
            depthWrite: false,
            side: THREE.DoubleSide
        });

        const hitGeom = new THREE.BoxGeometry(1.05, 0.30, 0.68);
        const hitMat = new THREE.MeshBasicMaterial({ visible: false });

        defs.forEach(def => {
            const arrowGroup = new THREE.Group();
            const mat = new THREE.MeshBasicMaterial({
                color: 0xFFD37A,
                transparent: true,
                opacity: 0.98,
                depthTest: false,
                depthWrite: false,
                side: THREE.DoubleSide
            });

            const borderMesh = new THREE.Mesh(borderGeom, borderMat);
            borderMesh.renderOrder = 20;

            const arrowMesh = new THREE.Mesh(arrowGeom, mat);
            arrowMesh.renderOrder = 21;

            const hitMesh = new THREE.Mesh(hitGeom, hitMat);
            hitMesh.position.set(0.54, 0.04, 0);

            const meta = {
                isMoveGizmoArrow: true,
                axis: def.axis,
                dirName: def.dir,
                mat,
                arrowGroup
            };
            arrowGroup.userData = meta;
            borderMesh.userData = meta;
            arrowMesh.userData = meta;
            hitMesh.userData = meta;

            arrowGroup.add(borderMesh, arrowMesh, hitMesh);
            arrowGroup.rotation.y = def.rotY;
            group.add(arrowGroup);
            this.moveGizmoArrows.push(arrowGroup);
        });

        this.moveGizmo = group;
        this.scene.add(this.moveGizmo);
    }

    setMoveGizmoVisible(visible) {
        if (visible) this.ensureMoveGizmo();
        if (!this.moveGizmo) return;
        this.moveGizmo.visible = !!visible && (!!this.ghostModule || !!this.selectedModule);
        if (!this.moveGizmo.visible) {
            this.setActiveMoveArrow(null);
        }
    }

    setActiveMoveArrow(arrowGroup) {
        this.activeMoveArrow = arrowGroup || null;
        this.moveGizmoArrows.forEach(ag => {
            const mat = ag.userData?.mat;
            if (!mat) return;
            const isActive = ag === this.activeMoveArrow;
            mat.color.setHex(isActive ? 0xFFF5D6 : 0xFFD37A);
            mat.opacity = isActive ? 1.0 : 0.98;
        });
    }

    updateMoveGizmo(camera) {
        if (!this.moveGizmo || !this.moveGizmo.visible || (!this.ghostModule && !this.selectedModule)) {
            if (this.moveGizmo) this.moveGizmo.visible = false;
            return;
        }
        let box = null;
        if (this.ghostModule) {
            this.ghostModule.updateMatrixWorld(true);
            box = new THREE.Box3().setFromObject(this.ghostModule);
        } else if (this.selectedModule) {
            box = this.getSelectionBounds();
        }
        if (!box || box.isEmpty()) return;

        const cx = (box.min.x + box.max.x) / 2;
        const cz = (box.min.z + box.max.z) / 2;
        const centerVec = new THREE.Vector3(cx, 0.1, cz);

        let s = 1.0;
        if (camera?.isOrthographicCamera) {
            const span = (camera.top - camera.bottom) / Math.max(camera.zoom, 0.1);
            s = THREE.MathUtils.clamp(span * 0.10, 0.85, 2.2);
        } else if (camera) {
            s = THREE.MathUtils.clamp(camera.position.distanceTo(centerVec) * 0.082, 0.85, 2.2);
        }

        const frame = this.moveGizmoFrame;
        frame.visible = !!this.ghostModule;
        if (frame.visible) {
            const posAttr = frame.geometry.getAttribute('position');
            const minX = box.min.x - 0.06;
            const maxX = box.max.x + 0.06;
            const minZ = box.min.z - 0.06;
            const maxZ = box.max.z + 0.06;
            posAttr.setXYZ(0, minX, 0.03, minZ);
            posAttr.setXYZ(1, maxX, 0.03, minZ);
            posAttr.setXYZ(2, maxX, 0.03, maxZ);
            posAttr.setXYZ(3, minX, 0.03, maxZ);
            posAttr.needsUpdate = true;
            frame.material.color.setHex(this.ghostBlocked ? 0xFF4A4A : (this.ghostSnapContext ? 0xFFF0C2 : 0xFACB7D));
            frame.material.opacity = (this.ghostBlocked || this.ghostSnapContext) ? 0.95 : 0.6;
        }

        const pad = 0.20 * s;
        const clampToViewport = (targetPos) => {
            if (!camera) return targetPos;
            const cProj = centerVec.clone().project(camera);
            if (cProj.z > 1 || Math.abs(cProj.x) > 0.96 || Math.abs(cProj.y) > 0.92) return targetPos;
            const inSafe = (p) => {
                const ndc = p.clone().project(camera);
                return ndc.z <= 1 && Math.abs(ndc.x) <= 0.74 && ndc.y >= -0.52 && ndc.y <= 0.68;
            };
            if (inSafe(targetPos)) return targetPos;
            let lo = 0, hi = 1;
            const probe = new THREE.Vector3();
            for (let i = 0; i < 8; i++) {
                const mid = (lo + hi) * 0.5;
                probe.lerpVectors(centerVec, targetPos, mid);
                if (inSafe(probe)) lo = mid;
                else hi = mid;
            }
            return new THREE.Vector3().lerpVectors(centerVec, targetPos, lo);
        };
        this.moveGizmoArrows.forEach(ag => {
            const dir = ag.userData?.dirName;
            let rawPos = centerVec;
            if (dir === '+x') rawPos = new THREE.Vector3(box.max.x + pad, 0.09, cz);
            else if (dir === '-x') rawPos = new THREE.Vector3(box.min.x - pad, 0.09, cz);
            else if (dir === '+z') rawPos = new THREE.Vector3(cx, 0.09, box.max.z + pad);
            else if (dir === '-z') rawPos = new THREE.Vector3(cx, 0.09, box.min.z - pad);
            ag.position.copy(clampToViewport(rawPos));
            const arrowScale = ag === this.activeMoveArrow ? s * 1.12 : s;
            ag.scale.set(arrowScale, arrowScale, arrowScale);
        });
    }

    updateGhost(intersectPoint, isShiftDown = this.isShiftDown, options = null) {
        if (!this.ghostModule || !intersectPoint) return;
        this.lastGhostIntersect = intersectPoint.clone();

        if (this.ghostGroupItems) {
            // Ruch całej grupy połączonych modułów: precyzyjne pozycjonowanie na siatce 0.25m (lub 0.0625m z Shiftem)
            const snap = isShiftDown ? 0.0625 : 0.25;
            const snappedX = Math.round(intersectPoint.x / snap) * snap;
            const snappedZ = Math.round(intersectPoint.z / snap) * snap;

            this.ghostModule.position.set(snappedX, 0, snappedZ);
            this.ghostModule.rotation.y = this.ghostRotation;
            this.setGhostVisualSnap(false);
            this.updateGhostBlocked();
            return;
        }

        // Z wciśniętym Shiftem: brak przyciągania magnetycznego do innych modułów
        let snapCandidate = !isShiftDown
            ? this.findBestSocketSnap(intersectPoint, this.ghostModelKey, this.ghostRotation)
            : null;
        if (snapCandidate && options?.nudgeFrom) {
            const distNew = snapCandidate.targetPos.distanceTo(intersectPoint);
            const distOld = snapCandidate.targetPos.distanceTo(options.nudgeFrom);
            if (!(distNew <= 0.45 && (distNew < distOld - 0.01 || distNew < 0.05))) {
                snapCandidate = null;
            }
        }

        if (snapCandidate) {
            this.ghostSnapContext = snapCandidate;

            // Jeśli przyciągnięty narożnik wymaga innego wariantu (lewy vs prawy), zamień siatkę
            if (this.ghostModelKey === 'BAR_CORNER' && snapCandidate.resolvedKey && snapCandidate.resolvedKey !== this.currentGhostMeshKey) {
                this.switchGhostMesh(snapCandidate.resolvedKey);
            }

            this.ghostModule.position.copy(snapCandidate.targetPos);
            this.ghostModule.rotation.y = snapCandidate.targetRot;
            this.setGhostVisualSnap(true);
        } else {
            this.ghostSnapContext = null;

            // Przenoszony narożnik zachowuje swój wariant z dala od złączy.
            if (this.ghostModelKey === 'BAR_CORNER') {
                this.switchGhostMesh(this.pickedUpOriginal?.modelKey || 'BAR_CORNER_RIGHT');
            }

            // Pozycjonowanie na siatce: domyślnie 0.25m, z Shiftem 4-krotnie gęściej (0.0625m = 6.25cm)
            const snap = isShiftDown ? 0.0625 : 0.25;
            const snappedX = Math.round(intersectPoint.x / snap) * snap;
            const snappedZ = Math.round(intersectPoint.z / snap) * snap;

            this.ghostModule.position.set(snappedX, 0, snappedZ);
            this.ghostModule.rotation.y = this.ghostRotation;
            this.setGhostVisualSnap(false);
        }
        this.updateGhostBlocked();
    }

    setGhostVisualSnap(isSnapped) {
        if (!this.ghostModule) return;
        this.ghostModule.traverse(child => {
            if (child.isMesh && child.material) {
                const mats = Array.isArray(child.material) ? child.material : [child.material];
                mats.forEach(m => {
                    m.opacity = isSnapped ? 0.85 : 0.55;
                    if (this.highlightGhost && m.emissive) {
                        m.emissive.setHex(0xfacb7d);
                        m.emissiveIntensity = isSnapped ? 0.5 : 0.32;
                    }
                });
            }
        });
    }

    rotateGhost(delta = Math.PI / 2, precise = this.isShiftDown) {
        this.ghostRotation = (this.ghostRotation + delta) % (2 * Math.PI);
        if (this.ghostRotation < 0) this.ghostRotation += 2 * Math.PI;

        const testPoint = this.lastGhostIntersect || (this.ghostModule ? this.ghostModule.position : null);
        if (testPoint) {
            this.updateGhost(testPoint, precise);
        } else if (this.ghostModule) {
            this.ghostModule.rotation.y = this.ghostRotation;
        }
    }

    commitGhost() {
        if (!this.ghostModule || !this.ghostModelKey) return null;
        // Nie stawiamy elementu, który nachodzi na inny moduł
        this.lastPlaceBlocked = this.updateGhostBlocked();
        if (this.lastPlaceBlocked) return null;
        return this.batchSceneChanges(() => this.commitGhostPlacement());
    }

    commitGhostPlacement() {
        const wasPreset = !!this.ghostIsPreset;

        const original = this.pickedUpOriginal;
        // Oznacz przenoszenie jako pomyślnie zakończone (nie przywracaj starego)
        this.pickedUpOriginal = null;

        // Obsługa zatwierdzenia przemieszczania całej grupy modułów
        if (this.ghostGroupItems) {
            let anchorMod = null;
            const groupAngle = this.ghostModule.rotation.y;
            const groupPos = this.ghostModule.position.clone();
            const groupItems = this.ghostGroupItems;
            const newGroupId = this.ghostGroupId || this.nextGroupId++;
            this.ghostGroupId = null;

            this.pickedUpGroupOriginal = null;
            this.cancelGhost();

            groupItems.forEach(item => {
                const worldPos = item.relPos.clone()
                    .applyAxisAngle(new THREE.Vector3(0, 1, 0), groupAngle)
                    .add(groupPos);
                const worldRot = (groupAngle + item.relRot) % (2 * Math.PI);
                const newMod = this.addModule(item.modelKey, worldPos, worldRot, { id: item.id, groupId: newGroupId });
                if (item.isAnchor && newMod) {
                    anchorMod = newMod;
                }
            });

            if (anchorMod) {
                this.selectModule(anchorMod);
            }
            // Postawiony układ stykający się z innym staje się z nim jednym modułem
            this.syncGroups({ focus: anchorMod });
            // Gotowy układ postawiony na scenie (samouczek przechodzi wtedy do kolejnego kroku)
            if (wasPreset && anchorMod && this.onPresetPlaced) this.onPresetPlaced();
            return anchorMod;
        }

        let mod = null;
        if (this.ghostSnapContext) {
            // Postaw moduł dokładnie tak, jak pokazywał podgląd (pozycja i obrót z przyciągnięcia).
            // Wcześniej pozycja była liczona od nowa przez attachModuleToSocket, przez co regał
            // przyciągnięty pod kątem 90° do innego regału ustawiał się na wprost niego.
            const { parentModule, socketDef, resolvedKey, targetPos, targetRot } = this.ghostSnapContext;
            const keyToAttach = resolvedKey || this.ghostModelKey;
            if (targetPos && targetRot !== undefined) {
                mod = this.addModule(keyToAttach, targetPos.clone(), targetRot, {
                    id: original?.id,
                    groupId: original?.groupId || this.ensureGroupId(parentModule),
                    attachedTo: {
                        parentModuleId: parentModule.id,
                        parentModelKey: parentModule.modelKey,
                        socketId: socketDef.id
                    }
                });
                if (mod) this.selectModule(mod);
            } else {
                mod = this.attachModuleToSocket(parentModule, socketDef, keyToAttach, original);
            }
        } else {
            // Postaw swobodnie na podłodze
            const pos = this.ghostModule.position.clone();
            const rot = this.ghostRotation;
            const key = (this.ghostModelKey === 'BAR_CORNER')
                ? (this.currentGhostMeshKey || 'BAR_CORNER_RIGHT')
                : this.ghostModelKey;
            mod = this.addModule(key, pos, rot, {
                id: original?.id,
                groupId: original?.groupId || this.nextGroupId++
            });
            if (mod) this.selectModule(mod);
        }

        if (!mod) this.pickedUpOriginal = original;
        this.cancelGhost();
        // Dostawiony / postawiony element łączy się z układem, do którego pasuje (np. bar z regałem za nim)
        if (mod) this.syncGroups({ focus: mod });
        if (mod && this.onSingleModulePlaced) this.onSingleModulePlaced(mod);
        return mod;
    }

    placeGhost() {
        return this.commitGhost();
    }

    cancelGhost() {
        return this.batchSceneChanges(() => this.clearGhostPlacement());
    }

    clearGhostPlacement() {
        const hadGhost = !!this.ghostModule;
        this.ghostIsPreset = false;
        this.ghostBlocked = false;
        this.setMoveGizmoVisible(false);
        if (this.ghostModule) {
            this.scene.remove(this.ghostModule);
            this.disposeObjectResources(this.ghostModule);
            this.ghostModule = null;
            this.ghostModelKey = null;
            this.currentGhostMeshKey = null;
            this.ghostSnapContext = null;
            this.lastGhostIntersect = null;
            this.ghostGroupItems = null;
        }

        if (hadGhost && this.onGhostChanged) {
            this.onGhostChanged(false, false);
        }

        // Jeśli cała grupa była podniesiona (move group) i anulowano (ESC/PPM), przywróć wszystkie moduły
        if (this.pickedUpGroupOriginal) {
            const groupOrig = this.pickedUpGroupOriginal;
            this.pickedUpGroupOriginal = null;
            let anchorMod = null;
            groupOrig.modules.forEach(orig => {
                const restored = this.addModule(orig.modelKey, orig.position, orig.rotationY, orig);
                if (restored && orig.id === groupOrig.anchorId) anchorMod = restored;
            });
            this.notifyChange();
            if (anchorMod) {
                this.selectModule(anchorMod);
            }
            return;
        }

        // Jeśli pojedynczy obiekt był podniesiony (move) i użytkownik anulował akcję (ESC/PPM), przywróć go
        if (this.pickedUpOriginal) {
            const orig = this.pickedUpOriginal;
            this.pickedUpOriginal = null;
            const restored = this.addModule(orig.modelKey, orig.position, orig.rotationY, orig);
            if (restored) this.selectModule(restored);
        }
    }

    // ==========================================
    // PRESETY UKŁADÓW BARU
    // ==========================================

    loadPreset(presetName) {
        this.clearScene();

        switch (presetName) {
            case 'straight':
                this.buildPresetStraight();
                break;
            case 'l_shape':
                this.buildPresetLShape();
                break;
            case 'horseshoe':
                this.buildPresetHorseshoe();
                break;
            case 'island':
                this.buildPresetIsland();
                break;
            default:
                console.warn('Nieznany preset:', presetName);
        }
        this.syncGroups({ allowSplit: false });
    }

    /**
     * Gotowy układ jako "duch" przyklejony do kursora: klient stawia go myszką w dowolnym
     * miejscu sceny (LPM), obraca klawiszem R i może postawić kolejny, inny układ.
     * Nie czyści sceny.
     */
    startPresetGhost(presetName) {
        const builders = {
            straight: 'buildPresetStraight',
            l_shape: 'buildPresetLShape',
            l_shape_mirror: 'buildPresetLShape',
            horseshoe: 'buildPresetHorseshoe',
            island: 'buildPresetIsland'
        };
        const fn = builders[presetName];
        if (!fn) return false;

        // Zbieramy listę modułów zamiast stawiać je na scenie
        const captured = [];
        this.addModule = (modelKey, position, rotationY = 0) => {
            captured.push({ modelKey, pos: position.clone(), rot: rotationY });
            return null;
        };
        try { this[fn](); } finally { delete this.addModule; }
        if (!captured.length) return false;

        // Odbicie lustrzane (względem osi Z): x → -x, obrót → -obrót, narożnik prawy ↔ lewy
        if (presetName === 'l_shape_mirror') {
            const swap = { BAR_CORNER_RIGHT: 'BAR_CORNER_LEFT', BAR_CORNER_LEFT: 'BAR_CORNER_RIGHT' };
            captured.forEach(c => {
                c.pos.x = -c.pos.x;
                c.rot = -c.rot;
                if (swap[c.modelKey]) c.modelKey = swap[c.modelKey];
            });
        }

        this.deselectModule();
        this.cancelGhost();

        // Środek układu (po siatce 0.25 m, żeby kursor trzymał całość w środku)
        const xs = captured.map(c => c.pos.x), zs = captured.map(c => c.pos.z);
        const cx = Math.round(((Math.min(...xs) + Math.max(...xs)) / 2) / 0.25) * 0.25;
        const cz = Math.round(((Math.min(...zs) + Math.max(...zs)) / 2) / 0.25) * 0.25;

        const groupItems = captured.map((c, i) => ({
            modelKey: c.modelKey,
            relPos: new THREE.Vector3(c.pos.x - cx, 0, c.pos.z - cz),
            relRot: c.rot,
            isAnchor: i === 0
        }));

        this.ghostGroupItems = groupItems;
        this.ghostModelKey = 'GROUP';
        this.ghostIsPreset = true;
        this.ghostRotation = 0;
        this.ghostSnapContext = null;
        this.pickedUpGroupOriginal = null;
        this.ghostGroupId = null;
        this.lastGhostIntersect = new THREE.Vector3(0, 0, 0);

        const groupMesh = new THREE.Group();
        groupItems.forEach(item => {
            const mesh = this.registry.instantiate(item.modelKey);
            if (!mesh) return;
            mesh.position.copy(item.relPos);
            mesh.rotation.y = item.relRot;
            mesh.userData.ghostKey = item.modelKey;
            this._applyGhostMaterialStyle(mesh);
            groupMesh.add(mesh);
        });
        groupMesh.position.set(0, 0, 0);
        this.ghostModule = groupMesh;
        this.scene.add(this.ghostModule);
        if (this.onGhostChanged) this.onGhostChanged(true, this.isShiftDown);
        return true;
    }

    buildPresetStraight() {
        // Układ prosty (10 modułów): 5 modułów baru w linii (7.5m) + 3 regały i 2 lodówki na zapleczu
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(-2.25, 0, 0), 0);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(-0.75, 0, 0), 0);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(0.75, 0, 0), 0);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(2.25, 0, 0), 0);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(3.75, 0, 0), 0);

        this.addModule('BACK_SHELF', new THREE.Vector3(-1.75, 0, -1.35), 0);
        this.addModule('BACK_FRIDGE', new THREE.Vector3(-0.5, 0, -1.35), 0);
        this.addModule('BACK_SHELF', new THREE.Vector3(0.75, 0, -1.35), 0);
        this.addModule('BACK_FRIDGE', new THREE.Vector3(2, 0, -1.35), 0);
        this.addModule('BACK_SHELF', new THREE.Vector3(3.25, 0, -1.35), 0);
    }

    buildPresetLShape() {
        // Układ L (13 modułów): 4 moduły w osi X, róg prawy, 3 moduły w osi Z + zaplecze L (3 regały i 2 lodówki)
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(-3.75, 0, 0), 0);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(-2.25, 0, 0), 0);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(-0.75, 0, 0), 0);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(0.75, 0, 0), 0);
        this.addModule('BAR_CORNER_RIGHT', new THREE.Vector3(1.975, 0, 0), 0);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(1.975, 0, -1.225), 1.5708);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(1.975, 0, -2.725), 1.5708);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(1.975, 0, -4.225), 1.5708);

        this.addModule('BACK_FRIDGE', new THREE.Vector3(-3.5, 0, -1.5), 0);
        this.addModule('BACK_SHELF', new THREE.Vector3(-2.25, 0, -1.5), 0);
        this.addModule('BACK_SHELF', new THREE.Vector3(-0.75, 0, -1.5), 0);
        this.addModule('BACK_SHELF', new THREE.Vector3(0.4, 0, -2.6), 1.5708);
        this.addModule('BACK_FRIDGE', new THREE.Vector3(0.4, 0, -3.85), 1.5708);
    }

    buildPresetHorseshoe() {
        // Układ Podkowa (16 modułów): 3 moduły frontu, 2 narożniki przednie, 2 ramiona boczne po 2 moduły zakończone narożnikami + zaplecze wewnętrzne (3 regały i 2 lodówki slim)
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(-1.5, 0, 0), 0);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(0, 0, 0), 0);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(1.5, 0, 0), 0);
        this.addModule('BAR_CORNER_LEFT', new THREE.Vector3(-2.725, 0, 0), 0);
        this.addModule('BAR_CORNER_RIGHT', new THREE.Vector3(2.725, 0, 0), 0);

        this.addModule('BAR_STRAIGHT', new THREE.Vector3(-2.725, 0, -1.225), -1.5708);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(-2.725, 0, -2.725), -1.5708);
        this.addModule('BAR_CORNER_LEFT', new THREE.Vector3(-2.725, 0, -3.95), -1.5708);

        this.addModule('BAR_STRAIGHT', new THREE.Vector3(2.725, 0, -1.225), 1.5708);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(2.725, 0, -2.725), 1.5708);
        this.addModule('BAR_CORNER_RIGHT', new THREE.Vector3(2.725, 0, -3.95), 1.5708);

        this.addModule('BACK_SHELF', new THREE.Vector3(0, 0, -1.5), 0);
        this.addModule('BACK_SHELF', new THREE.Vector3(-1.0625, 0, -2.5625), 4.7124);
        this.addModule('BACK_SHELF', new THREE.Vector3(1.0625, 0, -2.625), 1.5708);
        this.addModule('BACK_FRIDGE_SLIM', new THREE.Vector3(-1.0625, 0, -3.5625), 4.7124);
        this.addModule('BACK_FRIDGE_SLIM', new THREE.Vector3(1.0625, 0, -3.625), 1.5708);
    }

    buildPresetIsland() {
        // Układ Wyspa 360° (20 modułów): obwód 3x3 moduły prostoliniowe ze wszystkimi 4 narożnikami + centralne 4 regały zaplecza
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(-1.5, 0, 0), 0);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(0, 0, 0), 0);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(1.5, 0, 0), 0);
        this.addModule('BAR_CORNER_LEFT', new THREE.Vector3(-2.725, 0, 0), 0);
        this.addModule('BAR_CORNER_RIGHT', new THREE.Vector3(2.725, 0, 0), 0);

        this.addModule('BAR_STRAIGHT', new THREE.Vector3(-2.725, 0, -1.225), -1.5708);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(-2.725, 0, -2.725), -1.5708);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(-2.725, 0, -4.225), -1.5708);
        this.addModule('BAR_CORNER_LEFT', new THREE.Vector3(-2.725, 0, -5.45), -1.5708);

        this.addModule('BAR_STRAIGHT', new THREE.Vector3(2.725, 0, -1.225), 1.5708);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(2.725, 0, -2.725), 1.5708);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(2.725, 0, -4.225), 1.5708);
        this.addModule('BAR_CORNER_RIGHT', new THREE.Vector3(2.725, 0, -5.45), 1.5708);

        this.addModule('BAR_STRAIGHT', new THREE.Vector3(-1.5, 0, -5.45), 3.1416);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(0, 0, -5.45), 3.1416);
        this.addModule('BAR_STRAIGHT', new THREE.Vector3(1.5, 0, -5.45), 3.1416);

        this.addModule('BACK_SHELF', new THREE.Vector3(0, 0, -1.54), 0);
        this.addModule('BACK_SHELF', new THREE.Vector3(1.085, 0, -2.625), 1.5708);
        this.addModule('BACK_SHELF', new THREE.Vector3(-1.085, 0, -2.625), 4.7124);
        this.addModule('BACK_SHELF', new THREE.Vector3(0, 0, -3.71), 3.1416);
    }
}
