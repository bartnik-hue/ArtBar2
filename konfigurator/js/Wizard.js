/**
 * Lekki zarządca UI konfiguratora Art Bar:
 * - zwijanie i rozwijanie prawego inspektora "Właściwości",
 * - obsługa menu "Więcej" i dropdownu "Gotowe układy",
 * - aktualizacja licznika na przycisku "Wycena".
 */
import { t } from './i18n.js?v=163';

export class Wizard {
    constructor(app) {
        this.app = app;
        this.current = 0;
        this.bindEvents();
    }

    initCoach() {}
    initHints() {}
    coachStep() { return 0; }
    refreshCoach() {}
    go() {}
    next() {}
    render() {}
    hidePanels() {
        document.getElementById('presets-dropdown-menu')?.setAttribute('hidden', '');
        document.getElementById('btn-presets-dropdown')?.setAttribute('aria-expanded', 'false');
    }

    toggleDock(force) {
        const collapsed = typeof force === 'boolean' ? force : !document.body.classList.contains('dock-collapsed');
        document.body.classList.toggle('dock-collapsed', collapsed);
        const btn = document.getElementById('btn-inspector-toggle');
        btn?.setAttribute('aria-expanded', String(!collapsed));
        btn?.setAttribute('aria-label', collapsed ? t('dock_expand') : t('dock_collapse'));
        this.app?.tour?.refreshSpot?.();
        const inspector = document.getElementById('panel-properties');
        const refresh = () => this.app?.tour?.refreshSpot?.();
        inspector?.addEventListener('transitionend', refresh, { once: true });
        setTimeout(refresh, 280);
    }

    bindEvents() {
        document.getElementById('btn-inspector-toggle')?.addEventListener('click', () => {
            if (this.app?.isCompactViewport?.() && document.body.dataset.mobileSheet) {
                this.app.closeMobilePropSheet();
                return;
            }
            this.toggleDock(true);
        });
        document.getElementById('btn-inspector-expand')?.addEventListener('click', () => this.toggleDock(false));

        // Na wąskich ekranach telefonów inspektor zaczyna zwinięty, aby nie zasłaniać sceny 3D
        const isCompact = this.app.isCompactViewport ? this.app.isCompactViewport() : window.matchMedia('(max-width: 768px)').matches;
        if (isCompact) {
            this.toggleDock(true);
        }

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
                this.hidePanels();
                this.app?.tour?.refreshSpot?.();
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

    updateStats(stats) {
        const badge = document.getElementById('quote-count-badge');
        if (badge && stats) {
            const count = this.app?.barBuilder?.modules?.length || 0;
            badge.textContent = String(count);
            badge.hidden = count === 0;
        }
    }

    markPreset(presetId) {
        document.querySelectorAll('.preset-card').forEach(c => c.classList.toggle('active', c.dataset.preset === presetId));
    }
}
