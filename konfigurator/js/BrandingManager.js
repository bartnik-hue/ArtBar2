import * as THREE from 'three';
import { PANEL_CM } from './PrintSpec.js?v=184';

// ── Wgrywane obrazy: zmniejszanie przed użyciem jako tekstura ──────────
// Zdjęcie 8000 px dawało teksturę ponad limit GPU telefonów (czarny front) i wielomegabajtowy plik projektu.
function getMaxUploadPx() {
    const gpuMax = window.app?.renderer?.capabilities?.maxTextureSize || 4096;
    const isMobile = window.innerWidth <= 900 || !!window.matchMedia?.('(pointer: coarse)')?.matches;
    return Math.min(gpuMax, isMobile ? 2048 : 4096);
}

function shrinkImageDataUrl(dataUrl, type = '') {
    return new Promise((resolve) => {
        if (type === 'image/svg+xml' || type === 'image/gif') return resolve(dataUrl);
        const img = new Image();
        img.onload = () => {
            const w = img.naturalWidth, h = img.naturalHeight;
            const max = getMaxUploadPx();
            if (!w || !h || Math.max(w, h) <= max) return resolve(dataUrl);
            const scale = max / Math.max(w, h);
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(w * scale);
            canvas.height = Math.round(h * scale);
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const keepAlpha = type === 'image/png' || type === 'image/webp';
            try {
                resolve(keepAlpha ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.9));
            } catch (_) {
                resolve(dataUrl);
            }
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
    });
}

/** Zamiennik FileReader dla obrazów: ten sam interfejs (onload/onerror/result), wynik zmniejszony. */
class ImageFileReader {
    constructor() {
        this.onload = null;
        this.onerror = null;
        this.result = null;
    }

    readAsDataURL(file) {
        const reader = new FileReader();
        reader.onerror = (e) => this.onerror?.(e);
        reader.onload = () => {
            shrinkImageDataUrl(reader.result, file?.type).then((url) => {
                this.result = url;
                this.onload?.({ target: this });
            });
        };
        reader.readAsDataURL(file);
    }
}

// Ta sama geometria daje ten sam przebieg panoramy i planu cięcia po wczytaniu projektu.
/** A, B, … Z, AA, AB … */
function sideLetter(n) {
    let out = '';
    for (let k = n; k > 0; k = Math.floor((k - 1) / 26)) out = String.fromCharCode(65 + (k - 1) % 26) + out;
    return out;
}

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
        this.backgroundFitToRun = false;
        this.backgroundMode = 'chain'; // 'chain' (ciągły pas o stałej długości) | 'repeat' (każdy moduł ma całą)
        this.backgroundSpanModules = 5; // Domyślna długość grafiki: 5 barów (7.5m)
        this.shelfSpanModules = 3;      // Domyślna długość grafiki na regałach: 3 regały (4.5m)
        this.defaultFrontTextures = new WeakMap(); // materiał panelu → wygląd fabryczny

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
        this.graphicRevisions = new Map();
        this.nextGraphicRevision = 0;
        this.activeLayoutId = null;   // układ, który jest teraz edytowany (jego wygląd jest w polach „na żywo”)
        this.globalLookSaved = null;  // ustawienia całego baru odłożone na czas edycji układu
        this.scopeDirty = false;

        // Boki: proste odcinki frontu baru między narożnikami oraz ciągi regałów między lodówkami.
        // Każdy bok może mieć własną grafikę, długość wzoru i wyrównanie; sąsiednie boki baru można połączyć.
        this.sideLooks = new Map(); // id -> { id, kind, members: ['idModułu:ścianka'], graphic, fit, widthCm, align, joinPrev, fitTouched }
        this.nextSideId = 1;
        this.currentSides = [];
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
            backgroundFitToRun: this.backgroundFitToRun,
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

    graphicScopeKey(scope) {
        if (scope.mode === 'side' && scope.sideId) return `side:${scope.sideId}`;
        if (scope.mode === 'single' && scope.moduleData) return `module:${scope.moduleData.id}`;
        if (scope.groupId == null) return 'all';
        if (scope.mode === 'subgroup') return `subgroup:${scope.groupId}:${scope.subgroup}`;
        return `group:${scope.groupId}`;
    }

    beginGraphicChange(scope, side = null) {
        const scopeKey = this.graphicScopeKey(scope);
        const key = side == null ? scopeKey : `${scopeKey}:side:${side}`;
        const revision = ++this.nextGraphicRevision;
        this.graphicRevisions.set(key, revision);
        return { key, revision };
    }

    isGraphicChangeCurrent(change, scope) {
        if (this.graphicRevisions.get(change.key) !== change.revision) return false;
        const gid = scope.groupId;
        if ((this.graphicRevisions.get('all') || 0) > change.revision) return false;
        if (gid == null) return true;
        if ((this.graphicRevisions.get(`group:${gid}`) || 0) > change.revision) return false;
        const subgroup = scope.subgroup || (scope.moduleData && this.barBuilder.getSubgroupTypeFor(scope.moduleData));
        if ((this.graphicRevisions.get(`subgroup:${gid}:${subgroup}`) || 0) > change.revision) return false;
        if (scope.mode === 'single' && (this.graphicRevisions.get(this.graphicScopeKey(scope)) || 0) > change.revision) return false;
        return true;
    }

    _clearOverridesForTargets(targets, revision = Infinity) {
        targets.forEach(m => {
            const key = `module:${m.id}`;
            if ((this.graphicRevisions.get(key) || 0) <= revision) {
                this.moduleGraphics.get(m.id)?.texture?.dispose();
                this.moduleGraphics.delete(m.id);
                this.moduleColors.delete(m.id);
            }
            for (const side of [0, 1]) {
                if ((this.graphicRevisions.get(`${key}:side:${side}`) || 0) <= revision) {
                    this.clearCornerGraphics(m.id, side);
                }
            }
        });
    }

    clearDescendantLooks(scope, revision) {
        const { mode, groupId, subgroup } = scope;
        const newer = key => (this.graphicRevisions.get(key) || 0) > revision;
        const targets = this.barBuilder.getTrackedModules().filter(mod =>
            mode === 'all' || (mod.groupId === groupId &&
                (mode !== 'subgroup' || this.barBuilder.getSubgroupTypeFor(mod) === subgroup)));
        this._clearOverridesForTargets(targets, revision);
        this.clearSideLooksFor(mode === 'all' ? null : targets, revision);
        if (mode === 'all') {
            for (const id of this.layoutLooks.keys()) {
                if (!newer(`group:${id}`)) this.layoutLooks.delete(id);
            }
        }
        if (mode === 'all' || mode === 'group') {
            for (const key of this.subgroupLooks.keys()) {
                if ((mode === 'all' || key.startsWith(`${groupId}:`)) && !newer(`subgroup:${key}`)) {
                    this.subgroupLooks.delete(key);
                }
            }
        }
    }

    singleGraphicScope(moduleData) {
        return { mode: 'single', groupId: moduleData.groupId, moduleData };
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
        if (scope?.mode === 'side') return this.getSideScopeState(scope);
        const mode = scope?.mode || 'all';
        const gid = scope?.groupId;
        const subgroup = scope?.subgroup;
        const mod = scope?.moduleData;
        if (mode === 'multi') {
            const states = this.selectedGraphicTargets(scope).map(target => this.getScopeState(this.singleGraphicScope(target)));
            const first = states[0];
            return {
                ...first,
                hasOverride: states.some(state => state.hasOverride),
                mixed: states.some(state => state.url !== first.url || state.solidColor !== first.solidColor ||
                    state.isBackgroundEnabled !== first.isBackgroundEnabled)
            };
        }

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
                presetId: g || c ? null : (inherited.isBackgroundEnabled ? inherited.activePresetId : null),
                solidColor: c || (!g && !inherited.isBackgroundEnabled
                    ? (mod.modelKey === 'BACK_SHELF' ? inherited.shelfSolidColor : inherited.frontSolidColor) : null),
                isBackgroundEnabled: !!g || (!c && !!inherited.isBackgroundEnabled),
                backgroundMode: inherited.backgroundMode || 'chain',
                spanModules: inherited.backgroundSpanModules || 5,
                url: g ? g.dataUrl : (inherited.isBackgroundEnabled ? inherited.currentBackgroundUrl : null),
                name: g ? g.name : null
            };
        }

        const moduleOverrides = scope.targets?.some(target =>
            this.moduleGraphics.has(target.id) || this.moduleColors.has(target.id) ||
            this.cornerGraphics.get(target.id)?.some(slot => slot?.graphic));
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
            hasOverride: !!(hasOverride || moduleOverrides),
            presetId: look.isBackgroundEnabled ? look.activePresetId : null,
            solidColor: look.frontSolidColor || null,
            isBackgroundEnabled: !!look.isBackgroundEnabled,
            backgroundMode: look.backgroundMode || 'chain',
            fitToRun: !!look.backgroundFitToRun,
            spanModules: look.backgroundSpanModules || 5,
            url: look.isBackgroundEnabled ? look.currentBackgroundUrl : null
        };
    }

    hasScopeSubgroupDiff(groupId) {
        if (groupId == null) return false;
        return this.subgroupLooks.has(`${groupId}:bars`) || this.subgroupLooks.has(`${groupId}:back`);
    }

    selectedGraphicTargets(scope) {
        return scope.targets.filter(mod => this.canHoldModuleGraphic(mod));
    }

    applyToSelectedGraphics(scope, apply, onLoaded, onError) {
        let notified = false;
        let failed = false;
        for (const mod of this.selectedGraphicTargets(scope)) {
            apply(mod, url => {
                if (notified) return;
                notified = true;
                onLoaded?.(url);
            }, () => {
                if (failed) return;
                failed = true;
                onError?.();
            });
        }
    }

    applyCatalogPresetToScope(presetId, scope = {}, onLoaded = null) {
        const preset = PANORAMA_PRESETS.find(p => p.id === presetId);
        if (!preset) return;
        if (scope.mode === 'side') {
            this.setSideImage(scope.sideId, { url: preset.file, name: preset.name, presetId }, onLoaded);
            return;
        }
        if (scope.mode === 'multi') {
            this.applyToSelectedGraphics(scope, (mod, done) => this.setModuleGraphicFromPreset(mod, presetId, done, true), onLoaded);
            return;
        }
        if (scope.mode === 'single' && scope.moduleData) {
            this.setModuleGraphicFromPreset(scope.moduleData, presetId, onLoaded);
            return;
        }
        this.applyScopePanorama(preset.file, presetId, scope, onLoaded);
    }

    applyScopePanorama(url, presetId, scope, onLoaded, change = this.beginGraphicChange(scope), onError) {
        this.loadBackgroundTexture(url, texture => {
            const resolved = this.resolveGraphicScope(scope);
            if (!resolved || !this.isGraphicChangeCurrent(change, resolved)) {
                if (url.startsWith('data:')) texture.dispose();
                return;
            }
            const target = resolved.groupId == null ? this : this._getOrCreateScopeLook(resolved);
            if (!target) return;
            this.clearDescendantLooks(resolved.groupId == null ? { mode: 'all' } : resolved, change.revision);
            target.activePresetId = presetId;
            target.currentBackgroundUrl = url;
            target.currentBackgroundTexture = texture;
            target.backgroundFitToRun = !target.isBackgroundEnabled || target.backgroundFitToRun !== false;
            target.isBackgroundEnabled = true;
            target.frontSolidColor = null;
            target.shelfSolidColor = null;
            this.updateFrontPanoramas();
            this.notifyBackgroundChanged();
            onLoaded?.(url);
        }, onError);
    }

    /** Zapamiętuje wgraną grafikę, żeby można było do niej wrócić jednym kliknięciem. */
    rememberUploadedGraphic(dataUrl, name = '') {
        if (!dataUrl) return;
        this.uploadedGraphics = this.uploadedGraphics.filter(u => u.dataUrl !== dataUrl);
        this.uploadedGraphics.unshift({ dataUrl, name: name || 'Własna grafika' });
        if (this.uploadedGraphics.length > 6) this.uploadedGraphics.length = 6;
    }

    applyUploadedFileToScope(file, scope = {}, onLoaded = null, onError = null) {
        if (!file || !file.type.startsWith('image/')) {
            onError?.();
            return;
        }
        if (scope.mode === 'side') {
            const reader = new ImageFileReader();
            reader.onload = (e) => this.setSideImage(scope.sideId, { url: e.target.result, name: file.name }, url => {
                this.rememberUploadedGraphic(url, file.name);
                onLoaded?.(url);
            }, onError);
            reader.onerror = onError;
            reader.readAsDataURL(file);
            return;
        }
        const change = scope.mode === 'multi' ? null : this.beginGraphicChange(scope);
        const selected = scope.mode === 'multi' ? this.selectedGraphicTargets(scope).map(mod =>
            [mod, this.beginGraphicChange(this.singleGraphicScope(mod))]) : null;
        const reader = new ImageFileReader();
        reader.onload = (e) => {
            const dataUrl = e.target.result;
            const loaded = () => {
                this.rememberUploadedGraphic(dataUrl, file.name);
                onLoaded?.(dataUrl);
            };
            if (selected) {
                const revisions = new Map(selected);
                this.applyToSelectedGraphics(scope, (mod, done, fail) =>
                    this.setModuleGraphicFromDataUrl(mod, dataUrl, file.name, done, false, revisions.get(mod), fail, true),
                loaded, onError);
            } else {
                this.applyUploadedDataUrlToScope(dataUrl, file.name, scope, loaded, change, onError);
            }
        };
        reader.onerror = onError;
        reader.readAsDataURL(file);
    }

    /** Nakłada wgraną (lub zapamiętaną) grafikę na wskazany zakres: moduł, podgrupę, układ albo cały bar. */
    applyUploadedDataUrlToScope(dataUrl, name = '', scope = {}, onLoaded = null, change = null, onError = null) {
        if (!dataUrl) return;
        if (scope.mode === 'side') {
            this.setSideImage(scope.sideId, { url: dataUrl, name }, onLoaded, onError);
            return;
        }
        if (scope.mode === 'multi') {
            this.applyToSelectedGraphics(scope, (mod, done, fail) =>
                this.setModuleGraphicFromDataUrl(mod, dataUrl, name, done, false, null, fail, true), onLoaded, onError);
            return;
        }
        change ??= this.beginGraphicChange(scope);
        if (scope.mode === 'single' && scope.moduleData) {
            this.setModuleGraphicFromDataUrl(scope.moduleData, dataUrl, name, onLoaded, false, change, onError);
            return;
        }
        this.applyScopePanorama(dataUrl, null, scope, onLoaded, change, onError);
    }

    applySolidColorToScope(hex, scope = {}) {
        const color = hex || '#141414';
        if (scope.mode === 'side') {
            this.setSideColor(scope.sideId, color);
            return;
        }
        if (scope.mode === 'multi') {
            this.selectedGraphicTargets(scope).forEach(mod => this.setModuleColor(mod, color));
            return;
        }
        if (scope.mode === 'single' && scope.moduleData) {
            this.setModuleColor(scope.moduleData, color);
            return;
        }
        const { revision } = this.beginGraphicChange(scope);
        const target = scope.groupId == null ? this : this._getOrCreateScopeLook(scope);
        if (!target) return;
        this.clearDescendantLooks(scope.groupId == null ? { mode: 'all' } : scope, revision);
        target.isBackgroundEnabled = false;
        target.currentBackgroundUrl = null;
        target.currentBackgroundTexture = null;
        target.activePresetId = null;
        target.frontSolidColor = color;
        target.shelfSolidColor = color;
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    setPanoramaModeForScope(bgMode, scope = {}) {
        this.setPanoramaProperties(scope, { backgroundMode: bgMode === 'repeat' ? 'repeat' : 'chain' });
    }

    setPanoramaSpanForScope(spanCount, scope = {}) {
        const span = Math.max(1, Math.min(20, parseInt(spanCount, 10) || 5));
        this.setPanoramaProperties(scope, { backgroundFitToRun: false, backgroundSpanModules: span, shelfSpanModules: span });
    }

    setPanoramaProperties(scope, properties) {
        const { mode, groupId } = scope;
        const target = groupId == null ? this : this._getOrCreateScopeLook(scope);
        if (!target) return;
        Object.assign(target, properties);
        if (groupId == null) {
            for (const look of this.layoutLooks.values()) Object.assign(look, properties);
        }
        if (groupId == null || mode === 'group') {
            for (const [key, look] of this.subgroupLooks) {
                if (groupId == null || key.startsWith(`${groupId}:`)) Object.assign(look, properties);
            }
        }
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    resetScopeLook(scope = {}) {
        if (scope.mode === 'side') {
            this.resetSide(scope.sideId);
            return;
        }
        if (scope.mode === 'multi') {
            this.selectedGraphicTargets(scope).forEach(mod => this.clearModuleGraphic(mod));
            return;
        }
        const mode = scope?.mode || 'all';
        const gid = scope?.groupId;
        if (mode === 'single' && scope.moduleData) {
            this.clearModuleGraphic(scope.moduleData);
            return;
        }
        this.beginGraphicChange(scope);
        if (mode === 'subgroup' && gid != null && scope.subgroup) {
            this._clearOverridesForTargets(scope.targets || []);
            this.clearSideLooksFor(scope.targets || []);
            this.subgroupLooks.delete(`${gid}:${scope.subgroup}`);
            this.updateFrontPanoramas();
            this.notifyBackgroundChanged();
            return;
        }
        if (mode === 'group' && gid != null) {
            this._clearOverridesForTargets(scope.targets || []);
            this.clearSideLooksFor(scope.targets || []);
            this.resetLayoutLook(gid);
            return;
        }
        this.layoutLooks.clear();
        this.subgroupLooks.clear();
        this.clearSideLooksFor(null);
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
        return !!(this.isBackgroundEnabled || this.frontSolidColor || this.shelfSolidColor || this.moduleGraphics.size || this.moduleColors.size || this.cornerGraphics.size || this.layoutLooks.size || this.subgroupLooks.size || this.sideLooks.size || this.activeLayoutId != null);
    }

    canHoldModuleGraphic(moduleData) {
        const k = moduleData && moduleData.modelKey;
        return !!k && (k === 'BAR_STRAIGHT' || k === 'BACK_SHELF' || k.startsWith('BAR_CORNER'));
    }

    /** Wgrywa grafikę tylko na wskazany moduł (bar, narożnik lub regał). */
    setModuleGraphicFromFile(moduleData, file, onLoaded = null) {
        if (!this.canHoldModuleGraphic(moduleData) || !file || !file.type.startsWith('image/')) return;
        const change = this.beginGraphicChange(this.singleGraphicScope(moduleData));
        const reader = new ImageFileReader();
        reader.onload = (e) => this.setModuleGraphicFromDataUrl(moduleData, e.target.result, file.name, onLoaded, false, change);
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

    setModuleGraphicFromDataUrl(moduleData, dataUrl, name = '', onLoaded = null, keepCornerSides = false, change = null, onError = null, localOnly = false) {
        if (!this.canHoldModuleGraphic(moduleData) || !dataUrl) return;
        change ??= this.beginGraphicChange(this.singleGraphicScope(moduleData));
        this.loadModuleGraphicTexture(dataUrl, (texture) => {
            const current = this.barBuilder.getTrackedModules().find(mod => mod.id === moduleData.id);
            if (!current || !this.isGraphicChangeCurrent(change, this.singleGraphicScope(current))) {
                texture.dispose();
                return;
            }
            const prevEntry = this.moduleGraphics.get(moduleData.id);
            if (prevEntry && prevEntry.texture && prevEntry.texture !== texture) {
                prevEntry.texture.dispose();
            }
            if (!keepCornerSides) {
                for (const side of [0, 1]) {
                    if ((this.graphicRevisions.get(`module:${moduleData.id}:side:${side}`) || 0) <= change.revision) {
                        this.clearCornerGraphics(moduleData.id, side);
                    }
                }
            }
            this.moduleColors.delete(moduleData.id);
            this.moduleGraphics.set(moduleData.id, { dataUrl, name, texture, localOnly });
            this.updateFrontPanoramas();
            this.notifyBackgroundChanged();
            if (onLoaded) onLoaded(dataUrl);
        }, onError);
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
        const change = this.beginGraphicChange(this.singleGraphicScope(moduleData), side);
        const request = change.revision;
        slot.request = request;
        sides[side] = slot;
        this.cornerGraphics.set(id, sides);
        const isCurrent = () => {
            if (this.cornerGraphics.get(id)?.[side]?.request !== request) return false;
            const current = this.barBuilder.getTrackedModules().find(mod => mod.id === id);
            return current && this.isGraphicChangeCurrent(change, this.singleGraphicScope(current));
        };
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
                this.updateFrontPanoramas();
                this.notifyBackgroundChanged();
                onLoaded?.();
            }, fail);
        };
        if (file) {
            const reader = new ImageFileReader();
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
        this.beginGraphicChange(this.singleGraphicScope(moduleData), side);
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
        if (artwork?.fromSide) return { source: 'side', graphic: artwork.graphic || null, letter: artwork.letter };
        if (artwork) return { source: 'neighbor', graphic: artwork.graphic };
        return { source: 'default', graphic: null };
    }

    setModuleGraphicFromPreset(moduleData, presetId, onLoaded = null, localOnly = false) {
        const preset = PANORAMA_PRESETS.find(p => p.id === presetId);
        if (!preset || !this.canHoldModuleGraphic(moduleData)) return;
        this.setModuleGraphicFromDataUrl(moduleData, preset.file, preset.name, onLoaded, false, null, null, localOnly);
    }

    /** Jednolity kolor frontu tylko dla wskazanego modułu (null = bez własnego koloru). */
    setModuleColor(moduleData, hex) {
        if (!this.canHoldModuleGraphic(moduleData)) return;
        this.beginGraphicChange(this.singleGraphicScope(moduleData));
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
        this.beginGraphicChange(this.singleGraphicScope(moduleData));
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
        for (const entry of [...this.sideLooks.values()]) {
            if (!entry.members.some(key => ids.has(key.split(':')[0]))) this.deleteSideEntry(entry);
        }
    }

    // ==========================================
    // OBSŁUGA TŁA PANORAMICZNEGO (FRONT BARU)
    // ==========================================

    /**
     * Ustawia gotowy preset tła z katalogu grafiki/
     */
    setBackgroundPreset(presetId, onLoaded = null) {
        this.applyCatalogPresetToScope(presetId, { mode: 'all' }, onLoaded);
    }

    loadBackgroundFromFile(file, onLoaded = null) {
        this.applyUploadedFileToScope(file, { mode: 'all' }, onLoaded);
    }

    loadBackgroundTexture(url, onReady = null, onError = null) {
        const cached = this._textureCache.get(url);
        if (cached) {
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
            if (onReady) onReady(texture);
        }, undefined, onError);
    }

    setBackgroundSpan(modulesCount) {
        this.backgroundFitToRun = false;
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
        this.backgroundFitToRun = false;
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    /**
     * Wykrywa ciągi modułów z frontem dekoracyjnym (bary proste i narożniki),
     * łącząc je wzdłuż fizycznych styków złączy w przestrzeni 3D
     */
    detectBarChains() {
        return this.detectFrontChains(this.barBuilder.modules.filter(mod =>
            mod.modelKey === 'BAR_STRAIGHT' || mod.modelKey.startsWith('BAR_CORNER')));
    }

    detectShelfChains() {
        return this.detectFrontChains(this.barBuilder.modules.filter(mod =>
            ['BACK_SHELF', 'BACK_FRIDGE', 'BACK_FRIDGE_SLIM'].includes(mod.modelKey)), true);
    }

    detectFrontChains(modules, back = false) {
        const up = new THREE.Vector3(0, 1, 0);
        const infos = modules.map(module => {
            const ports = this.barBuilder.getModuleWorldSockets(module).map(({ def, pos }, index) => ({
                side: index,
                pos,
                edge: !back ? this.frontEdge(module, index) : null,
                direction: def.direction.clone().applyAxisAngle(up, module.mesh.rotation.y),
                connection: null
            }));
            return {
                module, modelKey: module.modelKey, ports,
                frontLength: this.panelSize(module).width
            };
        });

        // Jeden port może mieć tylko jednego sąsiada. Najbliższe, naprzeciwległe pary mają pierwszeństwo.
        const connections = [];
        for (const [i, info] of infos.entries()) {
            for (let j = i + 1; j < infos.length; j++) {
                const other = infos[j];
                if (info.module.groupId !== other.module.groupId) continue;
                if (back && !this.barBuilder.isSameRotation(info.module.rotationY, other.module.rotationY)) continue;
                for (const port of info.ports) {
                    for (const opposite of other.ports) {
                        if (port.direction.dot(opposite.direction) > -0.95) continue;
                        const distance = port.pos.distanceToSquared(opposite.pos);
                        if (distance > 0.025 ** 2) continue;
                        if (port.edge && opposite.edge && port.edge.distanceToSquared(opposite.edge) > 0.035 ** 2) continue;
                        connections.push({ distance, info, port, other, opposite });
                    }
                }
            }
        }
        connections.sort((a, b) => a.distance - b.distance);
        for (const { info, port, other, opposite } of connections) {
            if (port.connection || opposite.connection) continue;
            port.connection = { info: other, entry: opposite.side };
            opposite.connection = { info, entry: port.side };
        }

        const chains = [];
        const visited = new Set();
        const trace = (start, startPort) => {
            if (visited.has(start)) return;
            const chain = [];
            let info = start, entry = startPort;
            while (info && !visited.has(info)) {
                visited.add(info);
                const isReversed = entry === 1;
                chain.push({ module: info.module, frontLength: info.frontLength, isReversed, isShelf: info.modelKey === 'BACK_SHELF' });
                const next = info.ports[1 - entry].connection;
                info = next?.info;
                entry = next?.entry;
            }
            chain.closed = info === start && entry === startPort;
            chains.push(chain);
        };
        infos.filter(info => info.ports.some(port => !port.connection))
            .sort((a, b) => (back ? Number(!!a.ports[0].connection) - Number(!!b.ports[0].connection) : 0)
                || compareModulePosition(a, b))
            .forEach(info => trace(info, info.ports.findIndex(port => !port.connection)));
        // Zamknięty obwód startuje od tego samego modułu także po obrocie całego układu.
        for (const info of infos) trace(info, 0);
        return chains;
    }

    /** Rozkłada każdą grafikę raz, na całej przylegającej do niej części frontu. */
    mapBarArtwork(chain, base, frame = null) {
        const panels = frame?.panels || this.framePanels(chain);
        const circumference = panels.circumference;
        for (const panel of panels) {
            const { module, side } = panel;
            const entry = this.moduleGraphics.get(module.id);
            const whole = !entry?.localOnly && entry?.dataUrl === base?.currentBackgroundUrl ? null : entry;
            const blocked = this.moduleColors.has(module.id) || !!this.cornerGraphics.get(module.id)?.[side]?.graphic;
            Object.assign(panel, {
                blocked, own: blocked ? null : whole, anchor: null,
                // Ścianka boku z własną grafiką nie przejmuje grafiki sąsiednich modułów.
                sideOwned: !!panel.sideRef?.zone
            });
        }

        const anchors = panels.filter(panel => panel.own && !panel.own.localOnly);
        const graphics = panel => panel.anchor?.own?.dataUrl;
        // Każdy automatyczny bok narożnika może przejąć grafikę z bezpośrednio przylegającego baru.
        // Grafiki z zaznaczenia wielokrotnego nie rozchodzą się dalej po pustych modułach.
        panels.forEach((panel, index) => {
            if (panel.own) {
                panel.anchor = panel;
            } else if (panel.corner && !panel.blocked && !panel.sideOwned) {
                const adjacent = index + panel.outwardStep;
                const neighbor = panels[chain.closed ? (adjacent + panels.length) % panels.length : adjacent];
                if (neighbor?.own && neighbor.module !== panel.module) panel.anchor = neighbor;
            }
        });
        if (!base && anchors.length) {
            // Bez wspólnego tła działa dziedziczenie od najbliższej własnej grafiki, także przez domknięcie wyspy.
            let previous = chain.closed ? anchors.at(-1) : null;
            let nextIndex = 0;
            for (const panel of panels) {
                if (panel.own) {
                    panel.anchor = panel;
                    if (!panel.own.localOnly) {
                        previous = panel;
                        nextIndex++;
                    }
                    continue;
                }
                if (panel.blocked || panel.anchor || panel.sideOwned) continue;
                const next = anchors[nextIndex] || (chain.closed ? anchors[0] : null);
                const distanceBack = previous ? panel.start - previous.end : Infinity;
                const distanceAhead = next ? next.start - panel.end : Infinity;
                const back = distanceBack < -1e-8 ? distanceBack + circumference : distanceBack;
                const ahead = distanceAhead < -1e-8 ? distanceAhead + circumference : distanceAhead;
                panel.anchor = back <= ahead ? previous : next;
            }
        }

        // Strefa o jednej grafice może przechodzić przez punkt startowy obwodu.
        const boundary = chain.closed ? panels.findIndex((panel, i) =>
            graphics(panel) !== graphics(panels[(i + panels.length - 1) % panels.length])) : 0;
        const ordered = boundary > 0 ? panels.slice(boundary).concat(panels.slice(0, boundary)) : panels;
        for (let start = 0; start < ordered.length;) {
            const first = ordered[start];
            const anchor = first.anchor;
            const graphic = anchor?.own;
            let end = start + 1;
            if (graphic) {
                while (end < ordered.length && graphics(ordered[end]) === graphics(first)) end++;
                const run = ordered.slice(start, end);
                const width = run.reduce((sum, panel) => sum + panel.end - panel.start, 0);
                const tuning = this.getTextureTuning(anchor.module.modelKey);
                const mirroredCorner = anchor.module.modelKey === 'BAR_CORNER_LEFT';
                const flip = (anchor.du < 0) !== (mirroredCorner !== !!tuning.flipU);
                const ownModule = run.every(panel => panel.module === anchor.module && panel.own);
                const height = this.panelSize(anchor.module).height;
                const projection = ownModule
                    ? this.coverProjection(graphic.texture, Math.abs(anchor.du), height)
                    : this.stripProjection(graphic.texture, width, height, chain.closed && run.length === panels.length);
                if (projection.wrapS === THREE.RepeatWrapping) {
                    const anchorOffset = anchor.start - first.start;
                    const anchorDistance = chain.closed && anchorOffset < 0 ? anchorOffset + circumference : anchorOffset;
                    const center = anchorDistance + (anchor.end - anchor.start) / 2;
                    projection.offsetU = 0.5 - center * projection.uPerMeter;
                }

                let travelled = 0;
                for (const panel of run) {
                    const origin = ownModule ? (panel.du < 0 ? -panel.du : 0) : travelled + panel.localOffset;
                    const bySide = this.frontArtwork.get(panel.module.id) || [];
                    bySide[panel.side] = { graphic, mapping: this.projectPanel(projection, origin, panel.du, flip) };
                    this.frontArtwork.set(panel.module.id, bySide);
                    travelled += panel.end - panel.start;
                }
            }
            start = end;
        }
        frame?.zones?.forEach(zone => this.paintSideZone(zone));
    }

    // ==========================================
    // BOKI BARU I REGAŁÓW
    // ==========================================

    /** Ścianki frontu ciągu w kolejności przebiegu grafiki (od lewej, patrząc na front). Narożnik ma dwie ścianki. */
    framePanels(chain) {
        const panels = [];
        let circumference = 0;
        for (const { module, frontLength, isReversed } of chain) {
            const corner = module.modelKey.startsWith('BAR_CORNER');
            const shelf = module.modelKey === 'BACK_SHELF';
            const sides = corner ? (isReversed ? [1, 0] : [0, 1]) : [0];
            const panelWidth = frontLength / sides.length;
            for (const [index, side] of sides.entries()) {
                const start = circumference + index * panelWidth;
                panels.push({
                    module, side, corner, isReversed: !!isReversed, start, end: start + panelWidth,
                    du: isReversed ? -frontLength : frontLength,
                    localOffset: (isReversed ? circumference + frontLength : circumference) - start,
                    outwardStep: index === 0 ? -1 : 1,
                    key: `${module.id}:${side}`,
                    printWidth: PANEL_CM[corner ? 'cornerArm' : shelf ? 'shelf' : 'bar'].w
                });
            }
            circumference += frontLength;
        }
        panels.circumference = circumference;
        return panels;
    }

    makeSide(kind, panels, closed) {
        const side = {
            id: null, kind, panels, closed,
            groupId: panels[0].module.groupId ?? null,
            members: panels.map(panel => panel.key),
            modules: [...new Set(panels.map(panel => panel.module))],
            length: panels.reduce((sum, panel) => sum + panel.end - panel.start, 0),
            printLength: panels.reduce((sum, panel) => sum + panel.printWidth, 0),
            printHeight: PANEL_CM[kind === 'back' ? 'shelf' : 'bar'].h,
            entry: null, zone: null, prev: null, next: null, letter: ''
        };
        panels.forEach(panel => { panel.sideRef = side; });
        return side;
    }

    /**
     * Dzieli fronty na boki: bar między ściankami narożników, zaplecze na ciągi regałów między lodówkami.
     * Zwraca boki z przypisanymi ustawieniami i strefami jednej grafiki (połączone boki = jedna strefa).
     */
    computeFrontLayout(barChains = this.detectBarChains(), shelfChains = this.detectShelfChains()) {
        const sides = [];
        const barFrames = barChains.map(chain => {
            const panels = this.framePanels(chain);
            const groups = [[]];
            panels.forEach((panel, i) => {
                const prev = panels[i - 1];
                if (prev && prev.corner && panel.corner && prev.module === panel.module) groups.push([]);
                groups.at(-1).push(panel);
            });
            const first = panels[0], last = panels.at(-1);
            // Zamknięty obwód: odcinek przed pierwszym narożnikiem i po ostatnim to ten sam bok.
            if (chain.closed && groups.length > 1 && !(first.corner && last.corner && first.module === last.module)) {
                const head = groups.shift();
                groups.push(groups.pop().concat(head));
            }
            const frameSides = groups.map(list => this.makeSide('bars', list, chain.closed));
            const n = frameSides.length;
            frameSides.forEach((side, i) => {
                side.prev = i > 0 ? frameSides[i - 1] : (chain.closed && n > 2 ? frameSides[n - 1] : null);
                side.next = i < n - 1 ? frameSides[i + 1] : (chain.closed && n > 2 ? frameSides[0] : null);
            });
            sides.push(...frameSides);
            return { chain, panels, sides: frameSides, zones: [] };
        });

        const shelfFrames = [];
        shelfChains.forEach(chain => {
            let run = [];
            const flush = () => {
                if (!run.length) return;
                const panels = this.framePanels(run);
                const side = this.makeSide('back', panels, false);
                sides.push(side);
                shelfFrames.push({ chain: run, panels, sides: [side], zones: [] });
                run = [];
            };
            chain.forEach(item => { if (item.isShelf) run.push(item); else flush(); });
            flush();
        });

        const counters = new Map();
        sides.forEach(side => {
            const key = `${side.groupId}:${side.kind}`;
            const n = (counters.get(key) || 0) + 1;
            counters.set(key, n);
            side.letter = side.kind === 'bars' ? sideLetter(n) : `R${n}`;
        });
        this.matchSideLooks(sides);
        barFrames.forEach(frame => { frame.zones = this.sideZones(frame.sides, frame.chain.closed); });
        shelfFrames.forEach(frame => { frame.zones = this.sideZones(frame.sides, false); });
        this.currentSides = sides;
        return { sides, barFrames, shelfFrames };
    }

    /** Ustawienia boku idą za jego modułami: po dostawieniu lub zdjęciu modułu bok zachowuje swój wygląd. */
    matchSideLooks(sides) {
        const used = new Set();
        for (const entry of this.sideLooks.values()) {
            const members = new Set(entry.members);
            let best = null, bestScore = 0;
            for (const side of sides) {
                if (used.has(side) || side.kind !== entry.kind) continue;
                const overlap = side.members.reduce((count, key) => count + (members.has(key) ? 1 : 0), 0);
                const score = overlap / Math.max(members.size, side.members.length);
                if (score > bestScore) { best = side; bestScore = score; }
            }
            if (!best || bestScore < 0.34) continue;
            used.add(best);
            best.entry = entry;
            best.id = entry.id;
            entry.members = best.members;
        }
        sides.forEach(side => { if (!side.entry) side.id = `tmp:${side.kind}:${side.members[0]}`; });
    }

    isSideOwn(side) {
        const graphic = side?.entry?.graphic;
        return !!(graphic && (graphic.type === 'color' ? graphic.color : graphic.texture));
    }

    /** Strefy jednej grafiki: połączone boki tworzą jedną strefę z grafiką pierwszego boku, który ją ma. */
    sideZones(list, closed) {
        const n = list.length;
        list.forEach(side => { side.zone = null; });
        if (!n) return [];
        const linked = i => (i > 0 || (closed && n > 2)) && list[i].kind === 'bars' && !!list[i].entry?.joinPrev;
        let start = 0;
        if (closed && n > 2) {
            const i = list.findIndex((_, k) => !linked(k));
            start = i < 0 ? 0 : i;
        }
        const groups = [];
        for (let k = 0; k < n; k++) {
            const i = (start + k) % n;
            if (k > 0 && linked(i)) groups.at(-1).push(list[i]);
            else groups.push([list[i]]);
        }
        const zones = [];
        groups.forEach(group => {
            const head = group.find(side => this.isSideOwn(side));
            if (!head) return;
            const zone = { head, sides: group };
            group.forEach(side => { side.zone = zone; });
            zones.push(zone);
        });
        return zones;
    }

    /** Rozkład grafiki boku: cały bok (kadr na całą długość), własna szerokość wzoru albo naturalne proporcje. */
    sideProjection(texture, length, height, printLength, { fit, widthCm, align }) {
        if (fit === 'side') {
            const projection = this.coverProjection(texture, length, height);
            const u = projection.uPerMeter * length;
            projection.offsetU = align === 'start' ? 0 : align === 'end' ? 1 - u : (1 - u) / 2;
            return projection;
        }
        const metersPerCm = length / Math.max(printLength, 1);
        const span = fit === 'custom' ? Math.max(0.05, (Number(widthCm) || 150) * metersPerCm) : this.imageAspect(texture) * height;
        const projection = this.stripProjection(texture, length, height, false, span);
        if (align === 'center') projection.offsetU = 0.5 - (length / 2) * projection.uPerMeter;
        else if (align === 'end') projection.offsetU = -length * projection.uPerMeter;
        return projection;
    }

    paintSideZone(zone) {
        const entry = zone.head.entry;
        const graphic = entry.graphic;
        const panels = zone.sides.flatMap(side => side.panels);
        const length = panels.reduce((sum, panel) => sum + panel.end - panel.start, 0);
        const printLength = panels.reduce((sum, panel) => sum + panel.printWidth, 0);
        const projection = graphic.type === 'color' ? null
            : this.sideProjection(graphic.texture, length, this.panelSize(panels[0].module).height, printLength, entry);
        let travelled = 0;
        for (const panel of panels) {
            const { module } = panel;
            // Grafika lub kolor nadany pojedynczemu modułowi (albo ściance narożnika) ma pierwszeństwo przed bokiem.
            const blocked = panel.blocked ?? (this.moduleColors.has(module.id) || this.moduleGraphics.has(module.id));
            if (!blocked && !panel.own) {
                const bySide = this.frontArtwork.get(module.id) || [];
                bySide[panel.side] = graphic.type === 'color'
                    ? { color: graphic.color, fromSide: true, letter: zone.head.letter }
                    : { graphic, fromSide: true, letter: zone.head.letter,
                        mapping: this.projectPanel(projection, travelled + panel.localOffset, panel.du, false) };
                this.frontArtwork.set(module.id, bySide);
            }
            travelled += panel.end - panel.start;
        }
    }

    /** Boki aktualnej sceny (świeżo przeliczone). */
    getSides() {
        return this.computeFrontLayout().sides;
    }

    findSide(sideId) {
        return this.getSides().find(side => side.id === sideId) || null;
    }

    ensureSideEntry(sideId) {
        if (this.sideLooks.has(sideId)) return this.sideLooks.get(sideId);
        const side = this.findSide(sideId);
        if (!side) return null;
        if (side.entry) return side.entry;
        const entry = {
            id: `s${this.nextSideId++}`, kind: side.kind, members: side.members, graphic: null,
            fit: 'side', widthCm: Math.max(50, Math.round(Math.min(300, side.printLength) / 5) * 5),
            align: 'center', joinPrev: false, fitTouched: false
        };
        this.sideLooks.set(entry.id, entry);
        return entry;
    }

    disposeSideGraphic(entry) {
        const graphic = entry?.graphic;
        if (graphic?.texture && String(graphic.dataUrl).startsWith('data:')) {
            const shared = [...this.sideLooks.values()].some(other => other !== entry && other.graphic?.texture === graphic.texture);
            if (!shared) graphic.texture.dispose();
        }
        if (entry) entry.graphic = null;
    }

    deleteSideEntry(entry) {
        this.disposeSideGraphic(entry);
        this.sideLooks.delete(entry.id);
    }

    /** Usuwa puste wpisy (bez grafiki i bez połączenia). */
    pruneEmptySideEntries() {
        for (const entry of [...this.sideLooks.values()]) {
            if (!entry.graphic && !entry.joinPrev && !entry.pending) this.sideLooks.delete(entry.id);
        }
    }

    clearSideLooksFor(targets = null, revision = Infinity) {
        const ids = targets && new Set(targets.map(mod => mod.id));
        for (const entry of [...this.sideLooks.values()]) {
            if (ids && !entry.members.some(key => ids.has(key.split(':')[0]))) continue;
            if ((this.graphicRevisions.get(`side:${entry.id}`) || 0) > revision) continue;
            this.deleteSideEntry(entry);
        }
    }

    /** Nowa grafika na boku połączonym z innym (nie będącym jego początkiem) wyłącza ten bok z połączenia. */
    detachJoinedSide(sideId) {
        const side = this.findSide(sideId);
        if (!side?.zone || side.zone.head === side) return;
        if (side.entry) side.entry.joinPrev = false;
        if (side.next?.entry && side.next.zone === side.zone) side.next.entry.joinPrev = false;
    }

    sideChanged() {
        this.pruneEmptySideEntries();
        this.updateFrontPanoramas();
        this.notifyBackgroundChanged();
    }

    setSideImage(sideId, { url, name = '', presetId = null }, onLoaded = null, onError = null) {
        this.detachJoinedSide(sideId);
        const entry = this.ensureSideEntry(sideId);
        if (!entry || !url) {
            onError?.();
            return null;
        }
        const change = this.beginGraphicChange({ mode: 'side', sideId: entry.id });
        entry.pending = true;
        const fail = () => {
            if (this.graphicRevisions.get(change.key) === change.revision) delete entry.pending;
            onError?.();
        };
        this.loadBackgroundTexture(url, texture => {
            if (this.graphicRevisions.get(change.key) !== change.revision || this.sideLooks.get(entry.id) !== entry) {
                if (url.startsWith('data:')) texture.dispose();
                return;
            }
            delete entry.pending;
            this.disposeSideGraphic(entry);
            entry.graphic = { type: 'image', dataUrl: url, name: name || '', presetId, texture };
            if (!entry.fitTouched) {
                // Wzór z katalogu powtarza się w naturalnych proporcjach, plik klienta wypełnia cały bok.
                entry.fit = presetId ? 'repeat' : 'side';
                entry.align = presetId ? 'start' : 'center';
            }
            this.sideChanged();
            onLoaded?.(url);
        }, fail);
        return entry.id;
    }

    setSideColor(sideId, color) {
        this.detachJoinedSide(sideId);
        const entry = this.ensureSideEntry(sideId);
        if (!entry) return null;
        this.beginGraphicChange({ mode: 'side', sideId: entry.id });
        this.disposeSideGraphic(entry);
        entry.graphic = { type: 'color', color };
        this.sideChanged();
        return entry.id;
    }

    /** Długość i wyrównanie dotyczą całej strefy, więc zapisują się na boku, od którego strefa się zaczyna. */
    setSideOptions(sideId, options) {
        const side = this.findSide(sideId);
        if (!side) return;
        const entry = side.zone?.head.entry || this.ensureSideEntry(side.id);
        if (!entry) return;
        const next = { ...options };
        if (next.fit && !['side', 'custom', 'repeat'].includes(next.fit)) delete next.fit;
        if (next.align && !['start', 'center', 'end'].includes(next.align)) delete next.align;
        if (next.widthCm != null) next.widthCm = Math.max(10, Math.min(5000, Math.round(Number(next.widthCm) || 150)));
        Object.assign(entry, next, { fitTouched: true });
        this.sideChanged();
    }

    /** Łączy bok z sąsiadem ('prev' albo 'next'): połączone boki mają jedną ciągłą grafikę przez narożnik. */
    setSideJoin(sideId, neighbor, joined) {
        const side = this.findSide(sideId);
        const target = neighbor === 'prev' ? side : side?.next;
        if (!target || target.kind !== 'bars' || (neighbor === 'prev' && !side.prev)) return;
        const entry = this.ensureSideEntry(target.id);
        if (!entry) return;
        entry.joinPrev = !!joined;
        this.sideChanged();
    }

    resetSide(sideId) {
        const side = this.findSide(sideId);
        if (!side) return;
        if (side.entry) {
            this.beginGraphicChange({ mode: 'side', sideId: side.entry.id });
            this.deleteSideEntry(side.entry);
        }
        if (side.next?.entry) side.next.entry.joinPrev = false;
        this.sideChanged();
    }

    /** Stan boku dla panelu Właściwości (grafika strefy albo wygląd całości). */
    getSideScopeState(scope) {
        const side = this.findSide(scope.sideId);
        const head = side?.zone?.head;
        const graphic = head?.entry?.graphic;
        if (!graphic) {
            const inherited = this.getScopeState({ mode: 'subgroup', groupId: scope.groupId, subgroup: side?.kind || scope.subgroup, targets: [] });
            return { ...inherited, mode: 'side', hasOverride: !!side?.entry };
        }
        return {
            mode: 'side', hasOverride: true,
            presetId: graphic.type === 'image' ? graphic.presetId : null,
            solidColor: graphic.type === 'color' ? graphic.color : null,
            isBackgroundEnabled: graphic.type === 'image',
            url: graphic.type === 'image' ? graphic.dataUrl : null,
            name: graphic.name || null
        };
    }

    sideLooksToSettings() {
        const index = new Map(this.barBuilder.modules.map((mod, i) => [mod.id, i]));
        return [...this.sideLooks.values()].map(entry => {
            const members = entry.members.map(key => {
                const [id, face] = key.split(':');
                return index.has(id) ? `${index.get(id)}:${face}` : null;
            }).filter(Boolean);
            if (!members.length) return null;
            const g = entry.graphic;
            return {
                kind: entry.kind, members, fit: entry.fit, widthCm: entry.widthCm, align: entry.align,
                joinPrev: !!entry.joinPrev, fitTouched: !!entry.fitTouched,
                graphic: !g ? null : g.type === 'color'
                    ? { type: 'color', color: g.color }
                    : { type: 'image', url: g.dataUrl, name: g.name || '', presetId: g.presetId || null }
            };
        }).filter(Boolean);
    }

    restoreSideLooks(list) {
        this.clearSideLooksFor(null);
        if (!Array.isArray(list)) return;
        for (const saved of list) {
            if (!saved || !['bars', 'back'].includes(saved.kind)) continue;
            const members = (saved.members || []).map(key => {
                const [index, face] = String(key).split(':');
                const mod = this.barBuilder.modules[Number(index)];
                return mod ? `${mod.id}:${Number(face) || 0}` : null;
            }).filter(Boolean);
            if (!members.length) continue;
            const entry = {
                id: `s${this.nextSideId++}`, kind: saved.kind, members, graphic: null,
                fit: ['side', 'custom', 'repeat'].includes(saved.fit) ? saved.fit : 'side',
                widthCm: Math.max(10, Number(saved.widthCm) || 150),
                align: ['start', 'center', 'end'].includes(saved.align) ? saved.align : 'center',
                joinPrev: !!saved.joinPrev, fitTouched: !!saved.fitTouched
            };
            this.sideLooks.set(entry.id, entry);
            const g = saved.graphic;
            if (g?.type === 'color' && /^#[0-9a-f]{6}$/i.test(g.color || '')) {
                entry.graphic = { type: 'color', color: g.color };
            } else if (g?.type === 'image' && g.url) {
                if (String(g.url).startsWith('data:')) this.rememberUploadedGraphic(g.url, g.name);
                this.loadBackgroundTexture(g.url, texture => {
                    if (this.sideLooks.get(entry.id) !== entry) return;
                    entry.graphic = { type: 'image', dataUrl: g.url, name: g.name || '', presetId: g.presetId || null, texture };
                    this.updateFrontPanoramas();
                    this.notifyBackgroundChanged();
                });
            }
        }
    }

    /**
     * Główna funkcja aplikująca teksturę panoramiczną na fronty barów, narożników
     * oraz fronty (plecy za półkami) regałów zaplecza z ciągłym, proporcjonalnym mapowaniem UV wzdłuż każdego ciągu
     */
    updateFrontPanoramas() {
        const barChains = this.detectBarChains();
        const shelfChains = this.detectShelfChains();
        const layout = this.computeFrontLayout(barChains, shelfChains);
        this.frontArtwork.clear();
        for (const frame of layout.barFrames) {
            const { chain } = frame;
            const look = this.getLookForSubgroup(chain[0].module.groupId, 'bars');
            this.mapBarArtwork(chain, look.isBackgroundEnabled || look.frontSolidColor ? look : null, frame);
            this.withLook(look, () => this.paintFrontStrip(chain, chain.closed));
        }
        layout.shelfFrames.forEach(frame => frame.zones.forEach(zone => this.paintSideZone(zone)));
        for (const chain of shelfChains) {
            const look = this.getLookForSubgroup(chain[0].module.groupId, 'back');
            this.withLook(look, () => {
                let shelves = [];
                for (const item of chain) {
                    if (item.isShelf) {
                        shelves.push(item);
                    } else if (shelves.length) {
                        this.paintFrontStrip(shelves);
                        shelves = [];
                    }
                }
                if (shelves.length) this.paintFrontStrip(shelves);
            });
        }
    }

    frontPanel(moduleData, side = 0) {
        const name = moduleData.modelKey.startsWith('BAR_CORNER') ? `CornerFrontPanel${side + 1}`
            : moduleData.modelKey === 'BACK_SHELF' ? 'ShelfFrontPanel' : 'BarFrontPanel';
        return moduleData.mesh.getObjectByName(name);
    }

    frontEdge(moduleData, port) {
        const panel = this.frontPanel(moduleData, port);
        const width = panel?.geometry?.parameters?.width;
        return width ? panel.localToWorld(new THREE.Vector3((port === 0 ? -1 : 1) * width / 2, 0, 0)) : null;
    }

    panelSize(moduleData, side = null) {
        const corner = moduleData.modelKey.startsWith('BAR_CORNER');
        const shelf = moduleData.modelKey === 'BACK_SHELF';
        const panel = this.frontPanel(moduleData, side ?? 0);
        const dimensions = panel?.geometry?.parameters;
        const nominal = PANEL_CM[corner ? 'cornerArm' : shelf ? 'shelf' : 'bar'];
        return {
            width: (dimensions?.width ?? nominal.w / 100) * (corner && side == null ? 2 : 1),
            height: dimensions?.height ?? nominal.h / 100
        };
    }

    imageAspect(texture) {
        const image = texture.image;
        return (image.naturalWidth || image.width) / (image.naturalHeight || image.height);
    }

    coverProjection(texture, width, height) {
        const aspect = this.imageAspect(texture);
        const u = Math.min(1, width / (height * aspect));
        const v = Math.min(1, height * aspect / width);
        return {
            offsetU: (1 - u) / 2, uPerMeter: u / width, repeatV: v, offsetV: (1 - v) / 2,
            wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping
        };
    }

    stripProjection(texture, length, height, closed, preferredSpan = null) {
        const nativeWidth = this.imageAspect(texture) * height;
        // Drobna różnica między wymiarem produkcyjnym a modelem nie powinna rozpoczynać drugiej kopii obrazu.
        if (preferredSpan == null && nativeWidth >= length * 0.95) return this.coverProjection(texture, length, height);

        const span = closed
            ? length / Math.max(1, preferredSpan == null
                ? Math.floor(length / nativeWidth + 1e-8)
                : Math.round(length / preferredSpan))
            : (preferredSpan ?? nativeWidth);
        const v = nativeWidth / span;
        return {
            offsetU: 0, uPerMeter: 1 / span, repeatV: v, offsetV: (1 - v) / 2,
            wrapS: THREE.RepeatWrapping, wrapT: v > 1 ? THREE.MirroredRepeatWrapping : THREE.ClampToEdgeWrapping
        };
    }

    projectPanel(projection, origin, signedWidth, flip = false) {
        const { offsetU, uPerMeter, repeatV, offsetV, wrapS, wrapT } = projection;
        const u = offsetU + origin * uPerMeter;
        return {
            repeatU: (flip ? -1 : 1) * signedWidth * uPerMeter,
            offsetU: flip ? 1 - u : u, repeatV, offsetV, wrapS, wrapT
        };
    }

    tunePanelMapping(mapping, tuning) {
        const { offsetU, offsetV, repeatU } = tuning;
        if (offsetU || offsetV || repeatU !== 1) {
            mapping.offsetU += offsetU;
            mapping.offsetV += offsetV;
            mapping.repeatU *= repeatU;
            mapping.wrapS = THREE.RepeatWrapping;
        }
        return mapping;
    }

    paintFrontStrip(chain, closed = false) {
        const texture = this.isBackgroundEnabled && this.currentBackgroundTexture;
        const length = chain.reduce((sum, item) => sum + item.frontLength, 0);
        const span = chain[0].module.modelKey === 'BACK_SHELF' ? this.shelfSpanModules : this.backgroundSpanModules;
        const projection = texture && this.backgroundMode === 'chain'
            ? this.stripProjection(texture, length, this.panelSize(chain[0].module).height, closed,
                this.backgroundFitToRun ? null : (span || 5) * 1.5)
            : null;
        let travelled = 0;
        for (const { module, frontLength, isReversed } of chain) {
            const mapping = projection && this.projectPanel(projection,
                travelled + (isReversed ? frontLength : 0), isReversed ? -frontLength : frontLength);
            this.applyPanoramaToModule(module, texture, mapping);
            travelled += frontLength;
        }
    }

    applyFrontTexture(material, source, mapping) {
        let texture = material.map;
        if (!texture?.userData.isFrontClone || texture.image !== source.image) {
            texture = source.clone();
            texture.anisotropy = this._getAnisotropy();
            texture.userData = { ...texture.userData, isFrontClone: true };
            this._assignFrontMap(material, texture);
        }
        if (texture.wrapS !== mapping.wrapS || texture.wrapT !== mapping.wrapT) {
            texture.wrapS = mapping.wrapS;
            texture.wrapT = mapping.wrapT;
            texture.needsUpdate = true;
        }
        texture.repeat.set(mapping.repeatU, mapping.repeatV);
        texture.offset.set(mapping.offsetU, mapping.offsetV);
    }

    applyPanoramaToModule(moduleData, sharedTex, panoramaMapping) {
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
                        if (!this.defaultFrontTextures.has(mat)) {
                            this.defaultFrontTextures.set(mat, {
                                map: mat.map || null,
                                color: mat.color.clone(),
                                roughness: mat.roughness,
                                metalness: mat.metalness,
                                normalMap: mat.normalMap,
                                roughnessMap: mat.roughnessMap,
                                metalnessMap: mat.metalnessMap,
                                emissive: mat.emissive?.clone(),
                                emissiveIntensity: mat.emissiveIntensity
                            });
                        }

                        const cornerUv = mat.userData.cornerUv;
                        const sideState = cornerUv && this.getCornerSideState(moduleData, mat.userData.cornerSide);
                        const separateSide = sideState?.source === 'own';
                        const artwork = this.frontArtwork.get(moduleData.id)?.[mat.userData.cornerSide ?? 0];
                        const entry = artwork?.graphic || (sideState ? sideState.graphic : this.moduleGraphics.get(moduleData.id));
                        const customGraphic = sharedTex && !separateSide && !entry?.localOnly && !artwork?.fromSide &&
                            entry?.dataUrl === this.currentBackgroundUrl ? null : entry;
                        const moduleColor = this.moduleColors.get(moduleData.id) || artwork?.color || null;
                        const isShelfModule = (moduleData.modelKey === 'BACK_SHELF');
                        const solidColor = isShelfModule ? this.shelfSolidColor : this.frontSolidColor;

                        if (customGraphic?.texture) {
                            const texture = customGraphic.texture;
                            let mapping = artwork?.mapping;
                            if (!mapping) {
                                const { width, height } = this.panelSize(moduleData, separateSide ? mat.userData.cornerSide : null);
                                const projection = this.coverProjection(texture, width, height);
                                const [start, end] = separateSide ? cornerUv : [0, 1];
                                const tuning = this.getTextureTuning(moduleData.modelKey);
                                const flip = (moduleData.modelKey === 'BAR_CORNER_LEFT') !== !!tuning.flipU;
                                const uvWidth = width / (end - start);
                                mapping = this.projectPanel(projection, -start * uvWidth, uvWidth, flip);
                                if (!separateSide) this.tunePanelMapping(mapping, tuning);
                            }
                            this.applyFrontTexture(mat, texture, mapping);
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
                        } else if (sharedTex) {
                            let mapping = panoramaMapping;
                            if (!mapping) {
                                const { width, height } = this.panelSize(moduleData);
                                const projection = this.coverProjection(sharedTex, width, height);
                                const tuning = this.getTextureTuning(moduleData.modelKey);
                                const flip = (moduleData.modelKey === 'BAR_CORNER_LEFT') !== !!tuning.flipU;
                                mapping = this.projectPanel(projection, 0, width, flip);
                                this.tunePanelMapping(mapping, tuning);
                            }
                            this.applyFrontTexture(mat, sharedTex, mapping);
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
                            this.restorePanelMaterial(mat);
                        }
                    }
                });
            }
        });
    }

    restorePanelMaterial(mat) {
        const defaults = this.defaultFrontTextures.get(mat);
        if (!defaults) return;
        const { map, color, emissive, ...properties } = defaults;
        this._assignFrontMap(mat, map);
        mat.color.copy(color);
        if (emissive) mat.emissive.copy(emissive);
        Object.assign(mat, properties);
        mat.needsUpdate = true;
    }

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

        const reader = new ImageFileReader();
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
                fitToRun: !!look.backgroundFitToRun,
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
                    return g ? { moduleIndex: index, dataUrl: g.dataUrl, name: g.name || '', localOnly: g.localOnly || undefined } : null;
                })
                .filter(Boolean),
            sideLooks: this.sideLooksToSettings(),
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
        this.graphicRevisions.clear();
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
            this.backgroundFitToRun = !!bg.fitToRun;
            this.activePresetId = bg.presetId || null;
            if (bg.spanModules !== undefined) this.backgroundSpanModules = bg.spanModules;
            if (bg.shelfSpanModules !== undefined) this.shelfSpanModules = bg.shelfSpanModules;
            if (bg.url) {
                if (String(bg.url).startsWith('data:')) this.rememberUploadedGraphic(bg.url, 'Własna grafika');
                this.currentBackgroundUrl = bg.url;
                this.currentBackgroundTexture = null;
                this.isBackgroundEnabled = false;
                const change = this.beginGraphicChange({ mode: 'all' });
                this.loadBackgroundTexture(bg.url, (tex) => {
                    if (!this.isGraphicChangeCurrent(change, { mode: 'all' })) return;
                    this.currentBackgroundTexture = tex;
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
                if (mod && g.dataUrl) this.setModuleGraphicFromDataUrl(mod, g.dataUrl, g.name || '', null, true, null, null, !!g.localOnly);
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
        this.restoreScopedLooks(this.layoutLooks, settings.layoutLooks, 'groupId');
        this.restoreScopedLooks(this.subgroupLooks, settings.subgroupLooks, 'key');
        this.restoreSideLooks(settings.sideLooks);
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

    restoreScopedLooks(map, entries, keyField) {
        if (!Array.isArray(entries)) return;
        for (const entry of entries) {
            const key = entry[keyField];
            if (key == null) continue;
            const bg = entry.background || {};
            const look = {
                isBackgroundEnabled: !!bg.enabled,
                currentBackgroundUrl: bg.url || null,
                currentBackgroundTexture: null,
                activePresetId: bg.presetId || null,
                backgroundMode: bg.mode || 'chain',
                backgroundFitToRun: !!bg.fitToRun,
                backgroundSpanModules: bg.spanModules ?? 5,
                shelfSpanModules: bg.shelfSpanModules ?? 3,
                frontSolidColor: entry.solidColors?.front || null,
                shelfSolidColor: entry.solidColors?.shelf || null
            };
            map.set(key, look);
            if (!bg.url || !bg.enabled) continue;
            this.loadBackgroundTexture(bg.url, texture => {
                // Przesunięcie może skopiować zapisany wygląd, zanim obraz zostanie wczytany.
                for (const scoped of map.values()) {
                    if (scoped.currentBackgroundUrl === bg.url && !scoped.currentBackgroundTexture) {
                        scoped.currentBackgroundTexture = texture;
                    }
                }
                this.updateFrontPanoramas();
                this.notifyBackgroundChanged();
            });
        }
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
