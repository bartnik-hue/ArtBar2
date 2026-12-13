import * as THREE from 'three';

/**
 * Zarządca podświetlenia LED dla obiektów z materiałem 'LED'.
 * Umożliwia dynamiczną zmianę koloru światła, natężenia świecenia (emisji) oraz włączanie/wyłączanie.
 * Obsługuje opcję niewidoczności (pełnej przezroczystości) lub czarnego matowego profilu po wyłączeniu LED.
 * Tworzy również rzeczywiste fizyczne źródła światła (PointLight) oraz poświatę odbicia na podłodze,
 * dzięki czemu światło LED realnie oświetla fronty barów, sąsiednie moduły i odbija się od posadzki.
 */
function getLightPoolSize() {
    if (typeof window !== 'undefined' && (window.innerWidth <= 900 || window.matchMedia?.('(pointer: coarse)')?.matches)) {
        return 18;
    }
    return 32;
}

export class LedManager {
    constructor(barBuilder, registry = null) {
        this.barBuilder = barBuilder;
        this.registry = registry;

        this.isEnabled = true;
        this.color = '#FACB7D'; // Domyślny luksusowy złoty Artbar
        this.intensity = 2.5;
        this.offAppearance = 'invisible'; // 'invisible' (przezroczysty/niewidoczny) lub 'black' (czarny profil)

        this.shelfLedEnabled = true;
        // Własne ustawienia LED układów (groupId), podgrup (groupId:bars/back) oraz pojedynczych obiektów (id)
        this.layoutLeds = new Map();
        this.subgroupLeds = new Map();
        this.moduleLeds = new Map();
        this.activeLayoutId = null;
        this.globalSaved = null;
        this.scopeDirty = false;

        this.glowTexture = this.createGlowTexture();
        this.onLedChanged = null;
        this._tmpVec = new THREE.Vector3();
        this._tmpSources = [];
        this._tmpMerged = [];
        this._tmpByModule = new Map();
    }

    createGlowTexture() {
        if (typeof document === 'undefined') return null;
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.7)');
        grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.25)');
        grad.addColorStop(0.85, 'rgba(255, 255, 255, 0.05)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        return tex;
    }

    setColor(colorHex) {
        this.color = colorHex;
        this.markDirty();
        this.applyToAll();
        this.notifyChanged();
    }

    setIntensity(val) {
        this.intensity = Math.max(0, Math.min(10, parseFloat(val) || 0));
        this.markDirty();
        this.applyToAll();
        this.notifyChanged();
    }

    setEnabled(enabled) {
        this.isEnabled = !!enabled;
        this.markDirty();
        this.applyToAll();
        this.notifyChanged();
    }

    setOffAppearance(appearance) {
        this.offAppearance = (appearance === 'black') ? 'black' : 'invisible';
        this.applyToAll();
        this.notifyChanged();
    }

    // ── Zasięg ustawień: wszystkie układy albo jeden układ ─────────────
    captureLook() {
        return { isEnabled: this.isEnabled, color: this.color, intensity: this.intensity, shelfLedEnabled: this.shelfLedEnabled !== false };
    }

    applyLook(look) { Object.assign(this, look); }

    markDirty() { if (this.activeLayoutId != null) this.scopeDirty = true; }

    _subgroupFor(m) {
        if (!m) return 'bars';
        return (m.modelKey === 'BACK_SHELF' || m.modelKey === 'BACK_FRIDGE' || m.modelKey === 'BACK_FRIDGE_SLIM') ? 'back' : 'bars';
    }

    /** Ustawienia obowiązujące moduł: pojedynczy obiekt -> podgrupa -> układ -> globalne. */
    cfgFor(m) {
        if (m && this.moduleLeds.has(m.id)) {
            return this.moduleLeds.get(m.id);
        }
        const gid = m ? m.groupId : null;
        if (gid != null) {
            const sub = this.subgroupLeds.get(`${gid}:${this._subgroupFor(m)}`);
            if (sub) return sub;
        }
        if (this.activeLayoutId != null) {
            if (gid === this.activeLayoutId) return this.captureLook();
            return (gid != null && this.layoutLeds.get(gid)) || this.globalSaved;
        }
        return (gid != null && this.layoutLeds.get(gid)) || this.captureLook();
    }

    getEffectiveCfgForScope(scope = {}) {
        const mode = scope?.mode || 'all';
        const gid = scope?.groupId;
        if ((mode === 'single' || mode === 'multi') && scope.moduleData) {
            return this.cfgFor(scope.moduleData);
        }
        if (mode === 'subgroup' && gid != null && scope.subgroup) {
            const sub = this.subgroupLeds.get(`${gid}:${scope.subgroup}`);
            if (sub) return sub;
        }
        if ((mode === 'group' || mode === 'subgroup') && gid != null) {
            if (this.activeLayoutId === gid) return this.captureLook();
            const lay = this.layoutLeds.get(gid);
            if (lay) return lay;
        }
        return this.activeLayoutId != null ? this.globalSaved : this.captureLook();
    }

    hasScopeOverride(scope = {}) {
        const mode = scope?.mode || 'all';
        const gid = scope?.groupId;
        if (mode === 'multi') return scope.targets.some(mod => this.moduleLeds.has(mod.id));
        if (mode === 'single' && scope.moduleData) return this.moduleLeds.has(scope.moduleData.id);
        if (mode === 'subgroup' && gid != null && scope.subgroup) return this.subgroupLeds.has(`${gid}:${scope.subgroup}`);
        if (mode === 'group' && gid != null) {
            return this.hasLayoutLed(gid) || this.subgroupLeds.has(`${gid}:bars`) || this.subgroupLeds.has(`${gid}:back`);
        }
        return false;
    }

    updateScopeLed(patch, scope = {}) {
        if (!patch) return;
        const mode = scope?.mode || 'all';
        const gid = scope?.groupId;

        if (mode === 'multi' || (mode === 'single' && scope.moduleData)) {
            const targets = mode === 'multi' ? scope.targets : [scope.moduleData];
            targets.forEach(mod => this.moduleLeds.set(mod.id, { ...this.cfgFor(mod), ...patch }));
            this.applyToAll();
            this.notifyChanged();
            return;
        }
        if (mode === 'subgroup' && gid != null && scope.subgroup) {
            (scope.targets || []).forEach(m => this.moduleLeds.delete(m.id));
            const key = `${gid}:${scope.subgroup}`;
            const cur = this.subgroupLeds.get(key) || { ...(this.layoutLeds.get(gid) || (this.activeLayoutId != null ? this.globalSaved : this.captureLook())) };
            this.subgroupLeds.set(key, { ...cur, ...patch });
            this.applyToAll();
            this.notifyChanged();
            return;
        }
        if (mode === 'group' && gid != null) {
            (scope.targets || []).forEach(m => this.moduleLeds.delete(m.id));
            this.subgroupLeds.delete(`${gid}:bars`);
            this.subgroupLeds.delete(`${gid}:back`);
            const cur = this.layoutLeds.get(gid) || { ...(this.activeLayoutId != null ? this.globalSaved : this.captureLook()) };
            this.layoutLeds.set(gid, { ...cur, ...patch });
            this.applyToAll();
            this.notifyChanged();
            return;
        }
        this.layoutLeds.clear();
        this.subgroupLeds.clear();
        this.moduleLeds.clear();
        if (patch.offAppearance !== undefined) {
            this.offAppearance = (patch.offAppearance === 'black') ? 'black' : 'invisible';
        }
        const cleanPatch = { ...patch };
        delete cleanPatch.offAppearance;
        Object.assign(this, cleanPatch);
        this.applyToAll();
        this.notifyChanged();
    }

    resetScopeLed(scope = {}) {
        const mode = scope?.mode || 'all';
        const gid = scope?.groupId;
        if (mode === 'multi') {
            scope.targets.forEach(mod => this.moduleLeds.delete(mod.id));
        } else if (mode === 'single' && scope.moduleData) {
            this.moduleLeds.delete(scope.moduleData.id);
        } else if (mode === 'subgroup' && gid != null && scope.subgroup) {
            (scope.targets || []).forEach(m => this.moduleLeds.delete(m.id));
            this.subgroupLeds.delete(`${gid}:${scope.subgroup}`);
        } else if (mode === 'group' && gid != null) {
            (scope.targets || []).forEach(m => this.moduleLeds.delete(m.id));
            this.subgroupLeds.delete(`${gid}:bars`);
            this.subgroupLeds.delete(`${gid}:back`);
            this.layoutLeds.delete(gid);
        } else {
            this.layoutLeds.clear();
            this.subgroupLeds.clear();
            this.moduleLeds.clear();
            this.isEnabled = true;
            this.color = '#FACB7D';
            this.intensity = 2.5;
            this.offAppearance = 'invisible';
            this.shelfLedEnabled = true;
        }
        this.applyToAll();
        this.notifyChanged();
    }

    hasLayoutLed(groupId) {
        if (groupId == null) return false;
        return this.layoutLeds.has(groupId) || (this.activeLayoutId === groupId && this.scopeDirty);
    }

    /** Od tej chwili ustawienia w panelu LED dotyczą tylko tego układu. */
    enterLayoutScope(groupId) {
        if (groupId == null || this.activeLayoutId === groupId) return;
        this.exitLayoutScope(false);
        this.globalSaved = this.captureLook();
        this.activeLayoutId = groupId;
        const own = this.layoutLeds.get(groupId);
        if (own) this.applyLook(own);
        this.scopeDirty = false;
        this.applyToAll();
        this.notifyChanged();
        this.scopeDirty = false;
    }

    /** Wraca do wspólnych ustawień; zmiany z układu zostają jako jego własne. */
    exitLayoutScope(refresh = true) {
        if (this.activeLayoutId == null) return;
        if (this.scopeDirty) this.layoutLeds.set(this.activeLayoutId, this.captureLook());
        this.applyLook(this.globalSaved);
        this.activeLayoutId = null;
        this.globalSaved = null;
        this.scopeDirty = false;
        if (refresh) { this.applyToAll(); this.notifyChanged(); this.scopeDirty = false; }
    }

    /** Część odcięta od układu dostaje kopię jego własnego oświetlenia. */
    cloneLayoutLed(fromId, toId) {
        if (fromId == null || toId == null) return;
        if (this.hasLayoutLed(fromId)) {
            const look = this.activeLayoutId === fromId ? this.captureLook() : this.layoutLeds.get(fromId);
            if (look) this.layoutLeds.set(toId, { ...look });
        }
        ['bars', 'back'].forEach(sub => {
            const l = this.subgroupLeds.get(`${fromId}:${sub}`);
            if (l) this.subgroupLeds.set(`${toId}:${sub}`, { ...l });
        });
    }

    resetLayoutLed(groupId) {
        this.layoutLeds.delete(groupId);
        this.subgroupLeds.delete(`${groupId}:bars`);
        this.subgroupLeds.delete(`${groupId}:back`);
        if (this.activeLayoutId === groupId) this.applyLook(this.globalSaved);
        this.scopeDirty = false;
        this.applyToAll();
        this.notifyChanged();
        this.scopeDirty = false;
    }

    clearAllLayoutLeds() {
        this.exitLayoutScope(false);
        this.layoutLeds.clear();
        this.subgroupLeds.clear();
        this.moduleLeds.clear();
        this.applyToAll();
        this.notifyChanged();
        this.scopeDirty = false;
    }

    applyToAll() {
        this.barBuilder.modules.forEach(m => {
            this.applyToModule(m);
        });
        this.updateLightPool();
    }

    applyToModule(moduleData) {
        if (!moduleData || !moduleData.mesh) return;

        const cfg = this.cfgFor(moduleData);
        const threeColor = new THREE.Color(cfg.color);
        const isLit = cfg.isEnabled && (cfg.intensity > 0);
        const effectiveIntensity = isLit ? cfg.intensity : 0;
        let hasLed = false;
        const meshLit = isLit && !(moduleData.modelKey === 'BACK_SHELF' && cfg.shelfLedEnabled === false);

        // 1. Zaktualizuj materiały i widoczność LED w siatkach modułu
        moduleData.mesh.traverse(child => {
            if (child.isMesh && child.material) {
                const mats = Array.isArray(child.material) ? child.material : [child.material];
                mats.forEach(mat => {
                    const name = (mat.name || '').toLowerCase();
                    if (!child.userData.isFrontPanel && !child.userData.isShelfPanel && (name === 'led' || name.includes('led') || child.userData.isLedMesh)) {
                        child.userData.isLedMesh = true;
                        hasLed = true;

                        if (meshLit) {
                            // STAN WŁĄCZONY: świecący neon w wybranym kolorze
                            child.visible = true;
                            mat.visible = true;
                            mat.transparent = false;
                            mat.opacity = 1.0;

                            if (mat.emissive) {
                                mat.emissive.copy(threeColor);
                                mat.emissiveIntensity = effectiveIntensity * 1.5;
                            }
                            if (mat.color) {
                                mat.color.copy(threeColor);
                            }
                            mat.roughness = 0.2;
                            mat.metalness = 0.0;
                        } else {
                            // STAN WYŁĄCZONY: Niewidoczność (przezroczystość) lub Czarny profil
                            if ((cfg.offAppearance ?? this.offAppearance) === 'invisible') {
                                child.visible = false;
                                mat.visible = false;
                                mat.transparent = true;
                                mat.opacity = 0.0;
                                if (mat.emissive) {
                                    mat.emissive.set(0x000000);
                                    mat.emissiveIntensity = 0;
                                }
                            } else {
                                // Czarny profil matowy
                                child.visible = true;
                                mat.visible = true;
                                mat.transparent = false;
                                mat.opacity = 1.0;
                                if (mat.color) {
                                    mat.color.set(0x141414);
                                }
                                if (mat.emissive) {
                                    mat.emissive.set(0x000000);
                                    mat.emissiveIntensity = 0;
                                }
                                mat.roughness = 0.85;
                                mat.metalness = 0.1;
                            }
                        }
                        mat.needsUpdate = true;
                    }
                });
            }
        });

        // Jeśli moduł nie posiada elementów LED (np. lodówka), nie montuj świateł
        if (!hasLed && !moduleData.ledRig) return;

        // 2. Zamontuj zestaw fizycznych świateł LED (PointLight) i odbić podłogowych
        this.ensureLightRig(moduleData);

        // 3. Zaktualizuj źródła światła i poświatę podłogową
        if (moduleData.ledRig) {
            const isShelf = (moduleData.modelKey === 'BACK_SHELF');
            const lightOn = isShelf ? meshLit : isLit;
            const lightIntensity = lightOn ? (cfg.intensity * (isShelf ? 3.5 : 4.5)) : 0;
            const glowOpacity = lightOn ? Math.min(0.75, cfg.intensity * 0.14) : 0;

            if (moduleData.ledLights) {
                moduleData.ledLights.forEach(anchor => {
                    // Punkty świetlne obsługuje stała pula świateł (patrz updateLightPool)
                    anchor.userData.intensity = lightIntensity;
                    anchor.userData.color = cfg.color;
                });
            }

            if (moduleData.ledGlowPlanes) {
                moduleData.ledGlowPlanes.forEach(plane => {
                    if (plane.material) {
                        plane.material.color.copy(threeColor);
                        plane.material.opacity = glowOpacity;
                    }
                    plane.visible = lightOn;
                });
            }
        }
    }

    /**
     * Punkt kotwiczący światło LED w module. Same światła (PointLight) są w stałej puli w scenie:
     * stała liczba świateł oznacza, że dodanie lub usunięcie modułu nie wymusza ponownej kompilacji
     * shaderów wszystkich materiałów (wcześniej każda zmiana układu zamrażała widok na ok. 1 s).
     */
    makeLightAnchor(distance, decay) {
        const anchor = new THREE.Object3D();
        anchor.name = 'LedLightAnchor';
        anchor.userData = { isLedAnchor: true, distance, decay, intensity: 0 };
        return anchor;
    }

    ensureLightPool() {
        if (this.lightPool || !this.barBuilder || !this.barBuilder.scene) return;
        this.lightPool = [];
        const poolSize = getLightPoolSize();
        for (let i = 0; i < poolSize; i++) {
            const light = new THREE.PointLight(this.color, 0, 3.8, 1.4);
            light.name = 'LedPoolLight';
            light.visible = true; // zawsze widoczne - zmienia się tylko natężenie
            this.barBuilder.scene.add(light);
            this.lightPool.push(light);
        }
    }

    /** Rozdziela pulę świateł na punkty LED aktualnych modułów (wywoływane przy zmianie sceny/LED). */
    updateLightPool() {
        this.ensureLightPool();
        if (!this.lightPool) return;

        const sources = this._tmpSources;
        let srcCount = 0;
        const modules = this.barBuilder.modules;

        for (let mi = 0; mi < modules.length; mi++) {
            const m = modules[mi];
            const anchors = m.ledLights;
            if (!anchors || !anchors.length) continue;
            if (m.mesh) m.mesh.updateMatrixWorld(true);
            for (let ai = 0; ai < anchors.length; ai++) {
                const a = anchors[ai];
                if (a.userData && a.userData.intensity > 0) {
                    a.getWorldPosition(this._tmpVec);
                    let entry = sources[srcCount];
                    if (!entry) {
                        entry = { m: null, color: null, pos: new THREE.Vector3(), intensity: 0, distance: 0, decay: 1.4 };
                        sources.push(entry);
                    }
                    entry.m = m;
                    entry.color = a.userData.color;
                    entry.pos.copy(this._tmpVec);
                    entry.intensity = a.userData.intensity;
                    entry.distance = a.userData.distance;
                    entry.decay = a.userData.decay;
                    srcCount++;
                }
            }
        }

        let finalSources = sources;
        let finalCount = srcCount;

        // Za dużo punktów? Łączymy punkty jednego modułu w jedno światło (środek, suma natężeń z korektą)
        if (srcCount > this.lightPool.length) {
            const byModule = this._tmpByModule;
            byModule.clear();
            const merged = this._tmpMerged;
            let mergedCount = 0;

            for (let i = 0; i < srcCount; i++) {
                const src = sources[i];
                let e = byModule.get(src.m.id);
                if (!e) {
                    e = merged[mergedCount];
                    if (!e) {
                        e = { pos: new THREE.Vector3(), intensity: 0, distance: 0, decay: src.decay, color: src.color, n: 0 };
                        merged.push(e);
                    }
                    e.pos.set(0, 0, 0);
                    e.intensity = 0;
                    e.distance = 0;
                    e.decay = src.decay;
                    e.color = src.color;
                    e.n = 0;
                    byModule.set(src.m.id, e);
                    mergedCount++;
                }
                e.pos.add(src.pos);
                e.intensity += src.intensity;
                if (src.distance > e.distance) e.distance = src.distance;
                e.n++;
            }

            for (let i = 0; i < mergedCount; i++) {
                const e = merged[i];
                e.pos.multiplyScalar(1 / e.n);
                if (e.n > 1) {
                    e.intensity *= 0.75;
                    e.distance *= 1.25;
                }
            }
            finalSources = merged;
            finalCount = mergedCount;
        }

        // Gdy na scenie jest ponad 30 modułów (np. 3 duże układy wyspa/podkowa), łączymy sąsiednie pary,
        // aby żaden układ nie został pozbawiony światła przez sztywny limit puli.
        if (finalCount > this.lightPool.length) {
            const stride = Math.ceil(finalCount / this.lightPool.length);
            const bucketed = [];
            for (let i = 0; i < finalCount; i += stride) {
                const head = finalSources[i];
                const end = Math.min(finalCount, i + stride);
                const count = end - i;
                if (count === 1) {
                    bucketed.push(head);
                } else {
                    const avgPos = new THREE.Vector3();
                    let sumInt = 0;
                    let maxDist = 0;
                    for (let j = i; j < end; j++) {
                        avgPos.add(finalSources[j].pos);
                        sumInt += finalSources[j].intensity;
                        if (finalSources[j].distance > maxDist) maxDist = finalSources[j].distance;
                    }
                    avgPos.multiplyScalar(1 / count);
                    bucketed.push({
                        pos: avgPos,
                        intensity: Math.min(sumInt * 0.72, head.intensity * 1.45),
                        distance: maxDist * 1.35,
                        decay: head.decay,
                        color: head.color
                    });
                }
            }
            finalSources = bucketed;
            finalCount = bucketed.length;
        }

        for (let i = 0; i < this.lightPool.length; i++) {
            const light = this.lightPool[i];
            if (i < finalCount) {
                const src = finalSources[i];
                light.position.copy(src.pos);
                light.intensity = src.intensity;
                light.distance = src.distance;
                light.decay = src.decay;
                light.color.set(src.color || this.color);
            } else {
                light.intensity = 0;
            }
        }
    }

    setShelfLedEnabled(enabled) {
        this.shelfLedEnabled = !!enabled;
        this.markDirty();
        this.applyToAll();
        this.notifyChanged();
    }

    /**
     * Listwy LED pod półkami regału: górna półka świeci w dół, dolna w dół i w górę.
     * Wymiary z modelu regal.glb: półka dolna Y 1.331-1.380, górna Y 1.781-1.831, przód półki Z ≈ 0.025, blat Y 0.90.
     */
    addShelfLedStrips(rig, moduleData) {
        const strips = [];
        const glows = [];
        const stripGeom = new THREE.BoxGeometry(1.36, 0.008, 0.016);
        const makeStrip = (y) => {
            const mat = new THREE.MeshStandardMaterial({ name: 'led_shelf', color: this.color, emissive: new THREE.Color(this.color), emissiveIntensity: 0, roughness: 0.3 });
            const strip = new THREE.Mesh(stripGeom, mat);
            strip.name = 'ShelfLedStrip';
            strip.position.set(0, y, -0.002);
            strip.castShadow = false;
            strip.receiveShadow = false;
            rig.add(strip);
            strips.push(strip);
        };
        makeStrip(1.327);  // pod dolną półką (świeci w dół na blat)
        makeStrip(1.384);  // na dolnej półce (świeci w górę)
        makeStrip(1.777);  // pod górną półką (świeci w dół)

        const glowMat = new THREE.MeshBasicMaterial({
            map: this.glowTexture, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
        });
        const makeGlow = (y, depth, faceDown) => {
            const g = new THREE.Mesh(new THREE.PlaneGeometry(1.45, depth), glowMat.clone());
            g.rotation.x = faceDown ? Math.PI / 2 : -Math.PI / 2;
            g.position.set(0, y, -0.15);
            g.name = 'ShelfLedGlow';
            rig.add(g);
            glows.push(g);
        };
        makeGlow(0.903, 0.62, false); // światło na blacie pod dolną półką
        makeGlow(1.383, 0.36, false); // światło na dolnej półce spod górnej
        makeGlow(1.779, 0.36, true);  // poświata na spodzie górnej półki (dolna świeci w górę)

        moduleData.ledShelfStrips = strips;
        moduleData.ledShelfGlows = glows;
    }

    ensureLightRig(moduleData) {
        if (moduleData.ledRig) return;

        const rig = new THREE.Group();
        rig.name = 'LedLightRig';

        const lights = [];
        const glowPlanes = [];
        const key = moduleData.modelKey || '';

        const makeGlowMat = () => {
            const mat = new THREE.MeshBasicMaterial({
                map: this.glowTexture,
                transparent: true,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                side: THREE.DoubleSide
            });
            mat.userData.isInstanceMaterial = true;
            return mat;
        };
        const makeGlowPlane = (w, h, x, y, z, rotX = -Math.PI / 2) => {
            const geom = new THREE.PlaneGeometry(w, h);
            geom.userData.isInstanceGeometry = true;
            const plane = new THREE.Mesh(geom, makeGlowMat());
            plane.rotation.x = rotX;
            plane.position.set(x, y, z);
            return plane;
        };

        if (key === 'BAR_STRAIGHT') {
            // Dwa punkty świetlne PointLight wzdłuż frontowej krawędzi 1.5m baru
            // Umieszczone tuż pod listwą LED (Y=1.10, Z=0.52), oświetlające front i podłogę
            const l1 = this.makeLightAnchor(3.8, 1.4);
            l1.position.set(-0.40, 1.10, 0.52);
            rig.add(l1);
            lights.push(l1);

            const l2 = this.makeLightAnchor(3.8, 1.4);
            l2.position.set(0.40, 1.10, 0.52);
            rig.add(l2);
            lights.push(l2);

            // Miękka poświata podłogowa (ground underglow reflection)
            const glowPlane = makeGlowPlane(1.65, 1.2, 0, 0.003, 0.70);
            rig.add(glowPlane);
            glowPlanes.push(glowPlane);

        } else if (key === 'BAR_CORNER_RIGHT' || key === 'BAR_CORNER') {
            // Narożnik prawy – oświetlenie obu ramion zakrętu 90° oraz narożnika
            const lFront = this.makeLightAnchor(3.8, 1.4);
            lFront.position.set(-0.25, 1.10, 0.52);
            rig.add(lFront);
            lights.push(lFront);

            const lCorner = this.makeLightAnchor(3.8, 1.4);
            lCorner.position.set(0.42, 1.10, 0.42);
            rig.add(lCorner);
            lights.push(lCorner);

            const lFlank = this.makeLightAnchor(3.8, 1.4);
            lFlank.position.set(0.52, 1.10, -0.25);
            rig.add(lFlank);
            lights.push(lFlank);

            const p1 = makeGlowPlane(1.2, 1.2, -0.20, 0.003, 0.70);
            rig.add(p1);
            glowPlanes.push(p1);

            const p2 = makeGlowPlane(1.2, 1.2, 0.70, 0.003, -0.20);
            rig.add(p2);
            glowPlanes.push(p2);

        } else if (key === 'BAR_CORNER_LEFT') {
            // Narożnik lewy (odbicie lustrzane)
            const lFront = this.makeLightAnchor(3.8, 1.4);
            lFront.position.set(0.25, 1.10, 0.52);
            rig.add(lFront);
            lights.push(lFront);

            const lCorner = this.makeLightAnchor(3.8, 1.4);
            lCorner.position.set(-0.42, 1.10, 0.42);
            rig.add(lCorner);
            lights.push(lCorner);

            const lFlank = this.makeLightAnchor(3.8, 1.4);
            lFlank.position.set(-0.52, 1.10, -0.25);
            rig.add(lFlank);
            lights.push(lFlank);

            const p1 = makeGlowPlane(1.2, 1.2, 0.20, 0.003, 0.70);
            rig.add(p1);
            glowPlanes.push(p1);

            const p2 = makeGlowPlane(1.2, 1.2, -0.70, 0.003, -0.20);
            rig.add(p2);
            glowPlanes.push(p2);

        } else if (key === 'BACK_SHELF') {
            // Regał zaplecza: światło ze świecącego materiału półek (pod górną i pod dolną półką)
            [[1.76, 2.4], [1.30, 2.6]].forEach(([y, dist]) => {
                const l = this.makeLightAnchor(dist, 1.3);
                l.position.set(0, y, -0.72);
                rig.add(l);
                lights.push(l);
            });

            const glowPlane = makeGlowPlane(1.4, 1.0, 0, 0.003, 0.50);
            rig.add(glowPlane);
            glowPlanes.push(glowPlane);

            // Dodatkowe listwy i poświaty usunięte: półki świecą wyłącznie materiałem LED z modelu

        } else {
            // Generyczny fallback dla innych modułów z LED
            const lGen = this.makeLightAnchor(3.0, 1.6);
            lGen.position.set(0, 1.10, 0.45);
            rig.add(lGen);
            lights.push(lGen);

            const glowPlane = makeGlowPlane(1.2, 1.0, 0, 0.003, 0.50);
            rig.add(glowPlane);
            glowPlanes.push(glowPlane);
        }

        moduleData.mesh.add(rig);
        moduleData.ledRig = rig;
        moduleData.ledLights = lights;
        moduleData.ledGlowPlanes = glowPlanes;
    }

    getSettings() {
        const g = this.activeLayoutId != null ? this.globalSaved : this.captureLook();
        const own = new Map(this.layoutLeds);
        if (this.activeLayoutId != null && this.scopeDirty) own.set(this.activeLayoutId, this.captureLook());
        // Nie zapisuj ustawień układów, których już nie ma na scenie (po scaleniu / rozdzieleniu)
        const alive = new Set(this.barBuilder.modules.map(m => m.groupId));
        [...own.keys()].forEach(id => { if (!alive.has(id)) own.delete(id); });
        return {
            enabled: g.isEnabled,
            color: g.color,
            intensity: g.intensity,
            offAppearance: this.offAppearance,
            shelfLedEnabled: g.shelfLedEnabled !== false,
            layoutLeds: [...own.entries()].map(([groupId, l]) => ({ groupId, enabled: l.isEnabled, color: l.color, intensity: l.intensity, shelfLedEnabled: l.shelfLedEnabled !== false })),
            subgroupLeds: [...this.subgroupLeds.entries()].filter(([k]) => alive.has(Number(k.split(':')[0]))).map(([key, l]) => ({ key, enabled: l.isEnabled, color: l.color, intensity: l.intensity, shelfLedEnabled: l.shelfLedEnabled !== false })),
            moduleLeds: this.barBuilder.modules.map((m, moduleIndex) => {
                const l = this.moduleLeds.get(m.id);
                return l ? { moduleIndex, enabled: l.isEnabled, color: l.color, intensity: l.intensity, shelfLedEnabled: l.shelfLedEnabled !== false, offAppearance: l.offAppearance } : null;
            }).filter(Boolean)
        };
    }

    applySettings(settings) {
        if (!settings) return;
        this.exitLayoutScope(false);
        this.layoutLeds.clear();
        this.subgroupLeds.clear();
        this.moduleLeds.clear();
        if (Array.isArray(settings.layoutLeds)) {
            settings.layoutLeds.forEach(l => this.layoutLeds.set(l.groupId, { isEnabled: !!l.enabled, color: l.color, intensity: l.intensity, shelfLedEnabled: l.shelfLedEnabled !== false }));
        }
        if (Array.isArray(settings.subgroupLeds)) {
            settings.subgroupLeds.forEach(l => {
                if (l.key) this.subgroupLeds.set(l.key, { isEnabled: !!l.enabled, color: l.color, intensity: l.intensity, shelfLedEnabled: l.shelfLedEnabled !== false });
            });
        }
        if (Array.isArray(settings.moduleLeds)) {
            settings.moduleLeds.forEach(l => {
                const mod = this.barBuilder.modules[l.moduleIndex];
                if (mod) this.moduleLeds.set(mod.id, { isEnabled: !!l.enabled, color: l.color, intensity: l.intensity, shelfLedEnabled: l.shelfLedEnabled !== false, offAppearance: l.offAppearance });
            });
        }
        if (settings && settings.shelfLedEnabled !== undefined) this.shelfLedEnabled = !!settings.shelfLedEnabled;
        if (settings.enabled !== undefined) this.isEnabled = !!settings.enabled;
        if (settings.color !== undefined) this.color = settings.color;
        if (settings.intensity !== undefined) this.intensity = settings.intensity;
        if (settings.offAppearance !== undefined) this.offAppearance = settings.offAppearance;
        this.applyToAll();
        this.notifyChanged();
    }

    notifyChanged() {
        if (typeof this.onLedChanged === 'function') {
            this.onLedChanged({
                enabled: this.isEnabled,
                color: this.color,
                intensity: this.intensity,
                offAppearance: this.offAppearance,
                shelfLedEnabled: this.shelfLedEnabled !== false
            });
        }
    }
}
