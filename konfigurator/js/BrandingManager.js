import * as THREE from 'three';
import { PANEL_CM } from './PrintSpec.js?v=159';

// Ta sama geometria daje ten sam przebieg panoramy i planu cięcia po wczytaniu projektu.
function compareModulePosition(a, b) {
    const ma = a.module.mesh, mb = b.module.mesh;
    const mm = value => Math.round(value * 1000);
    return mm(ma.position.x) - mm(mb.position.x) || mm(ma.position.z) - mm(mb.position.z)
        || ma.position.x - mb.position.x || ma.position.z - mb.position.z
        || ma.position.y - mb.position.y || ma.rotation.y - mb.rotation.y
        || a.modelKey.localeCompare(b.modelKey);
}

/**
 * Dostępne gotowe wzory grafik panoramicznych z folderu grafiki/
 */
export const PANORAMA_PRESETS = [
    { id: 'kwiaty2', name: 'Kwiaty Botaniczne', file: 'grafiki/kwiaty2.jpg', thumbTitle: 'Ciemna botanika florystyczna' },
    { id: 'kwiaty3', name: 'Kwiaty Egzotyczne', file: 'grafiki/kwiaty3.jpg', thumbTitle: 'Żywe egzotyczne kwiaty' },
    { id: 'palmy', name: 'Palmy Tropikalne', file: 'grafiki/palmy.jpg', thumbTitle: 'Liście palmowe i monstery' },
    { id: 'zloto', name: 'Złota Elegancja', file: 'grafiki/zloto.jpg', thumbTitle: 'Złocisty agat z płynnymi falami' },
    { id: 'art_deco_pano', name: 'Art Deco Gold', file: 'grafiki/art_deco_pano.jpg', thumbTitle: 'Luksusowa geometria Art Deco' },
    { id: 'emerald_gold_pano', name: 'Szmaragd & Złoto', file: 'grafiki/emerald_gold_pano.jpg', thumbTitle: 'Malachit z płynnym złotem kintsugi' },
    { id: 'chevron_oak_pano', name: 'Dąb Chevron', file: 'grafiki/chevron_oak_pano.jpg', thumbTitle: 'Wędzony dąb w jodełkę francuską' },
    { id: 'alcohol_ink_blue_pano', name: 'Płynny Granat', file: 'grafiki/alcohol_ink_blue_pano.jpg', thumbTitle: 'Tusz alkoholowy i mosiądz' },
    { id: 'calacatta_gold_pano', name: 'Marmur Calacatta', file: 'grafiki/calacatta_gold_pano.jpg', thumbTitle: 'Biały marmur ze złotą żyłą' },
    { id: 'seigaiha_wave_pano', name: 'Japońska Fala', file: 'grafiki/seigaiha_wave_pano.jpg', thumbTitle: 'Fale Seigaiha na graficie' },
    { id: 'baroque_damask_pano', name: 'Ciemny Welwet', file: 'grafiki/baroque_damask_pano.jpg', thumbTitle: 'Pałacowy żakard barokowy' },
    { id: 'cyberpunk_neon_pano', name: 'Cyberpunk Neon', file: 'grafiki/cyberpunk_neon_pano.jpg', thumbTitle: 'Futurystyczne obwody neonowe' },
    { id: 'rainforest_animals_pano', name: 'Tropikalny Las', file: 'grafiki/rainforest_animals_pano.jpg', thumbTitle: 'Egzotyczny las deszczowy i zwierzęta' },
    { id: 'tech_circuit_blueprint_pano', name: 'Cyber Schemat', file: 'grafiki/tech_circuit_blueprint_pano.jpg', thumbTitle: 'Inżynieryjny schemat obwodów' },
    { id: 'sage_botanical_linen_pano', name: 'Szałwia & Złoto', file: 'grafiki/sage_botanical_linen_pano.jpg', thumbTitle: 'Szałwiowa botanika i len' }
];

/**
 * Zarządca personalizacji grafiki, tła panoramicznego i brandingu frontów barowych.
 */
export class BrandingManager {
    constructor(barBuilder, registry = null) {
        this.barBuilder = barBuilder;
        this.registry = registry;
        this.textureLoader = new THREE.TextureLoader();

        // ==========================================
        // 1. TŁO PANORAMICZNE (materiał 'front')
        // ==========================================
        this.isBackgroundEnabled = false;
        this.currentBackgroundUrl = null;
        this.currentBackgroundTexture = null;
        this.activePresetId = null;
        this.backgroundMode = 'chain'; // 'chain' (ciągły pas o stałej długości) | 'repeat' (każdy moduł ma całą)
        this.backgroundSpanModules = 5; // Domyślna długość grafiki: 5 barów (7.5m)
        this.shelfSpanModules = 3;      // Domyślna długość grafiki na regałach: 3 regały (4.5m)
        this.defaultFrontTextures = new Map(); // id modułu -> domyślna tekstura plastiku

        // ==========================================
        // 2. LOGO / BRANDING NAKŁADKOWY (LogoPlane)
        // ==========================================
        this.isEnabled = false;
        this.currentTexture = null;
        this.currentDataUrl = null;

        const cal = registry?.calibration?.logoBarStraight || {};
        this.baseWidth = cal.width || 1.20;
        this.baseHeight = cal.height || 0.45;
        this.naturalAspect = this.baseWidth / this.baseHeight;
        this.scaleMultiplier = 1.0;
        this.offsetY = cal.offsetY !== undefined ? cal.offsetY : 0.55;
        this.lockAspect = true;

        this.onDimensionsChanged = null;
        this.onBackgroundChanged = null;

        // ==========================================
        // 3. KALIBRACJA ZGRANIA TEKSTURY (OFFSET / SKALA)
        // ==========================================
        this.textureTuning = this.getDefaultTextureTuning();
        this.loadTextureTuning();

        // ==========================================
        // 4. JEDNOLITY KOLOR FRONTÓW / REGAŁÓW ORAZ GRAFIKI POJEDYNCZYCH MODUŁÓW
        // ==========================================
        this.frontSolidColor = null;   // '#rrggbb' lub null (domyślny czarny front basic)
        this.shelfSolidColor = null;   // '#rrggbb' lub null
        this.moduleGraphics = new Map(); // id modułu -> { dataUrl, name, texture }
        this.moduleColors = new Map(); // id modułu -> kolor frontu (#rrggbb) tylko dla tego modułu
        this.cornerGraphics = new Map(); // id narożnika -> dwa niezależne sloty grafik
        this.frontArtwork = new Map(); // id modułu -> odwzorowanie grafiki na każdej ściance ciągu
        // Grafiki wgrane przez użytkownika w tej sesji (zostają dostępne po zmianie na kolor / wzór z katalogu)
        this.uploadedGraphics = []; // [{ dataUrl, name }], najnowsza pierwsza

        // Własny wygląd frontów każdego układu (groupId -> look) oraz podgrupy (groupId:bars / groupId:back).
        this.layoutLooks = new Map();
        this.subgroupLooks = new Map();
        this._textureCache = new Map();
        this.activeLayoutId = null;   // układ, który jest teraz edytowany (jego wygląd jest w polach „na żywo”)
        this.globalLookSaved = null;  // ustawienia całego baru odłożone na czas edycji układu
        this.scopeDirty = false;
    }

    // ==========================================
    // WYGLĄD FRONTÓW PER UKŁAD
    // ==========================================

    captureLook() {
        return {
            isBackgroundEnabled: this.isBackgroundEnabled,
            currentBackgroundUrl: this.currentBackgroundUrl,
            currentBackgroundTexture: this.currentBackgroundTexture,
            activePresetId: this.activePresetId,
            backgroundMode: this.backgroundMode,
            backgroundSpanModules: this.backgroundSpanModules,
            shelfSpanModules: this.shelfSpanModules,
            frontSolidColor: this.frontSolidColor,
            shelfSolidColor: this.shelfSolidColor,
        };
    }

    applyLook(look) {
        Object.assign(this, look);
    }

    /** Wygląd, jaki obowiązuje moduły danego układu (własny albo cały bar). */
    getLookFor(groupId) {
        if (this.activeLayoutId != null) {
            if (groupId === this.activeLayoutId) return this.captureLook();
            return (groupId != null && this.layoutLooks.get(groupId)) || this.globalLookSaved;
        }
        return (groupId != null && this.layoutLooks.get(groupId)) || this.captureLook();
    }

    /** Wygląd dla podgrupy w układzie ('bars' albo 'back'), z opadaniem do wyglądu układu/globalnego. */
    getLookForSubgroup(groupId, subgroupType) {
        if (groupId != null && subgroupType) {
            const sub = this.subgroupLooks.get(`${groupId}:${subgroupType}`);
            if (sub) return sub;
        }
        return this.getLookFor(groupId);
    }

    /** Ustawienia całego baru, także w trakcie edycji układu. */
    getGlobalLook() {
        return this.activeLayoutId != null ? this.globalLookSaved : this.captureLook();
    }

    hasLayoutLook(groupId) {
        if (groupId == null) return false;
        return this.layoutLooks.has(groupId) || (this.activeLayoutId === groupId && this.scopeDirty);
    }

    /** Od tej chwili wszystkie ustawienia frontów dotyczą tylko tego układu. */
    enterLayoutScope(groupId) {
        if (groupId == null || this.activeLayoutId === groupId) return;
        this.exitLayoutScope(false);
        this.globalLookSaved = this.captureLook();
        this.activeLayoutId = groupId;
        this.scopeDirty = false;
        const own = this.layoutLooks.get(groupId);
        if (own) this.applyLook(own);
        this.notifyBackgroundChanged();
        this.scopeDirty = false;
    }

    /** Wraca do ustawień całego baru. Zmiany wprowadzone w układzie zostają zapisane jako jego własny wygląd. */
    exitLayoutScope(refresh = true) {
        if (this.activeLayoutId == null) return;
        if (this.scopeDirty) this.layoutLooks.set(this.activeLayoutId, this.captureLook());
        this.applyLook(this.globalLookSaved);
        this.activeLayoutId = null;
        this.globalLookSaved = null;
        this.scopeDirty = false;
        if (refresh) {
            this.updateFrontPanoramas();
            this.notifyBackgroundChanged();
            this.scopeDirty = false;
        }
    }

    /** Wszystkie układy wracają do wspólnego wyglądu całego baru. */
    clearAllLayoutLooks() {
        this.exitLayoutScope(false);
        this.layoutLooks.clear();
        this.subgroupLooks.clear();
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
        this.scopeDirty = false;
    }

    /** Część odcięta od układu dostaje kopię jego własnego wyglądu (bez skoku wizualnego). */
    cloneLayoutLook(fromId, toId) {
        if (fromId == null || toId == null) return;
        if (this.hasLayoutLook(fromId)) {
            const look = this.activeLayoutId === fromId ? this.captureLook() : this.layoutLooks.get(fromId);
            if (look) this.layoutLooks.set(toId, { ...look });
        }
        ['bars', 'back'].forEach(sub => {
            const l = this.subgroupLooks.get(`${fromId}:${sub}`);
            if (l) this.subgroupLooks.set(`${toId}:${sub}`, { ...l });
        });
    }

    mergeLayoutLooks(groupId, sourceIds) {
        if (!this.hasLayoutLook(groupId)) {
            const sourceId = sourceIds.find(id => this.hasLayoutLook(id));
            if (sourceId != null) {
                const look = sourceId === this.activeLayoutId ? this.captureLook() : this.layoutLooks.get(sourceId);
                this.layoutLooks.set(groupId, { ...look });
                if (groupId === this.activeLayoutId) {
                    this.applyLook(look);
                    this.scopeDirty = true;
                }
            }
        }
        for (const subgroup of ['bars', 'back']) {
            const key = `${groupId}:${subgroup}`;
            if (this.subgroupLooks.has(key)) continue;
            const source = sourceIds.map(id => this.subgroupLooks.get(`${id}:${subgroup}`)).find(Boolean);
            if (source) this.subgroupLooks.set(key, { ...source });
        }
    }

    /** Układ wraca do ustawień całego baru. */
    resetLayoutLook(groupId) {
        this.layoutLooks.delete(groupId);
        this.subgroupLooks.delete(`${groupId}:bars`);
        this.subgroupLooks.delete(`${groupId}:back`);
        if (this.activeLayoutId === groupId) {
            this.applyLook(this.globalLookSaved);
            this.scopeDirty = false;
        }
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
        this.scopeDirty = false;
    }

    _clearOverridesForTargets(targets) {
        if (!Array.isArray(targets)) return;
        targets.forEach(m => {
            const entry = this.moduleGraphics.get(m.id);
            if (entry && entry.texture) entry.texture.dispose();
            this.moduleGraphics.delete(m.id);
            this.clearCornerGraphics(m.id);
            this.moduleColors.delete(m.id);
        });
    }

    _getOrCreateScopeLook(scope) {
        const mode = scope?.mode || 'all';
        const gid = scope?.groupId;
        if (mode === 'subgroup' && gid != null && scope?.subgroup) {
            const key = `${gid}:${scope.subgroup}`;
            if (!this.subgroupLooks.has(key)) {
                this.subgroupLooks.set(key, { ...this.getLookFor(gid) });
            }
            return this.subgroupLooks.get(key);
        }
        if (mode === 'group' && gid != null) {
            this.subgroupLooks.delete(`${gid}:bars`);
            this.subgroupLooks.delete(`${gid}:back`);
            if (this.activeLayoutId === gid) {
                this.scopeDirty = true;
                return this;
            }
            if (!this.layoutLooks.has(gid)) {
                this.layoutLooks.set(gid, { ...this.getGlobalLook() });
            }
            return this.layoutLooks.get(gid);
        }
        return null;
    }

    resolveGraphicScope(scope) {
        if (scope.groupId == null) return scope;
        const tracked = this.barBuilder.getTrackedModules();
        const current = tracked.find(mod => mod.id === scope.moduleData?.id)
            || tracked.find(mod => scope.targets?.some(target => target.id === mod.id))
            || tracked.find(mod => mod.groupId === scope.groupId);
        return current ? { ...scope, groupId: current.groupId ?? scope.groupId } : null;
    }

    getScopeState(scope = {}) {
        const mode = scope?.mode || 'all';
        const gid = scope?.groupId;
        const subgroup = scope?.subgroup;
        const mod = scope?.moduleData;

        if (mode === 'single' && mod) {
            const ownGraphic = this.moduleGraphics.get(mod.id) || null;
            const inheritedGraphic = mod.modelKey === 'BAR_STRAIGHT' && this.frontArtwork.get(mod.id)?.[0]?.graphic;
            const g = ownGraphic || inheritedGraphic;
            const c = this.moduleColors.get(mod.id) || null;
            const inherited = this.getLookForSubgroup(mod.groupId, this.barBuilder.getSubgroupTypeFor(mod));
            return {
                mode: 'single',
                hasOverride: !!(ownGraphic || c || this.cornerGraphics.get(mod.id)?.some(slot => slot?.graphic)),
                moduleGraphic: ownGraphic,
                moduleColor: c,
                presetId: g ? null : (inherited.isBackgroundEnabled ? inherited.activePresetId : null),
                solidColor: c || (!g && !inherited.isBackgroundEnabled ? inherited.frontSolidColor : null),
                isBackgroundEnabled: !!g || (!c && !!inherited.isBackgroundEnabled),
                backgroundMode: inherited.backgroundMode || 'chain',
                spanModules: inherited.backgroundSpanModules || 5,
                url: g ? g.dataUrl : (inherited.isBackgroundEnabled ? inherited.currentBackgroundUrl : null),
                name: g ? g.name : null
            };
        }

        let look = this.getGlobalLook();
        let hasOverride = !!(this.isBackgroundEnabled || this.frontSolidColor || this.shelfSolidColor);
        if (mode === 'subgroup' && gid != null && subgroup) {
            look = this.getLookForSubgroup(gid, subgroup);
            hasOverride = this.subgroupLooks.has(`${gid}:${subgroup}`);
        } else if (mode === 'group' && gid != null) {
            look = this.getLookFor(gid);
            hasOverride = this.hasLayoutLook(gid) || this.subgroupLooks.has(`${gid}:bars`) || this.subgroupLooks.has(`${gid}:back`);
        }

        return {
            mode,
            hasOverride,
            presetId: look.isBackgroundEnabled ? look.activePresetId : null,
            solidColor: look.frontSolidColor || null,
            isBackgroundEnabled: !!look.isBackgroundEnabled,
            backgroundMode: look.backgroundMode || 'chain',
            spanModules: look.backgroundSpanModules || 5,
            url: look.isBackgroundEnabled ? look.currentBackgroundUrl : null
        };
    }

    hasScopeSubgroupDiff(groupId) {
        if (groupId == null) return false;
        return this.subgroupLooks.has(`${groupId}:bars`) || this.subgroupLooks.has(`${groupId}:back`);
    }

    applyCatalogPresetToScope(presetId, scope = {}, onLoaded = null) {
        const preset = PANORAMA_PRESETS.find(p => p.id === presetId);
        if (!preset) return;
        const mode = scope?.mode || 'all';
        if (mode === 'single' && scope.moduleData) {
            this.setModuleGraphicFromPreset(scope.moduleData, presetId, onLoaded);
            return;
        }
        const targets = scope?.targets || [];
        if (mode === 'subgroup' || mode === 'group') {
            this._clearOverridesForTargets(targets);
        } else if (mode === 'all') {
            this.layoutLooks.clear();
            this.subgroupLooks.clear();
            this.clearAllModuleGraphics();
        }

        this.loadBackgroundTexture(preset.file, (texture) => {
            if (mode === 'all' || scope?.groupId == null) {
                this.activePresetId = presetId;
                this.currentBackgroundUrl = preset.file;
                this.currentBackgroundTexture = texture;
                this.isBackgroundEnabled = true;
            } else {
                const targetLook = this._getOrCreateScopeLook(this.resolveGraphicScope(scope));
                if (targetLook) {
                    targetLook.activePresetId = presetId;
                    targetLook.currentBackgroundUrl = preset.file;
                    targetLook.currentBackgroundTexture = texture;
                    targetLook.isBackgroundEnabled = true;
                }
            }
            this.updateFrontPanoramas();
            this.notifyBackgroundChanged();
            if (onLoaded) onLoaded(preset.file);
        });
    }

    /** Zapamiętuje wgraną grafikę, żeby można było do niej wrócić jednym kliknięciem. */
    rememberUploadedGraphic(dataUrl, name = '') {
        if (!dataUrl) return;
        this.uploadedGraphics = this.uploadedGraphics.filter(u => u.dataUrl !== dataUrl);
        this.uploadedGraphics.unshift({ dataUrl, name: name || 'Własna grafika' });
        if (this.uploadedGraphics.length > 6) this.uploadedGraphics.length = 6;
    }

    applyUploadedFileToScope(file, scope = {}, onLoaded = null) {
        if (!file || !file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            this.rememberUploadedGraphic(e.target.result, file.name);
            this.applyUploadedDataUrlToScope(e.target.result, file.name, scope, onLoaded);
        };
        reader.readAsDataURL(file);
    }

    /** Nakłada wgraną (lub zapamiętaną) grafikę na wskazany zakres: moduł, podgrupę, układ albo cały bar. */
    applyUploadedDataUrlToScope(dataUrl, name = '', scope = {}, onLoaded = null) {
        if (!dataUrl) return;
        const mode = scope?.mode || 'all';
        if (mode === 'single' && scope.moduleData) {
            this.setModuleGraphicFromDataUrl(scope.moduleData, dataUrl, name, onLoaded);
            return;
        }
        const targets = scope?.targets || [];
        if (mode === 'subgroup' || mode === 'group') {
            this._clearOverridesForTargets(targets);
        } else if (mode === 'all') {
            this.layoutLooks.clear();
            this.subgroupLooks.clear();
        }
        this.loadBackgroundTexture(dataUrl, (texture) => {
            if (mode === 'all' || scope?.groupId == null) {
                this.activePresetId = null;
                this.currentBackgroundUrl = dataUrl;
                this.currentBackgroundTexture = texture;
                this.isBackgroundEnabled = true;
            } else {
                const targetLook = this._getOrCreateScopeLook(this.resolveGraphicScope(scope));
                if (targetLook) {
                    targetLook.activePresetId = null;
                    targetLook.currentBackgroundUrl = dataUrl;
                    targetLook.currentBackgroundTexture = texture;
                    targetLook.isBackgroundEnabled = true;
                }
            }
            this.updateFrontPanoramas();
            this.notifyBackgroundChanged();
            if (onLoaded) onLoaded(dataUrl);
        });
    }

    applySolidColorToScope(hex, scope = {}) {
        const mode = scope?.mode || 'all';
        const color = hex || null;
        if (mode === 'single' && scope.moduleData) {
            this.setModuleColor(scope.moduleData, color);
            return;
        }
        if (mode === 'subgroup' || mode === 'group') {
            this._clearOverridesForTargets(scope.targets || []);
            const targetLook = this._getOrCreateScopeLook(scope);
            if (targetLook) {
                targetLook.isBackgroundEnabled = false;
                targetLook.frontSolidColor = color;
                targetLook.shelfSolidColor = color;
            }
            this.updateFrontPanoramas();
            this.notifyBackgroundChanged();
            return;
        }
        this.layoutLooks.clear();
        this.subgroupLooks.clear();
        this.isBackgroundEnabled = false;
        this.setFrontSolidColor(color);
    }

    setPanoramaModeForScope(bgMode, scope = {}) {
        const modeVal = (bgMode === 'repeat') ? 'repeat' : 'chain';
        const mode = scope?.mode || 'all';
        if (mode === 'subgroup' || mode === 'group') {
            const targetLook = this._getOrCreateScopeLook(scope);
            if (targetLook) targetLook.backgroundMode = modeVal;
            this.updateFrontPanoramas();
            this.notifyBackgroundChanged();
            return;
        }
        this.setBackgroundMode(modeVal);
    }

    setPanoramaSpanForScope(spanCount, scope = {}) {
        const span = Math.max(1, Math.min(20, parseInt(spanCount, 10) || 5));
        const mode = scope?.mode || 'all';
        if (mode === 'subgroup' || mode === 'group') {
            const targetLook = this._getOrCreateScopeLook(scope);
            if (targetLook) {
                targetLook.backgroundSpanModules = span;
                targetLook.shelfSpanModules = span;
            }
            this.updateFrontPanoramas();
            this.notifyBackgroundChanged();
            return;
        }
        this.setBackgroundSpan(span);
    }

    resetScopeLook(scope = {}) {
        const mode = scope?.mode || 'all';
        const gid = scope?.groupId;
        if (mode === 'single' && scope.moduleData) {
            this.clearModuleGraphic(scope.moduleData);
            return;
        }
        if (mode === 'subgroup' && gid != null && scope.subgroup) {
            this._clearOverridesForTargets(scope.targets || []);
            this.subgroupLooks.delete(`${gid}:${scope.subgroup}`);
            this.updateFrontPanoramas();
            this.notifyBackgroundChanged();
            return;
        }
        if (mode === 'group' && gid != null) {
            this._clearOverridesForTargets(scope.targets || []);
            this.resetLayoutLook(gid);
            return;
        }
        this.layoutLooks.clear();
        this.subgroupLooks.clear();
        this.clearAllModuleGraphics();
        this.frontSolidColor = null;
        this.shelfSolidColor = null;
        this.resetBackgroundGraphic();
    }

    /** Wykonuje funkcję z chwilowo podstawionym wyglądem (pola „na żywo” wracają po wykonaniu). */
    withLook(look, fn) {
        const live = this.captureLook();
        this.applyLook(look);
        try { return fn(); } finally { this.applyLook(live); }
    }

    // ==========================================
    // KOLOR JEDNOLITY I GRAFIKA NA KONKRETNY MODUŁ
    // ==========================================

    /** Ustawia jednolity kolor wszystkich frontów baru (null = domyślny front basic). */
    setFrontSolidColor(hex) {
        this.frontSolidColor = hex || null;
        // Bar i regały to jeden zestaw: ten sam kolor
        this.shelfSolidColor = this.frontSolidColor;
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    /** Ustawia jednolity kolor tła regałów zaplecza (null = domyślny). */
    setShelfSolidColor(hex) {
        this.shelfSolidColor = hex || null;
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    /** Czy na scenie jest cokolwiek, co wymaga przeliczenia frontów po zmianie układu. */
    hasFrontOverrides() {
        return !!(this.isBackgroundEnabled || this.frontSolidColor || this.shelfSolidColor || this.moduleGraphics.size || this.moduleColors.size || this.cornerGraphics.size || this.layoutLooks.size || this.subgroupLooks.size || this.activeLayoutId != null);
    }

    canHoldModuleGraphic(moduleData) {
        const k = moduleData && moduleData.modelKey;
        return !!k && (k === 'BAR_STRAIGHT' || k === 'BACK_SHELF' || k.startsWith('BAR_CORNER'));
    }

    /** Wgrywa grafikę tylko na wskazany moduł (bar, narożnik lub regał). */
    setModuleGraphicFromFile(moduleData, file, onLoaded = null) {
        if (!this.canHoldModuleGraphic(moduleData) || !file || !file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (e) => this.setModuleGraphicFromDataUrl(moduleData, e.target.result, file.name, onLoaded);
        reader.readAsDataURL(file);
    }

    _getAnisotropy() {
        return Math.min(8, window.app?.renderer?.capabilities?.getMaxAnisotropy?.() || 8);
    }

    _assignFrontMap(mat, nextMap) {
        const prevMap = mat.map;
        if (prevMap && prevMap !== nextMap && prevMap.userData?.isFrontClone) {
            prevMap.dispose();
        }
        mat.map = nextMap;
    }

    loadModuleGraphicTexture(dataUrl, onLoaded, onError) {
        this.textureLoader.load(dataUrl, (texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.wrapS = THREE.RepeatWrapping;
            texture.wrapT = THREE.ClampToEdgeWrapping;
            texture.flipY = true;
            texture.anisotropy = this._getAnisotropy();
            onLoaded(texture);
        }, undefined, onError);
    }

    setModuleGraphicFromDataUrl(moduleData, dataUrl, name = '', onLoaded = null, keepCornerSides = false) {
        if (!this.canHoldModuleGraphic(moduleData) || !dataUrl) return;
        const cornerSnapshot = keepCornerSides ? null : this.cornerGraphics.get(moduleData.id)?.map(
            slot => slot && { ...slot }
        );
        this.loadModuleGraphicTexture(dataUrl, (texture) => {
            if (!this.barBuilder.getTrackedModules().some(mod => mod.id === moduleData.id)) {
                texture.dispose();
                return;
            }
            const prevEntry = this.moduleGraphics.get(moduleData.id);
            if (prevEntry && prevEntry.texture && prevEntry.texture !== texture) {
                prevEntry.texture.dispose();
            }
            cornerSnapshot?.forEach((previous, side) => {
                const current = this.cornerGraphics.get(moduleData.id)?.[side];
                if (previous && current && previous.graphic === current.graphic && previous.request === current.request) {
                    this.clearCornerGraphics(moduleData.id, side);
                }
            });
            this.moduleColors.delete(moduleData.id);
            this.moduleGraphics.set(moduleData.id, { dataUrl, name, texture });
            this.updateFrontPanoramas();
            this.notifyBackgroundChanged();
            if (onLoaded) onLoaded(dataUrl);
        });
    }

    setCornerSideGraphic(moduleData, side, { file, dataUrl, name = '' }, onLoaded, onError) {
        if (!moduleData?.modelKey?.startsWith('BAR_CORNER') || (side !== 0 && side !== 1)) return;
        if (file ? !file.type.startsWith('image/') : !dataUrl) {
            onError?.();
            return;
        }

        const id = moduleData.id;
        const sides = this.cornerGraphics.get(id) || [];
        const slot = sides[side] || {};
        const request = Symbol();
        slot.request = request;
        sides[side] = slot;
        this.cornerGraphics.set(id, sides);
        const isCurrent = () => this.cornerGraphics.get(id)?.[side]?.request === request;
        const fail = () => {
            if (!isCurrent()) return;
            delete slot.request;
            if (!slot.graphic) this.clearCornerGraphics(id, side);
            onError?.();
        };
        const load = (url, filename) => {
            if (!isCurrent()) return;
            this.loadModuleGraphicTexture(url, (texture) => {
                if (!isCurrent()) {
                    texture.dispose();
                    return;
                }
                delete slot.request;
                slot.graphic?.texture.dispose();
                slot.graphic = { dataUrl: url, name: filename, texture };
                this.moduleColors.delete(id);
                this.updateFrontPanoramas();
                this.notifyBackgroundChanged();
                onLoaded?.();
            }, fail);
        };
        if (file) {
            const reader = new FileReader();
            reader.onload = () => load(reader.result, file.name);
            reader.onerror = fail;
            reader.readAsDataURL(file);
        } else {
            load(dataUrl, name);
        }
    }

    clearCornerGraphics(id, side = null) {
        const sides = this.cornerGraphics.get(id);
        if (!sides) return;
        if (side === null) {
            sides.forEach(slot => slot?.graphic?.texture.dispose());
            this.cornerGraphics.delete(id);
            return;
        }
        sides[side]?.graphic?.texture.dispose();
        delete sides[side];
        if (!sides.some(Boolean)) this.cornerGraphics.delete(id);
    }

    resetCornerSideGraphic(moduleData, side) {
        this.clearCornerGraphics(moduleData.id, side);
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    getCornerSideState(moduleData, side) {
        const { id } = moduleData;
        const own = this.cornerGraphics.get(id)?.[side]?.graphic;
        if (own) return { source: 'own', graphic: own };
        const shared = this.moduleGraphics.get(id);
        if (shared) return { source: 'shared', graphic: shared };
        const artwork = this.frontArtwork.get(id)?.[side];
        if (artwork) return { source: 'neighbor', graphic: artwork.graphic };
        return { source: 'default', graphic: null };
    }

    /** Proporcje frontu pojedynczego modułu (szer./wys.) według wymiarów paneli do druku. */
    moduleGraphicAspect(modelKey) {
        if (modelKey === 'BACK_SHELF') return 149 / 131.2;
        if (modelKey && modelKey.startsWith('BAR_CORNER')) return (63 * 2) / 107.1;
        return 149 / 107.1;
    }

    /**
     * Ustawia na jednym module wzór z katalogu grafiki/. Obraz jest przycinany do proporcji frontu
     * tego modułu (środek kadru), żeby się nie rozciągał.
     */
    setModuleGraphicFromPreset(moduleData, presetId, onLoaded = null) {
        const preset = PANORAMA_PRESETS.find(p => p.id === presetId);
        if (!preset || !this.canHoldModuleGraphic(moduleData)) return;
        const img = new Image();
        img.onload = () => {
            const aspect = this.moduleGraphicAspect(moduleData.modelKey);
            const iw = img.naturalWidth, ih = img.naturalHeight;
            let sw = iw, sh = ih;
            if (iw / ih > aspect) sw = Math.round(ih * aspect); else sh = Math.round(iw / aspect);
            const sx = Math.round((iw - sw) / 2), sy = Math.round((ih - sh) / 2);
            const out = document.createElement('canvas');
            out.width = Math.min(1500, sw);
            out.height = Math.round(out.width / aspect);
            out.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, out.width, out.height);
            this.setModuleGraphicFromDataUrl(moduleData, out.toDataURL('image/jpeg', 0.9), preset.name, onLoaded);
        };
        img.src = preset.file;
    }

    /** Jednolity kolor frontu tylko dla wskazanego modułu (null = bez własnego koloru). */
    setModuleColor(moduleData, hex) {
        if (!this.canHoldModuleGraphic(moduleData)) return;
        if (!hex) {
            this.moduleColors.delete(moduleData.id);
        } else {
            const entry = this.moduleGraphics.get(moduleData.id);
            if (entry && entry.texture) entry.texture.dispose();
            this.moduleGraphics.delete(moduleData.id);
            this.clearCornerGraphics(moduleData.id);
            this.moduleColors.set(moduleData.id, hex);
        }
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    clearModuleGraphic(moduleData) {
        if (!moduleData) return;
        const entry = this.moduleGraphics.get(moduleData.id);
        if (entry && entry.texture) entry.texture.dispose();
        this.moduleGraphics.delete(moduleData.id);
        this.clearCornerGraphics(moduleData.id);
        this.moduleColors.delete(moduleData.id);
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    clearAllModuleGraphics() {
        this.moduleGraphics.forEach(e => e.texture && e.texture.dispose());
        this.moduleGraphics.clear();
        this.cornerGraphics.forEach((_, id) => this.clearCornerGraphics(id));
        this.moduleColors.clear();
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    /** Usuwa grafiki modułów, których nie ma już na scenie. */
    pruneModuleGraphics() {
        const tracked = this.barBuilder.getTrackedModules();
        const ids = new Set(tracked.map(m => m.id));
        this.moduleGraphics.forEach((entry, id) => {
            if (!ids.has(id)) {
                entry.texture?.dispose();
                this.moduleGraphics.delete(id);
            }
        });
        this.cornerGraphics.forEach((_, id) => { if (!ids.has(id)) this.clearCornerGraphics(id); });
        [...this.moduleColors.keys()].forEach(id => { if (!ids.has(id)) this.moduleColors.delete(id); });
        const groups = new Set(tracked.map(m => m.groupId).filter(Boolean));
        [...this.layoutLooks.keys()].forEach(g => { if (!groups.has(g)) this.layoutLooks.delete(g); });
        [...this.subgroupLooks.keys()].forEach(key => {
            const gid = Number(key.split(':')[0]);
            if (!groups.has(gid)) this.subgroupLooks.delete(key);
        });
    }

    // ==========================================
    // OBSŁUGA TŁA PANORAMICZNEGO (FRONT BARU)
    // ==========================================

    /**
     * Ustawia gotowy preset tła z katalogu grafiki/
     */
    setBackgroundPreset(presetId, onLoaded = null) {
        const preset = PANORAMA_PRESETS.find(p => p.id === presetId);
        if (!preset) return;

        this.activePresetId = presetId;
        this.currentBackgroundUrl = preset.file;
        this.loadBackgroundTexture(preset.file, (texture) => {
            this.isBackgroundEnabled = true;
            this.updateFrontPanoramas();
            this.notifyBackgroundChanged();
            if (onLoaded) onLoaded(preset.file);
        });
    }

    /**
     * Wczytuje własny plik graficzny jako tło frontów
     */
    loadBackgroundFromFile(file, onLoaded = null) {
        if (!file || !file.type.startsWith('image/')) {
            console.warn('Wybrany plik nie jest obrazem.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const dataUrl = e.target.result;
            this.activePresetId = null;
            this.currentBackgroundUrl = dataUrl;
            this.loadBackgroundTexture(dataUrl, (texture) => {
                this.isBackgroundEnabled = true;
                this.updateFrontPanoramas();
                this.notifyBackgroundChanged();
                if (onLoaded) onLoaded(dataUrl);
            });
        };
        reader.readAsDataURL(file);
    }


    loadBackgroundTexture(url, onReady = null) {
        const cached = this._textureCache.get(url);
        if (cached) {
            this.currentBackgroundTexture = cached;
            if (onReady) onReady(cached);
            return;
        }
        this.textureLoader.load(url, (texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.wrapS = THREE.RepeatWrapping;
            texture.wrapT = THREE.ClampToEdgeWrapping;
            texture.flipY = true;
            texture.anisotropy = this._getAnisotropy();
            if (url && !url.startsWith('data:')) {
                this._textureCache.set(url, texture);
            }
            this.currentBackgroundTexture = texture;
            if (onReady) onReady(texture);
        });
    }

    setBackgroundSpan(modulesCount) {
        this.backgroundSpanModules = Math.max(1, Math.min(20, parseInt(modulesCount, 10) || 5));
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    setShelfSpan(modulesCount) {
        this.shelfSpanModules = Math.max(1, Math.min(20, parseInt(modulesCount, 10) || 3));
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    setBackgroundEnabled(enabled) {
        this.isBackgroundEnabled = !!enabled;
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    setBackgroundMode(mode) {
        if (mode === 'chain' || mode === 'repeat') {
            this.backgroundMode = mode;
            this.updateFrontPanoramas();
            this.notifyBackgroundChanged();
        }
    }

    resetBackgroundGraphic() {
        this.isBackgroundEnabled = false;
        this.currentBackgroundUrl = null;
        this.currentBackgroundTexture = null;
        this.activePresetId = null;
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    /**
     * Wykrywa ciągi modułów z frontem dekoracyjnym (bary proste i narożniki),
     * łącząc je wzdłuż fizycznych styków złączy w przestrzeni 3D
     */
    detectBarChains() {
        const frontModules = this.barBuilder.modules.filter(m => 
            m.modelKey === 'BAR_STRAIGHT' ||
            m.modelKey === 'BAR_CORNER_RIGHT' ||
            m.modelKey === 'BAR_CORNER_LEFT' ||
            m.modelKey === 'BAR_CORNER'
        );
        if (frontModules.length === 0) return [];

        const threshold = 0.28; // promień tolerancji styków złączy

        const getFrontInfo = (m) => {
            const rot = m.mesh.rotation.y;
            const pos = m.mesh.position;
            let frontLength = 1.50;
            let localIn = new THREE.Vector3(0, 0.5, 0);
            let localOut = new THREE.Vector3(0, 0.5, 0);

            if (m.modelKey === 'BAR_STRAIGHT') {
                frontLength = 1.50;
                localIn.set(-0.75, 0.5, 0);
                localOut.set(0.75, 0.5, 0);
            } else if (m.modelKey === 'BAR_CORNER_RIGHT' || m.modelKey === 'BAR_CORNER') {
                frontLength = 1.36;
                localIn.set(-0.475, 0.5, 0);
                localOut.set(0, 0.5, -0.475);
            } else if (m.modelKey === 'BAR_CORNER_LEFT') {
                frontLength = 1.36;
                localIn.set(0.475, 0.5, 0);
                localOut.set(0, 0.5, -0.475);
            }

            const worldIn = localIn.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), rot).add(pos);
            const worldOut = localOut.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), rot).add(pos);

            return {
                id: m.id,
                module: m,
                modelKey: m.modelKey,
                frontLength,
                worldIn,
                worldOut,
                connections: []
            };
        };

        const frontInfos = new Map();
        frontModules.forEach(m => {
            frontInfos.set(m.id, getFrontInfo(m));
        });

        // Wykryj wzajemne połączenia portów wejścia / wyjścia w przestrzeni świata
        const infoList = [...frontInfos.values()].sort(compareModulePosition);
        for (let i = 0; i < infoList.length; i++) {
            for (let j = i + 1; j < infoList.length; j++) {
                const a = infoList[i];
                const b = infoList[j];

                const dOutIn = a.worldOut.distanceTo(b.worldIn);
                const dInOut = a.worldIn.distanceTo(b.worldOut);
                const dOutOut = a.worldOut.distanceTo(b.worldOut);
                const dInIn = a.worldIn.distanceTo(b.worldIn);

                if (dOutIn < threshold) {
                    a.connections.push({ otherId: b.id, myPort: 'out', otherPort: 'in' });
                    b.connections.push({ otherId: a.id, myPort: 'in', otherPort: 'out' });
                } else if (dInOut < threshold) {
                    a.connections.push({ otherId: b.id, myPort: 'in', otherPort: 'out' });
                    b.connections.push({ otherId: a.id, myPort: 'out', otherPort: 'in' });
                } else if (dOutOut < threshold) {
                    a.connections.push({ otherId: b.id, myPort: 'out', otherPort: 'out' });
                    b.connections.push({ otherId: a.id, myPort: 'out', otherPort: 'out' });
                } else if (dInIn < threshold) {
                    a.connections.push({ otherId: b.id, myPort: 'in', otherPort: 'in' });
                    b.connections.push({ otherId: a.id, myPort: 'in', otherPort: 'in' });
                }
            }
        }

        const visited = new Set();
        const chains = [];
        const chainItem = (info, isReversed) => ({
            module: info.module,
            frontLength: info.frontLength,
            isReversed
        });

        // 1. Rozpocznij od końców ciągów (moduły ze stopniem połączeń <= 1)
        const endpoints = infoList.filter(info => info.connections.length <= 1);
        endpoints.forEach(startInfo => {
            if (visited.has(startInfo.id)) return;

            const chain = [];
            let curr = startInfo;
            let prevId = null;
            let enterViaPort = (curr.connections.length === 1)
                ? (curr.connections[0].myPort === 'out' ? 'in' : 'out')
                : 'in';

            while (curr && !visited.has(curr.id)) {
                visited.add(curr.id);

                const isReversed = (enterViaPort === 'out');
                chain.push(chainItem(curr, isReversed));

                const exitPort = isReversed ? 'in' : 'out';
                const nextConn = curr.connections.find(c => c.otherId !== prevId && c.myPort === exitPort) ||
                                 curr.connections.find(c => c.otherId !== prevId);

                if (nextConn) {
                    prevId = curr.id;
                    enterViaPort = nextConn.otherPort;
                    curr = frontInfos.get(nextConn.otherId);
                } else {
                    curr = null;
                }
            }

            if (chain.length > 0) chains.push(chain);
        });

        // 2. Obsłuż pozostałe moduły (np. zapętlenia, wyspy lub zamknięte bary)
        infoList.forEach(info => {
            if (!visited.has(info.id)) {
                const chain = [];
                let curr = info;
                let prevId = null;
                let enterViaPort = 'in';

                while (curr && !visited.has(curr.id)) {
                    visited.add(curr.id);
                    const isReversed = (enterViaPort === 'out');
                    chain.push(chainItem(curr, isReversed));

                    const exitPort = isReversed ? 'in' : 'out';
                    const nextConn = curr.connections.find(c => c.otherId !== prevId && c.myPort === exitPort) ||
                                     curr.connections.find(c => c.otherId !== prevId);

                    if (nextConn) {
                        prevId = curr.id;
                        enterViaPort = nextConn.otherPort;
                        curr = frontInfos.get(nextConn.otherId);
                    } else {
                        curr = null;
                    }
                }

                if (chain.length > 0) chains.push(chain);
            }
        });

        return chains;
    }

    /**
     * Wykrywa ciągi modułów regałów zaplecza (BACK_SHELF) wraz z łączącymi je lodówkami (BACK_FRIDGE, BACK_FRIDGE_SLIM),
     * zapewniając ciągłość panoramy na regałach nawet gdy są rozdzielone lodówkami w przestrzeni 3D.
     */
    detectShelfChains() {
        const backBarKeys = new Set(['BACK_SHELF', 'BACK_FRIDGE', 'BACK_FRIDGE_SLIM']);
        const backBarModules = this.barBuilder.modules.filter(m => backBarKeys.has(m.modelKey));
        if (backBarModules.length === 0) return [];

        const threshold = 0.28; // promień tolerancji styków złączy regałów i lodówek

        const getBackBarInfo = (m) => {
            const rot = m.mesh.rotation.y;
            const pos = m.mesh.position;
            let width = 1.50;
            if (m.modelKey === 'BACK_FRIDGE') width = 1.00;
            else if (m.modelKey === 'BACK_FRIDGE_SLIM') width = 0.50;
            const halfW = width / 2;

            // W lokalnych współrzędnych modułu: wejście to lewa strona (X = -halfW), wyjście to prawa strona (X = +halfW)
            const localIn = new THREE.Vector3(-halfW, 0.9, 0);
            const localOut = new THREE.Vector3(halfW, 0.9, 0);

            const worldIn = localIn.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), rot).add(pos);
            const worldOut = localOut.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), rot).add(pos);

            return {
                id: m.id,
                module: m,
                modelKey: m.modelKey,
                isShelf: (m.modelKey === 'BACK_SHELF'),
                frontLength: 1.50, // standardowa długość płyty regału
                physicalWidth: width,
                worldIn,
                worldOut,
                connections: []
            };
        };

        const shelfInfos = new Map();
        backBarModules.forEach(m => {
            shelfInfos.set(m.id, getBackBarInfo(m));
        });

        // Wykryj wzajemne połączenia portów lewego i prawego boku regałów / lodówek
        const infoList = [...shelfInfos.values()].sort(compareModulePosition);
        for (let i = 0; i < infoList.length; i++) {
            for (let j = i + 1; j < infoList.length; j++) {
                const a = infoList[i];
                const b = infoList[j];

                const dOutIn = a.worldOut.distanceTo(b.worldIn);
                const dInOut = a.worldIn.distanceTo(b.worldOut);
                const dOutOut = a.worldOut.distanceTo(b.worldOut);
                const dInIn = a.worldIn.distanceTo(b.worldIn);

                if (dOutIn < threshold) {
                    a.connections.push({ otherId: b.id, myPort: 'out', otherPort: 'in' });
                    b.connections.push({ otherId: a.id, myPort: 'in', otherPort: 'out' });
                } else if (dInOut < threshold) {
                    a.connections.push({ otherId: b.id, myPort: 'in', otherPort: 'out' });
                    b.connections.push({ otherId: a.id, myPort: 'out', otherPort: 'in' });
                } else if (dOutOut < threshold) {
                    a.connections.push({ otherId: b.id, myPort: 'out', otherPort: 'out' });
                    b.connections.push({ otherId: a.id, myPort: 'out', otherPort: 'out' });
                } else if (dInIn < threshold) {
                    a.connections.push({ otherId: b.id, myPort: 'in', otherPort: 'in' });
                    b.connections.push({ otherId: a.id, myPort: 'in', otherPort: 'in' });
                }
            }
        }

        const visited = new Set();
        const chains = [];

        // 1. Rozpocznij od końców ciągów (moduły ze stopniem połączeń <= 1),
        // preferując moduły z wolnym lewym portem 'in' (początek ciągu od lewej)
        const endpoints = infoList.filter(info => info.connections.length <= 1);
        endpoints.sort((a, b) => {
            const aOpenIn = (a.connections.length === 0 || a.connections[0].myPort === 'out') ? 1 : 0;
            const bOpenIn = (b.connections.length === 0 || b.connections[0].myPort === 'out') ? 1 : 0;
            return bOpenIn - aOpenIn;
        });

        endpoints.forEach(startInfo => {
            if (visited.has(startInfo.id)) return;

            const chain = [];
            let curr = startInfo;
            let prevId = null;
            let enterViaPort = (curr.connections.length === 1)
                ? (curr.connections[0].myPort === 'out' ? 'in' : 'out')
                : 'in';

            while (curr && !visited.has(curr.id)) {
                visited.add(curr.id);

                const isReversed = (enterViaPort === 'out');
                chain.push({
                    module: curr.module,
                    modelKey: curr.modelKey,
                    isShelf: curr.isShelf,
                    frontLength: curr.frontLength,
                    isReversed: isReversed
                });

                const exitPort = isReversed ? 'in' : 'out';
                const nextConn = curr.connections.find(c => c.otherId !== prevId && c.myPort === exitPort) ||
                                 curr.connections.find(c => c.otherId !== prevId);

                if (nextConn) {
                    prevId = curr.id;
                    enterViaPort = nextConn.otherPort;
                    curr = shelfInfos.get(nextConn.otherId);
                } else {
                    curr = null;
                }
            }

            if (chain.length > 0) chains.push(chain);
        });

        // 2. Obsłuż ewentualne pozostałe moduły
        infoList.forEach(info => {
            if (!visited.has(info.id)) {
                const chain = [];
                let curr = info;
                let prevId = null;
                let enterViaPort = 'in';

                while (curr && !visited.has(curr.id)) {
                    visited.add(curr.id);
                    const isReversed = (enterViaPort === 'out');
                    chain.push({
                        module: curr.module,
                        modelKey: curr.modelKey,
                        isShelf: curr.isShelf,
                        frontLength: curr.frontLength,
                        isReversed: isReversed
                    });

                    const exitPort = isReversed ? 'in' : 'out';
                    const nextConn = curr.connections.find(c => c.otherId !== prevId && c.myPort === exitPort) ||
                                     curr.connections.find(c => c.otherId !== prevId);

                    if (nextConn) {
                        prevId = curr.id;
                        enterViaPort = nextConn.otherPort;
                        curr = shelfInfos.get(nextConn.otherId);
                    } else {
                        curr = null;
                    }
                }

                if (chain.length > 0) chains.push(chain);
            }
        });

        return chains;
    }

    /** Rozkłada każdą grafikę raz, na całej przylegającej do niej części frontu. */
    mapBarArtwork(chain) {
        if (chain.length < 2) return;
        const panels = [];
        let distance = 0;
        chain.forEach(({ module, frontLength, isReversed }) => {
            const corner = module.modelKey.startsWith('BAR_CORNER');
            const sides = corner ? (isReversed ? [1, 0] : [0, 1]) : [0];
            const panelWidth = frontLength / sides.length;
            const whole = this.moduleGraphics.get(module.id);
            const ownSides = this.cornerGraphics.get(module.id);
            const localZero = distance + (isReversed ? frontLength : 0);
            for (const [index, side] of sides.entries()) {
                const start = distance + index * panelWidth;
                const blocked = this.moduleColors.has(module.id) || !!ownSides?.[side]?.graphic;
                panels.push({
                    module, side, localZero, du: isReversed ? -frontLength : frontLength,
                    start, end: start + panelWidth, blocked,
                    own: blocked ? null : whole, anchor: null
                });
            }
            distance += frontLength;
        });

        // Między różnymi wzorami granica wypada na styku paneli, nigdy w środku ścianki.
        let nearest = null;
        for (const panel of panels) {
            if (panel.own) nearest = panel;
            if (!panel.blocked) panel.anchor = nearest;
        }
        nearest = null;
        for (let i = panels.length - 1; i >= 0; i--) {
            const panel = panels[i];
            if (panel.own) nearest = panel;
            if (!panel.blocked && nearest && !panel.own) {
                const center = (panel.start + panel.end) / 2;
                if (!panel.anchor || nearest.start - center < center - panel.anchor.end) {
                    panel.anchor = nearest;
                }
            }
        }

        for (let start = 0; start < panels.length;) {
            const first = panels[start];
            const graphic = first.anchor?.own;
            let end = start + 1;
            if (graphic) {
                while (end < panels.length && panels[end].anchor?.own?.dataUrl === graphic.dataUrl) end++;
                const width = panels[end - 1].end - first.start;
                const anchor = first.anchor;
                const tuning = this.getTextureTuning(anchor.module.modelKey);
                const flip = (anchor.du < 0) !== ((anchor.module.modelKey === 'BAR_CORNER_LEFT') !== !!tuning.flipU);
                for (let i = start; i < end; i++) {
                    const panel = panels[i];
                    const offset = (panel.localZero - first.start) / width;
                    const bySide = this.frontArtwork.get(panel.module.id) || [];
                    bySide[panel.side] = {
                        graphic,
                        repeat: (flip ? -1 : 1) * panel.du / width,
                        offset: flip ? 1 - offset : offset
                    };
                    this.frontArtwork.set(panel.module.id, bySide);
                }
            }
            start = end;
        }
    }

    /**
     * Główna funkcja aplikująca teksturę panoramiczną na fronty barów, narożników
     * oraz fronty (plecy za półkami) regałów zaplecza z ciągłym, proporcjonalnym mapowaniem UV wzdłuż każdego ciągu
     */
    updateFrontPanoramas() {
        const barChains = this.detectBarChains();
        const shelfChains = this.detectShelfChains();
        this.frontArtwork.clear();
        const processedModuleIds = new Set();
        // Każdy ciąg dostaje wygląd swojej podgrupy (bary / zaplecze), układu albo całego baru
        const lookOfChain = (chain, subgroupType) => {
            const gid = chain[0] && chain[0].module ? chain[0].module.groupId : null;
            const l = this.getLookForSubgroup(gid, subgroupType);
            return { ...l, shelfSpanModules: l.backgroundSpanModules };
        };
        const TWO_PI = Math.PI * 2;
        const normRot = r => ((r % TWO_PI) + TWO_PI) % TWO_PI;
        const barAnchors = []; // proste bary: gdzie na pasie grafiki leży ich środek

        // 1. Zastosuj panoramę na fronty barów i narożników
        barChains.forEach(chain => {
            this.mapBarArtwork(chain);
            this.withLook(lookOfChain(chain, 'bars'), () => {
                let accumMeters = 0;
                chain.forEach(item => {
                    processedModuleIds.add(item.module.id);
                    if (item.module.modelKey === 'BAR_STRAIGHT') {
                        barAnchors.push({
                            groupId: item.module.groupId,
                            rot: normRot(item.module.rotationY),
                            pos: item.module.mesh.position.clone(),
                            center: accumMeters + item.frontLength / 2,
                            isReversed: item.isReversed
                        });
                    }
                    this.applyPanoramaToModule(
                        item.module,
                        this.currentBackgroundTexture,
                        accumMeters,
                        item.frontLength,
                        item.isReversed
                    );
                    accumMeters += item.frontLength;
                });
            });
        });

        // Regał leży na pasie grafiki tam, gdzie fizycznie stoi względem baru tego samego układu
        // (a nie od początku własnego ciągu), dzięki czemu bar i regały pokazują jeden obraz.
        const alignedShelfStart = (item) => {
            const m = item.module;
            const rot = normRot(m.rotationY);
            let best = null, bestAbs = Infinity, bestProj = 0;
            barAnchors.forEach(a => {
                if (a.groupId !== m.groupId || a.isReversed !== item.isReversed) return;
                const dr = Math.abs(a.rot - rot);
                if (Math.min(dr, TWO_PI - dr) > 0.05) return;
                const dx = Math.cos(rot), dz = -Math.sin(rot);
                const proj = (m.mesh.position.x - a.pos.x) * dx + (m.mesh.position.z - a.pos.z) * dz;
                if (Math.abs(proj) < bestAbs) { best = a; bestAbs = Math.abs(proj); bestProj = proj; }
            });
            if (!best) return null;
            const center = best.center + (best.isReversed ? -bestProj : bestProj);
            return center - item.frontLength / 2;
        };

        // 2. Zastosuj panoramę na fronty (plecy za półkami) regałów zaplecza
        shelfChains.forEach(chain => {
            this.withLook(lookOfChain(chain, 'back'), () => {
                let accumMeters = 0;
                chain.forEach(item => {
                    processedModuleIds.add(item.module.id);
                    if (item.isShelf) {
                        const aligned = alignedShelfStart(item);
                        this.applyPanoramaToModule(
                            item.module,
                            this.currentBackgroundTexture,
                            aligned !== null ? aligned : accumMeters,
                            item.frontLength,
                            item.isReversed
                        );
                        accumMeters += item.frontLength;
                    }
                });
            });
        });

        // 3. Zresetuj moduły, które nie są częścią frontu baru ani regału (np. lodówki)
        this.barBuilder.modules.forEach(m => {
            if (!processedModuleIds.has(m.id)) {
                this.restoreDefaultFrontMaterial(m);
            }
        });
    }

    applyPanoramaToModule(moduleData, sharedTex, accumMeters = 0, frontLengthMeters = 1.50, isReversed = false) {
        if (!moduleData || !moduleData.mesh) return;

        moduleData.mesh.traverse(child => {
            if (child.isMesh && child.material) {
                const mats = Array.isArray(child.material) ? child.material : [child.material];
                mats.forEach(mat => {
                    const isFrontMat = mat && (
                        mat.name === 'front' ||
                        (mat.name && mat.name.toLowerCase().includes('branding')) ||
                        (!Array.isArray(child.material) && (child.userData.isFrontPanel || child.userData.isCornerFront))
                    );
                    if (isFrontMat) {
                        child.receiveShadow = false;
                        child.castShadow = false;
                        mat.side = THREE.FrontSide;
                        mat.polygonOffset = true;
                        mat.polygonOffsetFactor = -2;
                        mat.polygonOffsetUnits = -4;

                        // Zapisz oryginalną fabryczną teksturę i kolor
                        if (!this.defaultFrontTextures.has(moduleData.id)) {
                            this.defaultFrontTextures.set(moduleData.id, {
                                map: mat.map || null,
                                color: mat.color ? mat.color.clone() : new THREE.Color('#141414')
                            });
                        }

                        const cornerUv = mat.userData.cornerUv;
                        const sideState = cornerUv && this.getCornerSideState(moduleData, mat.userData.cornerSide);
                        const separateSide = sideState?.source === 'own';
                        const artwork = this.frontArtwork.get(moduleData.id)?.[mat.userData.cornerSide ?? 0];
                        const customGraphic = artwork?.graphic
                            || (sideState ? sideState.graphic : this.moduleGraphics.get(moduleData.id));
                        const moduleColor = this.moduleColors.get(moduleData.id) || null;
                        const isShelfModule = (moduleData.modelKey === 'BACK_SHELF');
                        const solidColor = isShelfModule ? this.shelfSolidColor : this.frontSolidColor;

                        if (customGraphic && customGraphic.texture) {
                            // Własne grafiki modułu lub osobna grafika na boku narożnika.
                            const tuning = this.getTextureTuning(moduleData.modelKey);
                            const flip = !!tuning.flipU;
                            let texClone = mat.map;
                            if (!texClone || !texClone.isTexture || texClone.image !== customGraphic.texture.image) {
                                texClone = customGraphic.texture.clone();
                                texClone.wrapS = THREE.RepeatWrapping;
                                texClone.wrapT = THREE.ClampToEdgeWrapping;
                                texClone.anisotropy = this._getAnisotropy();
                                texClone.userData = { ...(texClone.userData || {}), isFrontClone: true };
                                this._assignFrontMap(mat, texClone);
                            }
                            const wrapS = artwork || separateSide ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
                            if (texClone.wrapS !== wrapS) {
                                texClone.wrapS = wrapS;
                                texClone.needsUpdate = true;
                            }
                            if (artwork) {
                                texClone.repeat.set(artwork.repeat, 1);
                                texClone.offset.set(artwork.offset, 0);
                            } else if (separateSide) {
                                const { w, h } = PANEL_CM.cornerArm;
                                const image = customGraphic.texture.image;
                                const aspect = image.width / image.height;
                                const cropWidth = Math.min(1, (w / h) / aspect);
                                const cropHeight = Math.min(1, aspect / (w / h));
                                const [start, end] = cornerUv;
                                const uScale = cropWidth / (end - start);
                                // Lewy model jest lustrzanym odbiciem, ale grafika ma pozostać czytelna.
                                const mirrored = (moduleData.modelKey === 'BAR_CORNER_LEFT') !== flip;
                                texClone.repeat.set(mirrored ? -uScale : uScale, cropHeight);
                                texClone.offset.set((1 - cropWidth) / 2 + (mirrored ? end : -start) * uScale, (1 - cropHeight) / 2);
                            } else {
                                texClone.repeat.set(flip ? -1 : 1, 1);
                                texClone.offset.set((Number(tuning.offsetU) || 0) % 1.0, Number(tuning.offsetV) || 0);
                            }
                            mat.color.set(0xffffff);
                            mat.roughness = 0.5;
                            mat.metalness = 0.05;
                            mat.normalMap = null;
                            mat.roughnessMap = null;
                            mat.metalnessMap = null;
                            if (mat.emissive) {
                                mat.emissive.set(0x000000);
                                mat.emissiveIntensity = 0.0;
                            }
                            mat.needsUpdate = true;
                        } else if (moduleColor) {
                            // Kolor wybrany tylko dla tego modułu
                            this._assignFrontMap(mat, null);
                            mat.color.set(moduleColor);
                            mat.roughness = 0.55;
                            mat.metalness = 0.05;
                            mat.normalMap = null;
                            mat.roughnessMap = null;
                            mat.metalnessMap = null;
                            if (mat.emissive) {
                                mat.emissive.set(0x000000);
                                mat.emissiveIntensity = 0.0;
                            }
                            mat.needsUpdate = true;
                        } else if (this.isBackgroundEnabled && sharedTex) {
                            // Pobierz parametry kalibracji (offset, skala, flip) dla tego typu modułu
                            const tuning = this.getTextureTuning(moduleData.modelKey);
                            const isShelf = (moduleData.modelKey === 'BACK_SHELF');
                            const span = isShelf ? (this.shelfSpanModules || 3) : (this.backgroundSpanModules || 5);
                            const spanMeters = span * 1.50; // np. 5 barów po 1.5m = 7.5m, 3 regały po 1.5m = 4.5m

                            // Wykorzystaj istniejący klon tekstury lub stwórz nowy jeśli trzeba
                            let texClone = mat.map;
                            if (!texClone || !texClone.isTexture || texClone.image !== sharedTex.image) {
                                texClone = sharedTex.clone();
                                texClone.wrapS = THREE.RepeatWrapping;
                                texClone.wrapT = THREE.ClampToEdgeWrapping;
                                texClone.anisotropy = this._getAnisotropy();
                                texClone.userData = { ...(texClone.userData || {}), isFrontClone: true };
                                this._assignFrontMap(mat, texClone);
                            }
                            if (texClone.wrapS !== THREE.RepeatWrapping) {
                                texClone.wrapS = THREE.RepeatWrapping;
                                texClone.needsUpdate = true;
                            }

                            const repeatFactor = (tuning.repeatU !== undefined && tuning.repeatU !== null) ? Number(tuning.repeatU) : 1.0;
                            const flip = !!tuning.flipU;
                            const offU = Number(tuning.offsetU) || 0.0;
                            const offV = Number(tuning.offsetV) || 0.0;

                            if (this.backgroundMode === 'chain') {
                                const fracWidth = (frontLengthMeters / spanMeters) * repeatFactor;
                                const shouldReverse = flip ? !isReversed : isReversed;

                                if (shouldReverse) {
                                    texClone.repeat.set(-fracWidth, 1);
                                    texClone.offset.set((((accumMeters + frontLengthMeters) / spanMeters) + offU) % 1.0, offV);
                                } else {
                                    texClone.repeat.set(fracWidth, 1);
                                    texClone.offset.set(((accumMeters / spanMeters) + offU) % 1.0, offV);
                                }
                            } else {
                                const repeatX = repeatFactor * (flip ? -1 : 1);
                                texClone.repeat.set(repeatX, 1);
                                texClone.offset.set(offU % 1.0, offV);
                            }
                            mat.color.set(0xffffff);
                            mat.roughness = 0.5;
                            mat.metalness = 0.05;
                            mat.normalMap = null;
                            mat.roughnessMap = null;
                            mat.metalnessMap = null;
                            if (mat.emissive) {
                                mat.emissive.set(0x000000);
                                mat.emissiveIntensity = 0.0;
                            }
                            mat.needsUpdate = true;
                        } else if (solidColor) {
                            // Jednolity kolor frontu / regału wybrany z palety
                            this._assignFrontMap(mat, null);
                            mat.color.set(solidColor);
                            mat.roughness = 0.55;
                            mat.metalness = 0.05;
                            mat.normalMap = null;
                            mat.roughnessMap = null;
                            mat.metalnessMap = null;
                            if (mat.emissive) {
                                mat.emissive.set(0x000000);
                                mat.emissiveIntensity = 0.0;
                            }
                            mat.needsUpdate = true;
                        } else {
                            // Przywróć fabryczną teksturę i kolor
                            const def = this.defaultFrontTextures.get(moduleData.id);
                            this._assignFrontMap(mat, def ? (def.map || null) : null);
                            if (def && def.color) {
                                mat.color.copy(def.color);
                            } else {
                                mat.color.set('#141414');
                            }
                            mat.roughness = 0.5;
                            mat.metalness = 0.05;
                            mat.normalMap = null;
                            mat.roughnessMap = null;
                            mat.metalnessMap = null;
                            if (mat.emissive) {
                                mat.emissive.set(0x000000);
                                mat.emissiveIntensity = 0.0;
                            }
                            mat.needsUpdate = true;
                        }
                    }
                });
            }
        });
    }

    restoreDefaultFrontMaterial(moduleData) {
        if (!moduleData || !moduleData.mesh) return;
        moduleData.mesh.traverse(child => {
            if (child.isMesh && child.material) {
                const mats = Array.isArray(child.material) ? child.material : [child.material];
                mats.forEach(mat => {
                    const isFrontMat = mat && (
                        mat.name === 'front' ||
                        (mat.name && mat.name.toLowerCase().includes('branding')) ||
                        (!Array.isArray(child.material) && (child.userData.isFrontPanel || child.userData.isCornerFront))
                    );
                    if (isFrontMat) {
                        child.receiveShadow = false;
                        child.castShadow = false;
                        mat.side = THREE.FrontSide;
                        mat.polygonOffset = true;
                        mat.polygonOffsetFactor = -2;
                        mat.polygonOffsetUnits = -4;
                        const def = this.defaultFrontTextures.get(moduleData.id);
                        this._assignFrontMap(mat, def ? (def.map || null) : null);
                        if (def && def.color) {
                            mat.color.copy(def.color);
                        } else {
                            mat.color.set('#141414');
                        }
                        mat.roughness = 0.5;
                        mat.metalness = 0.05;
                        mat.normalMap = null;
                        mat.roughnessMap = null;
                        mat.metalnessMap = null;
                        if (mat.emissive) {
                            mat.emissive.set(0x000000);
                            mat.emissiveIntensity = 0.0;
                        }
                        mat.needsUpdate = true;
                    }
                });
            }
        });
    }

    // ==========================================
    // METODY KALIBRACJI TEKSTURY (OFFSET / SKALA)
    // ==========================================

    getDefaultTextureTuning() {
        return {
            BAR_CORNER_LEFT:  { offsetU: 0.0, repeatU: 1.0, flipU: false, offsetV: 0.0 },
            BAR_CORNER_RIGHT: { offsetU: 0.0, repeatU: 1.0, flipU: false, offsetV: 0.0 },
            BAR_STRAIGHT:     { offsetU: 0.0, repeatU: 1.0, flipU: false, offsetV: 0.0 },
            BACK_SHELF:       { offsetU: 0.0, repeatU: 1.0, flipU: false, offsetV: 0.0 }
        };
    }

    loadTextureTuning() {
        this.textureTuning = this.getDefaultTextureTuning();
        try {
            localStorage.removeItem('artbar_texture_tuning');
        } catch (e) {}
    }

    saveTextureTuning() {
        try {
            localStorage.setItem('artbar_texture_tuning', JSON.stringify(this.textureTuning));
        } catch (e) {
            console.warn('Nie udało się zapisać dostrajania tekstur:', e);
        }
    }

    getTextureTuning(modelKey) {
        const key = (modelKey === 'BAR_CORNER') ? 'BAR_CORNER_RIGHT' : modelKey;
        const def = { offsetU: 0.0, repeatU: 1.0, flipU: false, offsetV: 0.0 };
        return { ...def, ...(this.textureTuning[key] || {}) };
    }

    setTextureTuning(modelKey, params) {
        const key = (modelKey === 'BAR_CORNER') ? 'BAR_CORNER_RIGHT' : modelKey;
        if (!this.textureTuning[key]) {
            this.textureTuning[key] = { offsetU: 0.0, repeatU: 1.0, flipU: false, offsetV: 0.0 };
        }
        Object.assign(this.textureTuning[key], params);
        this.saveTextureTuning();
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    resetTextureTuning(modelKey = null) {
        const defs = this.getDefaultTextureTuning();
        if (modelKey) {
            const key = (modelKey === 'BAR_CORNER') ? 'BAR_CORNER_RIGHT' : modelKey;
            this.textureTuning[key] = { ...defs[key] };
        } else {
            this.textureTuning = {
                BAR_CORNER_LEFT:  { ...defs.BAR_CORNER_LEFT },
                BAR_CORNER_RIGHT: { ...defs.BAR_CORNER_RIGHT },
                BAR_STRAIGHT:     { ...defs.BAR_STRAIGHT },
                BACK_SHELF:       { ...defs.BACK_SHELF }
            };
        }
        this.saveTextureTuning();
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    notifyBackgroundChanged() {
        if (this.activeLayoutId != null) this.scopeDirty = true;
        if (typeof this.onBackgroundChanged === 'function') {
            this.onBackgroundChanged({
                enabled: this.isBackgroundEnabled,
                url: this.currentBackgroundUrl,
                presetId: this.activePresetId,
                mode: this.backgroundMode,
                spanModules: this.backgroundSpanModules,
                shelfSpanModules: this.shelfSpanModules,
                textureTuning: this.textureTuning
            });
        }
    }

    // ==========================================
    // OBSŁUGA LOGO / BRANDING NAKŁADKOWY
    // ==========================================

    loadGraphicFromFile(file, onLoaded) {
        if (!file || !file.type.startsWith('image/')) {
            console.warn('Wybrany plik nie jest obrazem.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.loadGraphicFromDataUrl(e.target.result, onLoaded);
        };
        reader.readAsDataURL(file);
    }

    loadGraphicFromDataUrl(dataUrl, onLoaded) {
        if (!dataUrl) return;
        this.currentDataUrl = dataUrl;

        this.textureLoader.load(dataUrl, (texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.wrapS = THREE.ClampToEdgeWrapping;
            texture.wrapT = THREE.ClampToEdgeWrapping;
            texture.flipY = true;
            this.currentTexture = texture;
            if (this.registry) {
                this.registry.activeLogoTexture = texture;
            }

            // Oblicz naturalne proporcje wczytanego obrazu i dopasuj
            const img = texture.image;
            const imgW = img?.naturalWidth || img?.width || 1200;
            const imgH = img?.naturalHeight || img?.height || 450;
            if (imgW && imgH) {
                this.naturalAspect = imgW / imgH;
                this.autoFitAspect();
            }

            this.applyToAllFronts();
            this.notifyDimensionsChanged();
            if (onLoaded) onLoaded(dataUrl);
        });
    }

    autoFitAspect() {
        const maxW = 1.20;
        const maxH = 0.50;
        if (this.naturalAspect >= (maxW / maxH)) {
            this.baseWidth = maxW;
            this.baseHeight = maxW / this.naturalAspect;
        } else {
            this.baseHeight = maxH;
            this.baseWidth = maxH * this.naturalAspect;
        }
        this.baseWidth = Math.round(this.baseWidth * 1000) / 1000;
        this.baseHeight = Math.round(this.baseHeight * 1000) / 1000;
        this.scaleMultiplier = 1.0;
        this.updateLogoPlanes();
    }

    getEffectiveWidth() {
        return Math.round(this.baseWidth * this.scaleMultiplier * 1000) / 1000;
    }

    getEffectiveHeight() {
        return Math.round(this.baseHeight * this.scaleMultiplier * 1000) / 1000;
    }

    setScale(scalePercent) {
        this.scaleMultiplier = Math.max(0.1, scalePercent / 100);
        this.updateLogoPlanes();
        this.notifyDimensionsChanged();
    }

    setWidth(width) {
        const w = Math.max(0.15, Math.min(1.45, width));
        if (this.lockAspect && this.naturalAspect) {
            const h = Math.max(0.08, Math.min(0.75, w / this.naturalAspect));
            this.baseWidth = w / this.scaleMultiplier;
            this.baseHeight = h / this.scaleMultiplier;
        } else {
            this.baseWidth = w / this.scaleMultiplier;
        }
        this.updateLogoPlanes();
        this.notifyDimensionsChanged();
    }

    setHeight(height) {
        const h = Math.max(0.08, Math.min(0.75, height));
        if (this.lockAspect && this.naturalAspect) {
            const w = Math.max(0.15, Math.min(1.45, h * this.naturalAspect));
            this.baseWidth = w / this.scaleMultiplier;
            this.baseHeight = h / this.scaleMultiplier;
        } else {
            this.baseHeight = h / this.scaleMultiplier;
        }
        this.updateLogoPlanes();
        this.notifyDimensionsChanged();
    }

    setOffsetY(offsetY) {
        this.offsetY = Math.max(0.20, Math.min(0.85, offsetY));
        this.updateLogoPlanes();
        this.notifyDimensionsChanged();
    }

    setLockAspect(locked) {
        this.lockAspect = !!locked;
        if (this.lockAspect) {
            const effW = this.getEffectiveWidth();
            const effH = this.getEffectiveHeight();
            if (effH > 0) {
                this.naturalAspect = effW / effH;
            }
        }
    }

    resetAspect() {
        if (this.currentTexture?.image) {
            const img = this.currentTexture.image;
            const imgW = img.naturalWidth || img.width || 1200;
            const imgH = img.naturalHeight || img.height || 450;
            this.naturalAspect = imgW / imgH;
        } else {
            this.naturalAspect = 1.20 / 0.45;
        }
        this.autoFitAspect();
        this.notifyDimensionsChanged();
    }

    updateLogoPlanes() {
        const effectiveW = this.getEffectiveWidth();
        const effectiveH = this.getEffectiveHeight();

        if (this.registry?.calibration?.logoBarStraight) {
            this.registry.calibration.logoBarStraight.width = effectiveW;
            this.registry.calibration.logoBarStraight.height = effectiveH;
            this.registry.calibration.logoBarStraight.offsetY = this.offsetY;
            this.registry.saveCalibration();
        }

        this.barBuilder.modules.forEach(moduleData => {
            moduleData.mesh.traverse(child => {
                if (child.isMesh && child.userData.isLogoPlane) {
                    child.position.y = this.offsetY;
                    if (child.geometry) {
                        child.geometry.dispose();
                        child.geometry = new THREE.PlaneGeometry(effectiveW, effectiveH);
                    }
                }
            });
        });
    }

    notifyDimensionsChanged() {
        if (typeof this.onDimensionsChanged === 'function') {
            this.onDimensionsChanged({
                scale: Math.round(this.scaleMultiplier * 100),
                width: this.getEffectiveWidth(),
                height: this.getEffectiveHeight(),
                offsetY: Math.round(this.offsetY * 100) / 100,
                lockAspect: this.lockAspect
            });
        }
    }

    applyToAllFronts() {
        const tex = this.currentTexture || (this.registry?.placeholderLogoTexture);
        if (!tex) return;

        this.barBuilder.modules.forEach(moduleData => {
            this.applyToModule(moduleData, tex);
        });
    }

    setEnabled(enabled) {
        this.isEnabled = !!enabled;
        if (this.registry) {
            this.registry.isLogoEnabled = this.isEnabled;
        }
        this.barBuilder.modules.forEach(moduleData => {
            moduleData.mesh.traverse(child => {
                if (child.isMesh && child.userData.isLogoPlane) {
                    child.visible = this.isEnabled;
                }
            });
        });
    }

    applyToModule(moduleData, texture) {
        const tex = texture || this.currentTexture || (this.registry?.placeholderLogoTexture);
        if (!tex) return;

        const effectiveW = this.getEffectiveWidth();
        const effectiveH = this.getEffectiveHeight();

        moduleData.mesh.traverse(child => {
            if (child.isMesh && child.userData.isLogoPlane) {
                child.material.map = tex;
                child.material.needsUpdate = true;
                child.visible = this.isEnabled;
                child.position.y = this.offsetY;
                if (child.geometry) {
                    child.geometry.dispose();
                    child.geometry = new THREE.PlaneGeometry(effectiveW, effectiveH);
                }
            }
        });
    }

    lookToSettings(look) {
        return {
            background: {
                enabled: look.isBackgroundEnabled,
                url: look.currentBackgroundUrl,
                presetId: look.activePresetId,
                mode: look.backgroundMode,
                spanModules: look.backgroundSpanModules,
                shelfSpanModules: look.shelfSpanModules,
            },
            solidColors: { front: look.frontSolidColor, shelf: look.shelfSolidColor }
        };
    }

    getSettings() {
        const g = this.lookToSettings(this.getGlobalLook());
        const layouts = new Map(this.layoutLooks);
        if (this.activeLayoutId != null && this.scopeDirty) layouts.set(this.activeLayoutId, this.captureLook());
        return {
            background: g.background,
            textureTuning: this.textureTuning,
            solidColors: g.solidColors,
            layoutLooks: [...layouts.entries()].map(([groupId, look]) => ({ groupId, ...this.lookToSettings(look) })),
            subgroupLooks: [...this.subgroupLooks.entries()].map(([key, look]) => ({ key, ...this.lookToSettings(look) })),
            // Grafiki pojedynczych modułów zapisane według kolejności modułów w projekcie
            moduleGraphics: this.barBuilder.modules
                .map((m, index) => {
                    const g = this.moduleGraphics.get(m.id);
                    return g ? { moduleIndex: index, dataUrl: g.dataUrl, name: g.name || '' } : null;
                })
                .filter(Boolean),
            cornerGraphics: this.barBuilder.modules.flatMap((m, moduleIndex) =>
                (this.cornerGraphics.get(m.id) || []).flatMap((slot, side) => slot?.graphic
                    ? [{ moduleIndex, side, dataUrl: slot.graphic.dataUrl, name: slot.graphic.name || '' }]
                    : [])
            ),
            moduleColors: this.barBuilder.modules
                .map((m, index) => {
                    const c = this.moduleColors.get(m.id);
                    return c ? { moduleIndex: index, color: c } : null;
                })
                .filter(Boolean),
            logo: {
                baseWidth: this.baseWidth,
                baseHeight: this.baseHeight,
                scaleMultiplier: this.scaleMultiplier,
                offsetY: this.offsetY,
                lockAspect: this.lockAspect,
                naturalAspect: this.naturalAspect,
                enabled: this.isEnabled
            }
        };
    }

    applySettings(settings) {
        if (!settings) return;
        this.exitLayoutScope(false);
        this.layoutLooks.clear();
        this.subgroupLooks.clear();

        // Dostrojenie tekstur frontu (offsety/skale narożników)
        if (settings.textureTuning) {
            this.textureTuning = {
                ...this.getDefaultTextureTuning(),
                ...settings.textureTuning
            };
            this.saveTextureTuning();
        }

        // Tło panoramiczne
        if (settings.background) {
            const bg = settings.background;
            this.backgroundMode = bg.mode || 'chain';
            this.activePresetId = bg.presetId || null;
            if (bg.spanModules !== undefined) this.backgroundSpanModules = bg.spanModules;
            if (bg.shelfSpanModules !== undefined) this.shelfSpanModules = bg.shelfSpanModules;
            if (bg.url) {
                if (String(bg.url).startsWith('data:')) this.rememberUploadedGraphic(bg.url, 'Własna grafika');
                this.currentBackgroundUrl = bg.url;
                this.loadBackgroundTexture(bg.url, (tex) => {
                    this.isBackgroundEnabled = !!bg.enabled;
                    this.updateFrontPanoramas();
                    this.notifyBackgroundChanged();
                });
            } else {
                this.resetBackgroundGraphic();
            }
        }

        // Kolory jednolite
        if (settings.solidColors) {
            this.frontSolidColor = settings.solidColors.front || null;
            this.shelfSolidColor = settings.solidColors.shelf || null;
        }

        // Grafiki pojedynczych modułów
        this.moduleGraphics.forEach(entry => entry.texture?.dispose());
        this.moduleGraphics.clear();
        this.cornerGraphics.forEach((_, id) => this.clearCornerGraphics(id));
        if (Array.isArray(settings.moduleGraphics)) {
            settings.moduleGraphics.forEach(g => {
                const mod = this.barBuilder.modules[g.moduleIndex];
                if (mod && g.dataUrl) this.setModuleGraphicFromDataUrl(mod, g.dataUrl, g.name || '', null, true);
            });
        }
        if (Array.isArray(settings.cornerGraphics)) {
            settings.cornerGraphics.forEach(g => {
                this.setCornerSideGraphic(this.barBuilder.modules[g.moduleIndex], g.side, g);
            });
        }
        this.moduleColors.clear();
        if (Array.isArray(settings.moduleColors)) {
            settings.moduleColors.forEach(c => {
                const mod = this.barBuilder.modules[c.moduleIndex];
                if (mod && c.color) this.moduleColors.set(mod.id, c.color);
            });
        }
        // Własny wygląd poszczególnych układów
        if (Array.isArray(settings.layoutLooks)) {
            settings.layoutLooks.forEach(l => {
                if (l.groupId == null) return;
                const bg = l.background || {};
                const look = {
                    isBackgroundEnabled: !!bg.enabled,
                    currentBackgroundUrl: bg.url || null,
                    currentBackgroundTexture: null,
                    activePresetId: bg.presetId || null,
                    backgroundMode: bg.mode || 'chain',
                    backgroundSpanModules: bg.spanModules !== undefined ? bg.spanModules : 5,
                    shelfSpanModules: bg.shelfSpanModules !== undefined ? bg.shelfSpanModules : 3,
                    frontSolidColor: (l.solidColors && l.solidColors.front) || null,
                    shelfSolidColor: (l.solidColors && l.solidColors.shelf) || null,
                };
                this.layoutLooks.set(l.groupId, look);
                if (bg.url) {
                    this.textureLoader.load(bg.url, (texture) => {
                        texture.colorSpace = THREE.SRGBColorSpace;
                        texture.wrapS = THREE.RepeatWrapping;
                        texture.wrapT = THREE.ClampToEdgeWrapping;
                        texture.flipY = true;
                        texture.anisotropy = this._getAnisotropy();
                        look.currentBackgroundTexture = texture;
                        this.updateFrontPanoramas();
                        this.notifyBackgroundChanged();
                    });
                }
            });
        }
        if (Array.isArray(settings.subgroupLooks)) {
            settings.subgroupLooks.forEach(l => {
                if (!l.key) return;
                const bg = l.background || {};
                const look = {
                    isBackgroundEnabled: !!bg.enabled,
                    currentBackgroundUrl: bg.url || null,
                    currentBackgroundTexture: null,
                    activePresetId: bg.presetId || null,
                    backgroundMode: bg.mode || 'chain',
                    backgroundSpanModules: bg.spanModules !== undefined ? bg.spanModules : 5,
                    shelfSpanModules: bg.shelfSpanModules !== undefined ? bg.shelfSpanModules : 3,
                    frontSolidColor: (l.solidColors && l.solidColors.front) || null,
                    shelfSolidColor: (l.solidColors && l.solidColors.shelf) || null,
                };
                this.subgroupLooks.set(l.key, look);
                if (bg.url) {
                    this.loadBackgroundTexture(bg.url, (texture) => {
                        look.currentBackgroundTexture = texture;
                        this.updateFrontPanoramas();
                        this.notifyBackgroundChanged();
                    });
                }
            });
        }
        this.updateFrontPanoramas();

        // Logo
        const logo = settings.logo || settings; // kompatybilność ze starszą strukturą
        if (logo.baseWidth !== undefined) this.baseWidth = logo.baseWidth;
        if (logo.baseHeight !== undefined) this.baseHeight = logo.baseHeight;
        if (logo.scaleMultiplier !== undefined) this.scaleMultiplier = logo.scaleMultiplier;
        if (logo.offsetY !== undefined) this.offsetY = logo.offsetY;
        if (logo.lockAspect !== undefined) this.lockAspect = logo.lockAspect;
        if (logo.naturalAspect !== undefined) this.naturalAspect = logo.naturalAspect;
        if (logo.enabled !== undefined) this.setEnabled(logo.enabled);

        this.updateLogoPlanes();
        this.notifyDimensionsChanged();
    }

    resetBranding() {
        this.currentTexture = null;
        this.currentDataUrl = null;
        if (this.registry) {
            this.registry.activeLogoTexture = null;
        }

        const defaultTex = this.registry?.placeholderLogoTexture || null;
        this.baseWidth = 1.20;
        this.baseHeight = 0.45;
        this.naturalAspect = 1.20 / 0.45;
        this.scaleMultiplier = 1.0;
        this.offsetY = 0.55;
        this.updateLogoPlanes();
        this.notifyDimensionsChanged();

        this.barBuilder.modules.forEach(moduleData => {
            moduleData.mesh.traverse(child => {
                if (child.isMesh && child.userData.isLogoPlane) {
                    child.material.map = defaultTex;
                    child.material.needsUpdate = true;
                    child.visible = this.isEnabled;
                }
            });
        });
    }
}
