/**
 * Kreator "krok po kroku" konfiguratora Art Bar.
 *
 * Zakładki docka po prawej (na całą wysokość okna):
 * 1. Układy  -> gotowe układy; stawianie i edycja prowadzi karta-tutorial (coach) na scenie
 * 2. Grafiki -> panel Branding (front basic, kolor, grafika, logo) dla baru, układu i modułu
 * 3. LED     -> panel LED
 * 4. Wyślij  -> panel Podsumowanie, przycisk "Wyślij do wyceny" otwiera formularz
 *
 * Kreator nie zmienia logiki konfiguratora: otwiera istniejące panele boczne
 * i dokłada do nich wspólną stopkę z przyciskami Wstecz / Dalej.
 */
import { t } from './i18n.js?v=148';

const STEPS = [
    { panel: 'panel-presets',  hint: 'wiz_hint_layout' },
    { panel: 'panel-branding', hint: 'wiz_hint_fronts' },
    { panel: 'panel-led',      hint: 'wiz_hint_led' },
    { panel: 'panel-summary',  hint: 'wiz_hint_send' }
];

export class Wizard {
    constructor(app) {
        this.app = app;
        this.current = 0;
        this.visited = new Set([0]);
        this.footer = document.getElementById('wizard-footer');
        this.stepButtons = Array.from(document.querySelectorAll('.wizard-step'));
        this.coachEl = document.getElementById('coach');
        this.coachStage = -1;
        this.bindEvents();
        this.initHints();
        this.initCoach();
    }

    // ── Karta-tutorial (krok „Układy”) ─────────────────────────────────
    coachSeen() { try { return localStorage.getItem('artbar_coach_done') === '1'; } catch (_) { return false; } }
    setCoachSeen(v) { try { localStorage.setItem('artbar_coach_done', v ? '1' : '0'); } catch (_) {} }

    initCoach() {
        this.coachActive = !this.coachSeen();
        document.getElementById('coach-close')?.addEventListener('click', () => {
            this.coachActive = false;
            this.setCoachSeen(true);
            this.refreshCoach();
        });
        document.getElementById('btn-show-coach')?.addEventListener('click', () => {
            this.coachActive = true;
            this.setCoachSeen(false);
            this.go(0);
            this.refreshCoach();
        });
        document.getElementById('btn-dock-toggle')?.addEventListener('click', () => this.toggleDock());
    }

    toggleDock(force) {
        const collapsed = typeof force === 'boolean' ? force : !document.body.classList.contains('dock-collapsed');
        document.body.classList.toggle('dock-collapsed', collapsed);
        const btn = document.getElementById('btn-dock-toggle');
        btn?.setAttribute('aria-expanded', String(!collapsed));
        btn?.setAttribute('aria-label', collapsed ? t('dock_expand') : t('dock_collapse'));
    }

    /** Na którym podkroku tutorialu jest klient (liczone ze stanu sceny). */
    coachStep() {
        const bb = this.app.barBuilder;
        if (!bb) return 0;
        if (bb.ghostModule) return 1;
        if (!bb.modules.length) return 0;
        return bb.selectedModule ? 3 : 2;
    }

    refreshCoach() {
        const el = this.coachEl;
        if (!el) return;
        const show = this.coachActive && this.current === 0 && !document.body.classList.contains('dock-collapsed') && !this.app.touchPlacementActive;
        el.hidden = !show;
        const bar = document.querySelector('.bottom-controls');
        if (!show) { bar?.classList.remove('wizard-highlight'); return; }
        const n = this.coachStep();
        el.dataset.stage = String(n);
        document.getElementById('coach-title').textContent = t(`coach_${n}_title`);
        const touchCoach = n === 1 && (this.app.touchPlacementActive || window.matchMedia('(pointer: coarse)').matches);
        document.getElementById('coach-text').textContent = t(touchCoach ? 'coach_1_touch_text' : `coach_${n}_text`);
        el.querySelectorAll('#coach-dots i').forEach((d, i) => {
            d.classList.toggle('on', i === n);
            d.classList.toggle('done', i < n);
        });
        // Dolny pasek jest podświetlony tylko wtedy, gdy mowa o pojedynczych elementach
        bar?.classList.toggle('wizard-highlight', n === 3);
    }

    /** Złote podpowiedzi: zamykane krzyżykiem, pamiętane do końca sesji przeglądarki. */
    initHints() {
        const key = id => `artbar_hint_closed_${id}`;
        const closed = id => { try { return sessionStorage.getItem(key(id)) === '1'; } catch (_) { return false; } };
        document.querySelectorAll('.gold-hint[data-hint]').forEach(el => {
            const id = el.dataset.hint;
            if (closed(id)) el.classList.add('is-dismissed');
            el.querySelector('.gold-hint-close')?.addEventListener('click', () => {
                el.classList.add('is-dismissed');
                try { sessionStorage.setItem(key(id), '1'); } catch (_) {}
            });
        });
    }

    bindEvents() {
        this.stepButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.app.barBuilder?.ghostModule) this.app.barBuilder.cancelGhost();
                this.go(Number(btn.dataset.step));
            });
        });
        document.getElementById('btn-wizard-prev')?.addEventListener('click', () => {
            if (this.app.barBuilder?.ghostModule) this.app.barBuilder.cancelGhost();
            this.go(this.current - 1);
        });
        document.getElementById('btn-wizard-next')?.addEventListener('click', () => {
            if (this.app.barBuilder?.ghostModule) this.app.barBuilder.cancelGhost();
            this.next();
        });

        // Przyciski "+ moduł" w kroku 2 uruchamiają te same akcje co dolny pasek
        document.querySelectorAll('.wizard-add-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById(btn.dataset.add)?.click();
                // Na telefonie panel zasłania scenę: chowamy go, żeby można było postawić moduł
                const compact = this.app.isCompactViewport ? this.app.isCompactViewport() : window.matchMedia('(max-width: 768px)').matches;
                if (compact) this.hidePanels();
            });
        });

        // Menu "Więcej"
        const moreBtn = document.getElementById('btn-more-menu');
        const moreMenu = document.getElementById('more-menu');
        if (moreBtn && moreMenu) {
            const close = () => {
                moreMenu.classList.remove('open');
                moreBtn.setAttribute('aria-expanded', 'false');
            };
            moreBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const willOpen = !moreMenu.classList.contains('open');
                if (willOpen) {
                    const r = moreBtn.getBoundingClientRect();
                    moreMenu.style.top = `${Math.round(r.bottom + 6)}px`;
                    moreMenu.style.right = `${Math.max(8, Math.round(window.innerWidth - r.right))}px`;
                }
                moreMenu.classList.toggle('open', willOpen);
                moreBtn.setAttribute('aria-expanded', String(willOpen));
            });
            moreMenu.addEventListener('click', () => close());
            document.addEventListener('click', (e) => {
                if (!moreMenu.contains(e.target) && e.target !== moreBtn) close();
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && moreMenu.classList.contains('open')) {
                    close();
                    moreBtn.focus();
                }
            });
            window.addEventListener('resize', close);
        }
    }

    hidePanels() {
        document.querySelectorAll('.side-panel').forEach(p => (p.style.display = 'none'));
        document.querySelectorAll('.top-actions .btn-tool').forEach(b => b.classList.remove('active'));
    }

    go(index, { keepHelp = false } = {}) {
        if (index < 0 || index >= STEPS.length) return;
        this.current = index;
        this.visited.add(index);
        const step = STEPS[index];

        this.hidePanels();
        if (!keepHelp) {
            document.getElementById('modal-help')?.classList.remove('visible');
            document.getElementById('btn-open-help')?.classList.remove('active');
        }
        const panel = document.getElementById(step.panel);
        if (panel) {
            panel.style.display = 'flex';
            if (this.footer && this.footer.parentElement !== panel) panel.appendChild(this.footer);
            const content = panel.querySelector('.panel-content');
            if (content) content.scrollTop = 0;
        }

        if (document.body.classList.contains('dock-collapsed')) this.toggleDock(false);
        this.render();
        this.refreshCoach();
    }

    next() {
        if (this.current < STEPS.length - 1) {
            if (this.current === 0 && this.coachActive && this.app.barBuilder?.modules.length) this.setCoachSeen(true);
            this.go(this.current + 1);
        } else if (typeof this.app.openSaveAndSendModal === 'function') {
            this.app.openSaveAndSendModal();
        }
    }

    /** Odświeża stan przycisków (także po zmianie języka). */
    render() {
        this.stepButtons.forEach((btn, i) => {
            const active = i === this.current;
            btn.classList.toggle('active', active);
            btn.classList.toggle('done', !active && this.visited.has(i));
            if (active) btn.setAttribute('aria-current', 'step');
            else btn.removeAttribute('aria-current');
        });
        const hint = document.getElementById('wizard-footer-hint');
        if (hint) hint.textContent = `${t('wiz_step_counter', { n: this.current + 1, total: STEPS.length })} ${t(STEPS[this.current].hint)}`;
        const prev = document.getElementById('btn-wizard-prev');
        if (prev) prev.style.visibility = this.current === 0 ? 'hidden' : 'visible';
        document.querySelectorAll('.gold-hint-close').forEach(b => b.setAttribute('aria-label', t('hint_close')));
        const nextTxt = document.getElementById('btn-wizard-next-txt');
        if (nextTxt) nextTxt.textContent = this.current === STEPS.length - 1 ? t('wiz_send') : t('wiz_next');
    }

    /** Licznik długości frontu i zestawienie modułów w kroku 2. */
    updateStats(stats) {
        const lang = this.app.currentLang;
        const len = stats.totalFrontMeters.toFixed(1);
        const lenEl = document.getElementById('wizard-length-val');
        if (lenEl) lenEl.textContent = `${lang === 'en' ? len : len.replace('.', ',')} m`;

        const counts = document.getElementById('wizard-counts');
        if (counts) {
            const fridges = (stats.BACK_FRIDGE || 0) + (stats.BACK_FRIDGE_SLIM || 0);
            counts.innerHTML = `
                <span>${t('hud_bar_straight')}: <strong>${stats.BAR_STRAIGHT}</strong></span>
                <span>${t('hud_bar_corner')}: <strong>${stats.BAR_CORNER}</strong></span>
                <span>${t('hud_back_shelf')}: <strong>${stats.BACK_SHELF}</strong></span>
                <span>${t('wiz_fridges')}: <strong>${fridges}</strong></span>
                <span class="wizard-counts-total">${t('summary_total_length')} <strong>${lang === 'en' ? len : len.replace('.', ',')} m</strong></span>`;
        }
    }

    markPreset(presetId) {
        document.querySelectorAll('.preset-card').forEach(c => c.classList.toggle('active', c.dataset.preset === presetId));
    }
}
