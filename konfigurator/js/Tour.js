/**
 * Interaktywny samouczek krok po kroku z wykrywaniem akcji na żywo na scenie 3D.
 * Uruchamia się automatycznie przy pierwszej wizycie oraz na żądanie spod przycisku „Tutorial”.
 */
import { t } from './i18n.js?v=163';

const SEEN_KEY = 'artbar_tour_off';
const ALWAYS_KEY = 'artbar_tour_always';

const TOTAL_STEPS = 8;

const STEPS = [
    { id: 'welcome', stepNum: 0, act: null, side: 'center' },
    { id: 'preset', stepNum: 1, act: 'tour_act_1', side: 'top' },
    { id: 'group_tools', stepNum: 2, act: 'tour_act_1', side: 'scene' },
    { id: 'subgroup', stepNum: 3, act: 'tour_act_1', side: 'scene' },
    { id: 'single', stepNum: 4, act: 'tour_act_2', side: 'scene' },
    { id: 'build_blocks', stepNum: 5, act: 'tour_act_2', side: 'top' },
    { id: 'graphics', stepNum: 6, act: 'tour_act_3', side: 'left' },
    { id: 'led', stepNum: 7, act: 'tour_act_3', side: 'left' },
    { id: 'quote', stepNum: 8, act: 'tour_act_3', side: 'bottom' },
    { id: 'done', stepNum: TOTAL_STEPS, act: 'tour_act_done', side: 'bottom' }
];

export class Tour {
    constructor(app) {
        this.app = app;
        this.index = -1;
        this.completedStep = false;
        this.presetGhostPicked = false;
        this.userToggledAlways = false;
        this.autoAdvanceTimer = null;
        this.build();

        document.getElementById('btn-open-tutorial')?.addEventListener('click', () => this.start());
        window.addEventListener('resize', () => {
            if (this.active) this.refreshSpot();
        });
        document.addEventListener('keydown', (e) => {
            if (!this.active) return;
            if (e.key === 'Escape') this.close(true);
            else if (e.key === 'ArrowRight' || e.key === 'Enter') {
                if (document.activeElement?.tagName !== 'BUTTON') this.go(1);
            } else if (e.key === 'ArrowLeft') {
                this.go(-1);
            }
        });
    }

    get active() { return this.index >= 0; }
    get currentStep() { return this.index >= 0 ? STEPS[this.index] : null; }

    /** Tutorial startuje automatycznie tylko przy pierwszej wizycie, chyba że użytkownik zaznaczył „Pokazuj przy każdym starcie”. */
    static autoStart() {
        try {
            if (localStorage.getItem(ALWAYS_KEY) === '1') return true;
            return localStorage.getItem(SEEN_KEY) !== '1';
        } catch (_) {
            return true;
        }
    }

    static setAlwaysShow(on) {
        try {
            if (on) {
                localStorage.setItem(ALWAYS_KEY, '1');
                localStorage.removeItem(SEEN_KEY);
            } else {
                localStorage.removeItem(ALWAYS_KEY);
                localStorage.setItem(SEEN_KEY, '1');
            }
        } catch (_) {}
    }

    isCompactViewport() {
        return this.app?.isCompactViewport ? this.app.isCompactViewport() : window.matchMedia('(max-width: 768px)').matches;
    }

    build() {
        this.ring = document.createElement('div');
        this.ring.className = 'tour-ring';
        this.ring.hidden = true;

        this.el = document.createElement('aside');
        this.el.className = 'tour';
        this.el.setAttribute('role', 'dialog');
        this.el.setAttribute('aria-live', 'polite');
        this.el.hidden = true;
        this.el.innerHTML = `
            <span class="tour-arrow" aria-hidden="true"></span>
            <div class="tour-head">
                <span class="tour-act"></span>
                <span class="tour-kicker"></span>
            </div>
            <div class="tour-progress" aria-hidden="true"><span class="tour-progress-fill"></span></div>
            <h3 class="tour-title"></h3>
            <p class="tour-text"></p>
            <div class="tour-objective" hidden>
                <span class="tour-check" aria-hidden="true"></span>
                <span class="tour-obj-text"></span>
            </div>
            <label class="tour-auto"><input type="checkbox"><span class="tour-auto-box" aria-hidden="true"></span><span class="tour-auto-txt"></span></label>
            <div class="tour-foot">
                <div class="tour-dots" aria-hidden="true"></div>
                <div class="tour-actions">
                    <button type="button" class="tour-skip"></button>
                    <button type="button" class="tour-back"></button>
                    <button type="button" class="tour-next"></button>
                </div>
            </div>`;

        document.body.append(this.ring, this.el);
        this.q = (s) => this.el.querySelector(s);
        this.q('.tour-dots').innerHTML = STEPS.slice(1, -1).map(() => '<i></i>').join('');
        this.auto = this.q('.tour-auto input');
        this.auto.addEventListener('change', () => {
            this.userToggledAlways = true;
            Tour.setAlwaysShow(this.auto.checked);
        });
        this.q('.tour-skip').addEventListener('click', () => this.close(true));
        this.q('.tour-back').addEventListener('click', () => this.go(-1));
        this.q('.tour-next').addEventListener('click', () => this.go(1));
    }

    start() {
        clearTimeout(this.autoAdvanceTimer);
        this.completedStep = false;
        this.presetGhostPicked = false;
        this.userToggledAlways = false;
        this.index = 0;
        this.show();
    }

    go(delta) {
        clearTimeout(this.autoAdvanceTimer);
        const nextIdx = this.index + delta;
        if (nextIdx < 0) return;
        if (nextIdx >= STEPS.length) {
            this.close(true);
            return;
        }
        this.index = nextIdx;
        this.completedStep = false;
        this.presetGhostPicked = false;
        this.show();
    }

    finish() {
        this.close(true);
    }

    close(markSeen = true) {
        clearTimeout(this.autoAdvanceTimer);
        if (!this.active) return;
        this.index = -1;
        this.completedStep = false;
        this.presetGhostPicked = false;
        this.el.hidden = true;
        this.ring.hidden = true;
        if (markSeen) {
            try {
                if (localStorage.getItem(ALWAYS_KEY) !== '1') {
                    localStorage.setItem(SEEN_KEY, '1');
                }
            } catch (_) {}
        }
    }

    /** Wywoływane z app.js / BarBuilder.js przy akcjach użytkownika na scenie i w UI. */
    onAction(action, payload = {}) {
        if (!this.active) return;
        const step = STEPS[this.index];
        if (!step) return;

        // Krok 1: dynamiczne przełączenie podpowiedzi po wyborze presetu przed postawieniem
        if (step.id === 'preset' && action === 'preset_picked') {
            this.presetGhostPicked = true;
            this.updateTexts();
            this.place();
            return;
        }

        // Krok 5: postawienie ghosta pojedynczego modułu aktualizuje reflektor
        if (step.id === 'build_blocks' && action === 'ghost_changed') {
            this.place();
            return;
        }

        if (this.completedStep) return;

        let matched = false;
        switch (step.id) {
            case 'preset':
                matched = (action === 'preset_placed');
                break;
            case 'group_tools':
                matched = (action === 'arrow_move' && payload.mode === 'group') || (action === 'module_rotated');
                break;
            case 'subgroup':
                matched = (action === 'selection_level' && payload.mode === 'subgroup');
                break;
            case 'single':
                matched = (action === 'selection_level' && payload.mode === 'single');
                break;
            case 'build_blocks':
                matched = (action === 'single_module_placed');
                break;
            case 'graphics':
                matched = (action === 'branding_changed');
                break;
            case 'led':
                matched = (action === 'led_changed');
                break;
            case 'quote':
                matched = (action === 'quote_opened');
                break;
            default:
                break;
        }

        if (matched) {
            this.completeMissionAndAdvance();
        } else if (action === 'selection_level' || action === 'preset_placed') {
            // Zmiana zaznaczenia może ujawnić kontrolki (#prop-level-tabs) dla spotlightu
            this.place();
        }
    }

    completeMissionAndAdvance() {
        if (!this.active || this.completedStep) return;
        this.completedStep = true;
        const objBox = this.q('.tour-objective');
        objBox?.classList.add('is-done');
        const check = this.q('.tour-check');
        if (check) check.textContent = '✓';
        const objTxt = this.q('.tour-obj-text');
        if (objTxt) objTxt.textContent = t('tour_objective_done');

        clearTimeout(this.autoAdvanceTimer);
        const expectedIdx = this.index;
        this.autoAdvanceTimer = setTimeout(() => {
            if (!this.active || this.index !== expectedIdx) return;
            this.go(1);
        }, 720);
    }

    refreshSpot() {
        if (!this.active) return;
        this.updateTexts();
        this.place();
    }

    resolveSpotSelector(step) {
        const compact = this.isCompactViewport();
        const dockCollapsed = document.body.classList.contains('dock-collapsed');
        const touchMode = !!(this.app?.touchPlacementActive || compact || matchMedia('(pointer: coarse)').matches);
        const bb = this.app?.barBuilder;

        switch (step.id) {
            case 'preset':
                if (bb?.ghostModule && bb?.ghostIsPreset) {
                    return touchMode ? '#touch-place-confirm' : null;
                }
                return '#btn-presets-dropdown';
            case 'group_tools':
                return null;
            case 'subgroup':
            case 'single':
                return null;
            case 'build_blocks':
                if (bb?.ghostModule && !bb?.ghostIsPreset) {
                    return touchMode ? '#touch-place-confirm' : null;
                }
                return '#btn-presets-dropdown';
            case 'graphics': {
                if (document.getElementById('modal-catalog')?.classList.contains('visible')) return null;
                if (compact) {
                    if (document.body.dataset.mobileSheet === 'graphics') {
                        const catBtn = document.getElementById('btn-open-catalog');
                        return (catBtn && catBtn.getClientRects().length) ? '#btn-open-catalog' : '#panel-properties';
                    }
                    const mobBtn = document.getElementById('radial-btn-mobile-graphic');
                    const radial = document.getElementById('radial-action-menu');
                    if (radial?.classList.contains('visible') && mobBtn?.getClientRects().length) return '#radial-btn-mobile-graphic';
                    return null;
                }
                if (dockCollapsed) return '#btn-inspector-toggle';
                if (!bb?.selectedModule) return '#panel-properties';
                const catBtn = document.getElementById('btn-open-catalog');
                return (catBtn && catBtn.getClientRects().length) ? '#btn-open-catalog' : '#panel-properties';
            }
            case 'led':
                if (compact) {
                    if (document.body.dataset.mobileSheet === 'led') return '#prop-section-led';
                    const mobLed = document.getElementById('radial-btn-mobile-led');
                    const radial = document.getElementById('radial-action-menu');
                    if (radial?.classList.contains('visible') && mobLed?.getClientRects().length) return '#radial-btn-mobile-led';
                    return null;
                }
                if (dockCollapsed) return '#btn-inspector-toggle';
                if (!bb?.selectedModule) return '#panel-properties';
                return '#prop-section-led';
            case 'quote':
                if (document.getElementById('panel-summary')?.classList.contains('visible')) return null;
                return '#btn-open-quote';
            case 'done':
                return '#btn-open-tutorial';
            default:
                return null;
        }
    }

    updateTexts() {
        const s = STEPS[this.index];
        if (!s) return;
        const compact = this.isCompactViewport();
        const touchMode = !!(this.app?.touchPlacementActive || compact || matchMedia('(pointer: coarse)').matches);
        const dockCollapsed = document.body.classList.contains('dock-collapsed');
        const mobileStep = compact && ['group_tools', 'subgroup', 'single', 'build_blocks', 'graphics', 'led'].includes(s.id);
        const stepKey = `tour_${s.id}${mobileStep ? '_mobile' : ''}`;
        const isStep = s.stepNum >= 1 && s.id !== 'done';

        this.q('.tour-act').textContent = s.act ? t(s.act) : t('tour_badge_intro');
        this.q('.tour-kicker').textContent = isStep
            ? t('tour_step_of', { n: s.stepNum, total: TOTAL_STEPS })
            : (s.id === 'done' ? `${TOTAL_STEPS}/${TOTAL_STEPS}` : '');

        const pct = s.id === 'done' ? 100 : (s.stepNum > 0 ? Math.round((s.stepNum / TOTAL_STEPS) * 100) : 0);
        const fill = this.q('.tour-progress-fill');
        if (fill) fill.style.width = `${pct}%`;
        this.q('.tour-progress').hidden = (s.id === 'welcome');

        this.q('.tour-title').textContent = t(`${stepKey}_title`);

        let bodyHtml = t(`${stepKey}_text`);
        if (s.id === 'preset' && (this.presetGhostPicked || (this.app?.barBuilder?.ghostModule && this.app?.barBuilder?.ghostIsPreset))) {
            bodyHtml = t(touchMode ? 'tour_preset_place_touch_text' : 'tour_preset_place_text');
        }
        this.q('.tour-text').innerHTML = bodyHtml;

        const objBox = this.q('.tour-objective');
        if (isStep) {
            objBox.hidden = false;
            objBox.classList.toggle('is-done', this.completedStep);
            this.q('.tour-check').textContent = this.completedStep ? '✓' : '';
            if (!this.completedStep) {
                let objKey = `${stepKey}_obj`;
                if (s.id === 'preset' && (this.presetGhostPicked || (this.app?.barBuilder?.ghostModule && this.app?.barBuilder?.ghostIsPreset))) {
                    objKey = touchMode ? 'tour_preset_obj_place_touch' : 'tour_preset_obj_place';
                }
                this.q('.tour-obj-text').textContent = t(objKey);
            } else {
                this.q('.tour-obj-text').textContent = t('tour_objective_done');
            }
        } else {
            objBox.hidden = true;
        }
    }

    show() {
        const s = STEPS[this.index];
        if (!s) return;
        const wasHidden = this.el.hidden;
        if (wasHidden) this.el.classList.remove('tour-glide');

        // Przy kroku LED upewnij się, że sekcja jest widoczna w inspektorze
        if (s.id === 'led' && !document.body.classList.contains('dock-collapsed') && this.app?.barBuilder?.selectedModule) {
            document.getElementById('prop-section-led')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            setTimeout(() => { if (this.active && this.currentStep?.id === 'led') this.place(); }, 260);
        }

        this.updateTexts();

        const isWelcome = s.id === 'welcome';
        const isLast = s.id === 'done';

        this.q('.tour-auto').hidden = !(isWelcome || isLast);
        this.q('.tour-auto-txt').textContent = t('tour_auto');
        try { this.auto.checked = localStorage.getItem(ALWAYS_KEY) === '1'; } catch (_) { this.auto.checked = false; }

        this.q('.tour-skip').textContent = isWelcome ? t('tour_skip') : t('tour_close');
        this.q('.tour-skip').hidden = isLast;
        this.q('.tour-back').textContent = t('tour_back');
        this.q('.tour-back').hidden = this.index === 0;
        this.q('.tour-next').textContent = isLast
            ? t('tour_finish')
            : (isWelcome ? t('tour_start') : (s.id === 'build_blocks' ? t('tour_continue') : t('tour_skip_step')));

        // Kropki postępu dla kroków 1..8
        const stepIdx = s.stepNum - 1;
        this.el.querySelectorAll('.tour-dots i').forEach((d, i) => {
            const done = isLast || i < stepIdx || (i === stepIdx && this.completedStep);
            d.classList.toggle('done', done);
            d.classList.toggle('on', !isLast && i === stepIdx);
        });
        this.q('.tour-dots').hidden = isWelcome;

        this.el.hidden = false;
        this.el.dataset.step = s.id;
        this.el.classList.toggle('tour-is-welcome', isWelcome);

        requestAnimationFrame(() => {
            this.place();
            if (wasHidden) requestAnimationFrame(() => this.el.classList.add('tour-glide'));
            if (isWelcome || isLast) {
                this.q('.tour-next')?.focus({ preventScroll: true });
            }
        });
    }

    place() {
        const s = STEPS[this.index];
        if (!s || this.el.hidden) return;

        const el = this.el;
        el.style.maxHeight = '';
        el.style.overflowY = '';
        const arrow = this.q('.tour-arrow');
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const compact = this.isCompactViewport();
        const css = getComputedStyle(document.documentElement);
        const dockCollapsed = document.body.classList.contains('dock-collapsed');
        const dockW = compact || dockCollapsed ? 0 : (parseFloat(css.getPropertyValue('--dock-w')) || 312);
        const barH = parseFloat(css.getPropertyValue('--bar-h')) || 52;

        // Reflektor wokół elementu docelowego
        if (compact && (s.id === 'graphics' || s.id === 'led') && !document.body.dataset.mobileSheet) {
            this.app?.updateRadialMenuPosition?.();
        }
        const spotSel = this.resolveSpotSelector(s);
        const spotEl = spotSel ? document.querySelector(spotSel) : null;
        const r = spotEl && spotEl.getClientRects().length ? spotEl.getBoundingClientRect() : null;
        if (r && r.width > 0 && r.height > 0) {
            Object.assign(this.ring.style, {
                left: `${Math.max(2, r.left - 3)}px`,
                top: `${Math.max(2, r.top - 3)}px`,
                width: `${r.width + 6}px`,
                height: `${r.height + 6}px`
            });
            this.ring.hidden = false;
        } else {
            this.ring.hidden = true;
        }

        const margin = compact ? 8 : 16;
        if (s.id === 'welcome') {
            el.classList.remove('tour-hud-bottom');
            el.dataset.arrow = '';
            el.style.width = compact ? `${vw - 24}px` : '';
            const bw = el.offsetWidth;
            const bh = el.offsetHeight;
            const x = Math.max(margin, (vw - dockW - bw) / 2);
            const y = Math.max(margin, (vh - bh) / 2 - 14);
            el.style.left = `${Math.round(x)}px`;
            el.style.top = `${Math.round(y)}px`;
            return;
        }

        if (compact) {
            el.dataset.arrow = '';
            if (vw > vh && vw >= 640 && vh <= 520 && !document.body.dataset.mobileSheet) {
                const radial = document.querySelector('#radial-action-menu.visible');
                const radialLeft = radial?.getBoundingClientRect().left;
                const alignRight = !document.getElementById('touch-placement').hidden ||
                    (radialLeft != null && radialLeft < vw / 2);
                el.classList.remove('tour-hud-bottom');
                el.style.width = Math.min(340, Math.floor(vw * .39)) + 'px';
                el.style.left = (alignRight ? vw - el.offsetWidth - 8 : 8) + 'px';
                el.style.top = '60px';
                el.style.maxHeight = Math.max(100, vh - 126) + 'px';
                el.style.overflowY = 'auto';
                return;
            }
            el.style.width = `${vw - 16}px`;
            const bh = el.offsetHeight;
            const presetsOpen = !document.getElementById('presets-dropdown-menu')?.hidden;
            const sheetOpen = !!document.body.dataset.mobileSheet;
            const radialOpen = !!document.getElementById('radial-action-menu')?.classList.contains('visible');
            const placeBottom = !sheetOpen && (!presetsOpen && radialOpen && s.id !== 'build_blocks');
            el.classList.toggle('tour-hud-bottom', placeBottom);
            const y = placeBottom
                ? Math.max(52, vh - barH - bh - 10)
                : Math.max(60, barH);
            el.style.left = '8px';
            el.style.top = `${Math.round(y)}px`;
            return;
        }

        // Desktop: dymek przemieszcza się bezpośrednio obok elementu, o którym mówi krok
        el.classList.remove('tour-hud-bottom');
        el.style.width = '';
        const bw = el.offsetWidth;
        const bh = el.offsetHeight;
        let x, y, arrowSide = '', ax = 0;
        const ddMenu = document.getElementById('presets-dropdown-menu');
        const ddOpen = (s.id === 'preset' || s.id === 'build_blocks') && ddMenu && !ddMenu.hidden;
        const ghostActive = !!this.app?.barBuilder?.ghostModule;

        if (ddOpen) {
            const ddR = ddMenu.getBoundingClientRect();
            if (ddR.left - bw - 18 >= margin) {
                x = ddR.left - bw - 18;
                arrowSide = 'right';
            } else {
                x = Math.min(ddR.right + 16, Math.max(margin, vw - dockW - bw - margin));
                arrowSide = 'left';
            }
            y = Math.min(Math.max(ddR.top + 8, 58), vh - barH - bh - margin);
            ax = Math.min(Math.max((ddR.top + 28) - y, 28), bh - 28);
        } else if (s.side === 'bottom' && r && !ghostActive) {
            y = r.bottom + 14;
            x = Math.min(Math.max(r.left + r.width / 2 - bw / 2, margin), Math.max(margin, vw - dockW - bw - margin));
            arrowSide = 'top';
            ax = Math.min(Math.max((r.left + r.width / 2) - x, 28), bw - 28);
        } else if (s.side === 'top' && r) {
            const anchorEl = document.getElementById('btn-add-straight');
            const ar = (s.id === 'build_blocks' && anchorEl?.getClientRects().length) ? anchorEl.getBoundingClientRect() : r;
            y = Math.max(60, r.top - bh - 14);
            x = Math.min(Math.max(ar.left, margin), Math.max(margin, vw - dockW - bw - margin));
            arrowSide = 'bottom';
            ax = Math.min(Math.max((ar.left + ar.width / 2) - x, 28), bw - 28);
        } else if (s.side === 'left' && r) {
            x = Math.max(margin, r.left - bw - 18);
            y = Math.min(Math.max(r.top + r.height / 2 - bh / 2, 60), Math.max(60, vh - barH - bh - margin));
            arrowSide = 'right';
            ax = Math.min(Math.max((r.top + r.height / 2) - y, 28), bh - 28);
        } else {
            // 'scene' (oraz fallback gdy obiekt ghost jest aktywny na podłodze)
            x = margin;
            y = Math.max(62, vh - barH - bh - 16);
        }

        x = Math.min(Math.max(x, margin), Math.max(margin, vw - bw - margin));
        y = Math.min(Math.max(y, margin), Math.max(margin, vh - barH - bh - 10));
        el.style.left = `${Math.round(x)}px`;
        el.style.top = `${Math.round(y)}px`;
        el.dataset.arrow = arrowSide;
        if (arrow) {
            if (arrowSide === 'right' || arrowSide === 'left') {
                arrow.style.top = `${Math.round(ax - 8)}px`;
                arrow.style.left = '';
                arrow.style.bottom = '';
            } else if (arrowSide === 'top' || arrowSide === 'bottom') {
                arrow.style.left = `${Math.round(ax - 8)}px`;
                arrow.style.top = '';
            }
        }
    }
}
