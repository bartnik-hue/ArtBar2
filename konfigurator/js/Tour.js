/**
 * Tour: złoty dymek-przewodnik. Krok po kroku opowiada, co zrobić w danym dziale konfiguratora.
 * Uruchamia go przycisk „Tutorial” obok „Pomoc”; przy pierwszej wizycie startuje sam.
 */
import { t } from './i18n.js?v=152';

const SEEN_KEY = 'artbar_tour_off';

// side: left | top | bottom | scene | center; spot: element podświetlany złotą ramką; tab: zakładka kroku do aktywacji
const STEPS = [
    { id: 'welcome', tab: null, spot: null, side: 'center' },
    { id: 'layouts', tab: 0, spot: '#panel-presets', side: 'left' },
    { id: 'place', tab: 0, spot: null, side: 'scene' },
    { id: 'add', tab: 0, spot: '.bottom-controls', side: 'top' },
    { id: 'edit', tab: 0, spot: null, side: 'scene' },
    { id: 'graphics', tab: 1, spot: '#panel-branding', side: 'left' },
    { id: 'led', tab: 2, spot: '#panel-led', side: 'left' },
    { id: 'send', tab: 3, spot: '#panel-summary', side: 'left' },
    { id: 'done', tab: null, spot: '#btn-open-tutorial', side: 'bottom' }
];

export class Tour {
    constructor(app) {
        this.app = app;
        this.index = -1;
        this.startTab = 0;
        this.build();
        document.getElementById('btn-open-tutorial')?.addEventListener('click', () => this.start());
        window.addEventListener('resize', () => this.active && this.place());
        document.addEventListener('keydown', (e) => {
            if (!this.active) return;
            if (e.key === 'Escape') this.close(true);
            else if (e.key === 'ArrowRight' || e.key === 'Enter') { if (document.activeElement?.tagName !== 'BUTTON') this.go(1); }
            else if (e.key === 'ArrowLeft') this.go(-1);
        });
    }

    get active() { return this.index >= 0; }

    /**
     * Samouczek reaguje na działania użytkownika: wybór układu przenosi do kroku „Postaw go na scenie”,
     * a postawienie układu do kroku „Dostaw własne elementy”. Dalej przechodzi się przyciskiem „Dalej”.
     */
    onAction(action) {
        if (!this.active) return;
        const id = STEPS[this.index]?.id;
        const next = { layouts: 'place', place: 'add' }[action];
        if (!next) return;
        // Wybór układu działa także z kroku powitania; postawienie układu przeskakuje też krok „Postaw go”, jeśli ktoś był szybszy
        const from = action === 'layouts' ? ['welcome', 'layouts'] : ['welcome', 'layouts', 'place'];
        if (!from.includes(id)) return;
        clearTimeout(this.autoT);
        this.autoT = setTimeout(() => {
            const i = STEPS.findIndex(s => s.id === next);
            if (this.active && i > this.index) { this.index = i; this.show(); }
        }, action === 'place' ? 450 : 150);
    }

    /** Tutorial startuje domyślnie przy każdym wejściu, dopóki użytkownik nie odznaczy „Pokazuj przy starcie”. */
    static autoStart() { try { return localStorage.getItem(SEEN_KEY) !== '1'; } catch (_) { return true; } }
    static setAutoStart(on) { try { if (on) localStorage.removeItem(SEEN_KEY); else localStorage.setItem(SEEN_KEY, '1'); } catch (_) {} }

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
            <div class="tour-kicker"></div>
            <h3 class="tour-title"></h3>
            <p class="tour-text"></p>
            <label class="tour-auto"><input type="checkbox" checked><span class="tour-auto-box" aria-hidden="true"></span><span class="tour-auto-txt"></span></label>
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
        this.q('.tour-dots').innerHTML = STEPS.map(() => '<i></i>').join('');
        this.auto = this.q('.tour-auto input');
        this.auto.addEventListener('change', () => Tour.setAutoStart(this.auto.checked));
        this.q('.tour-skip').addEventListener('click', () => this.close(true));
        this.q('.tour-back').addEventListener('click', () => this.go(-1));
        this.q('.tour-next').addEventListener('click', () => this.go(1));
    }

    start() {
        this.startTab = this.app.wizard?.current ?? 0;
        this.index = 0;
        this.show();
    }

    go(d) {
        const n = this.index + d;
        if (n < 0) return;
        if (n >= STEPS.length) { this.close(true); return; }
        this.index = n;
        this.show();
    }

    close(mark) {
        if (!this.active) return;
        this.index = -1;
        this.el.hidden = true;
        this.ring.hidden = true;
        document.querySelectorAll('.wizard-step.tour-lit').forEach(b => b.classList.remove('tour-lit'));
        const w = this.app.wizard;
        if (w && w.current !== this.startTab) w.go(this.startTab);
    }

    show() {
        const s = STEPS[this.index];
        const w = this.app.wizard;
        if (s.tab != null && w && w.current !== s.tab) w.go(s.tab);
        const key = `tour_${s.id}`;
        this.q('.tour-kicker').textContent = t('tour_step_of', { n: this.index + 1, total: STEPS.length });
        this.q('.tour-title').textContent = t(`${key}_title`);
        const touchPlacement = s.id === 'place' && (this.app.touchPlacementActive || matchMedia('(pointer: coarse)').matches);
        this.q('.tour-text').innerHTML = t(touchPlacement ? 'tour_place_touch_text' : `${key}_text`);
        const last = this.index === STEPS.length - 1;
        this.q('.tour-auto-txt').textContent = t('tour_auto');
        this.auto.checked = Tour.autoStart();
        this.q('.tour-skip').textContent = t('tour_skip');
        this.q('.tour-skip').hidden = last;
        this.q('.tour-back').textContent = t('tour_back');
        this.q('.tour-back').hidden = this.index === 0;
        this.q('.tour-next').textContent = last ? t('tour_finish') : (this.index === 0 ? t('tour_start') : t('tour_next'));
        this.el.querySelectorAll('.tour-dots i').forEach((d, i) => {
            d.classList.toggle('on', i === this.index);
            d.classList.toggle('done', i < this.index);
        });
        document.querySelectorAll('.wizard-step.tour-lit').forEach(b => b.classList.remove('tour-lit'));
        if (s.tab != null && s.spot && s.spot.startsWith('#panel')) {
            document.querySelector(`.wizard-step[data-step="${s.tab}"]`)?.classList.add('tour-lit');
        }
        this.el.hidden = false;
        this.el.dataset.side = s.side;
        // Panel pojawia się po przełączeniu kroku; ustawiamy dymek po przeliczeniu układu
        requestAnimationFrame(() => { this.place(); this.q('.tour-next').focus({ preventScroll: true }); });
    }

    place() {
        const s = STEPS[this.index];
        if (!s) return;
        const el = this.el, arrow = this.q('.tour-arrow');
        const vw = window.innerWidth, vh = window.innerHeight;
        const mobile = vw <= 768 || (matchMedia('(pointer: coarse)').matches && vh <= 520);
        const css = getComputedStyle(document.documentElement);
        const dockW = mobile ? 0 : (parseFloat(css.getPropertyValue('--dock-w')) || 0);
        const barH = parseFloat(css.getPropertyValue('--bar-h')) || 56;
        const spotEl = s.spot ? document.querySelector(s.spot) : null;
        const r = spotEl && spotEl.getClientRects().length ? spotEl.getBoundingClientRect() : null;
        if (r) {
            Object.assign(this.ring.style, { left: `${r.left + 3}px`, top: `${r.top + 3}px`, width: `${r.width - 6}px`, height: `${r.height - 6}px` });
            this.ring.hidden = false;
        } else this.ring.hidden = true;

        const bw = el.offsetWidth, bh = el.offsetHeight;
        const m = 14;
        let x, y, arrowSide = null, ax = 0;
        if (mobile) {
            x = 12; el.style.width = `${vw - 24}px`;
            y = s.side === 'top' ? Math.max(60, (r ? r.top : vh) - el.offsetHeight - 12) : 96;
            if (s.side === 'center') y = Math.max(60, (vh - bh) / 2 - 40);
        } else {
            el.style.width = '';
            if (s.side === 'center') { x = (vw - dockW - bw) / 2; y = (vh - bh) / 2 - 20; }
            else if (s.side === 'scene') { x = (vw - dockW - bw) / 2; y = vh - barH - bh - 28; }
            else if (s.side === 'left' && r) {
                x = r.left - bw - 18; y = Math.min(Math.max(r.top + 70, 64), vh - barH - bh - 12);
                arrowSide = 'right'; ax = Math.min(Math.max(70 - (y - (r.top + 70)) , 26), bh - 26);
                ax = Math.min(Math.max((r.top + 24) - y + 0, 26), bh - 26);
            } else if (s.side === 'top' && r) {
                x = Math.min(Math.max(r.left + 60, m), vw - bw - m); y = r.top - bh - 18;
                arrowSide = 'bottom'; ax = 60;
            } else if (s.side === 'bottom' && r) {
                x = Math.min(Math.max(r.left + r.width / 2 - bw + 40, m), vw - bw - m); y = r.bottom + 16;
                arrowSide = 'top'; ax = Math.min(Math.max(r.left + r.width / 2 - x, 24), bw - 24);
            } else { x = (vw - dockW - bw) / 2; y = (vh - bh) / 2; }
        }
        x = Math.min(Math.max(x, m), Math.max(m, vw - bw - m));
        y = Math.min(Math.max(y, m), Math.max(m, vh - bh - m));
        el.style.left = `${x}px`; el.style.top = `${y}px`;
        el.dataset.arrow = mobile ? '' : (arrowSide || '');
        if (arrowSide === 'right') { arrow.style.top = `${ax - 9}px`; arrow.style.left = ''; }
        else if (arrowSide === 'bottom' || arrowSide === 'top') { arrow.style.left = `${ax - 9}px`; arrow.style.top = ''; }
    }
}
