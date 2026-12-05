/**
 * Wymiary grafik do druku dla konfiguratora Art Bar.
 *
 * Wymiary paneli (cm) podane przez Art Bar:
 *  - front modułu prostego: 149 × 107,1
 *  - narożnik: 2 grafiki pod kątem prostym, każda 63 × 107,1
 *  - regał (obszar od blatu w górę): 149 × 131,2
 *
 * Moduł buduje "łopatologiczny" schemat cięcia grafiki na moduły dla każdego ciągu baru
 * i regałów, np. "1 bar + 1 narożnik + 6 barów" oraz "149 + 63 + 63 + 149 ... = 1220 cm".
 */

export const PANEL_CM = {
    bar: { w: 149, h: 107.1 },
    cornerArm: { w: 63, h: 107.1 },
    shelf: { w: 149, h: 131.2 }
};

const PRINT_DPI = 150;

export function cmToPx(cm, dpi = PRINT_DPI) {
    return Math.round((cm / 2.54) * dpi);
}

export function formatCm(value, lang = 'pl') {
    const rounded = Math.round(value * 10) / 10;
    const txt = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
    return lang === 'en' ? txt : txt.replace('.', ',');
}

function partFor(modelKey) {
    if (modelKey === 'BAR_STRAIGHT') return { type: 'bar', widths: [PANEL_CM.bar.w] };
    if (modelKey && modelKey.startsWith('BAR_CORNER')) return { type: 'corner', widths: [PANEL_CM.cornerArm.w, PANEL_CM.cornerArm.w] };
    if (modelKey === 'BACK_SHELF') return { type: 'shelf', widths: [PANEL_CM.shelf.w] };
    return null;
}

/**
 * Zwraca listę ciągów baru i ciągów regałów w kolejności, w jakiej grafika przechodzi przez moduły.
 */
export function computePrintSpec(brandingManager) {
    const result = { bars: [], shelves: [] };
    if (!brandingManager) return result;

    const barChains = brandingManager.detectBarChains() || [];
    barChains.forEach(chain => {
        const parts = chain.map(item => partFor(item.module.modelKey)).filter(Boolean);
        if (parts.length) result.bars.push(finishRun(parts, PANEL_CM.bar.h));
    });

    const shelfChains = brandingManager.detectShelfChains() || [];
    shelfChains.forEach(chain => {
        // Lodówka przerywa ciąg grafiki regałów - dzielimy na osobne odcinki
        let current = [];
        chain.forEach(item => {
            const part = item.isShelf ? partFor('BACK_SHELF') : null;
            if (part) {
                current.push(part);
            } else if (current.length) {
                result.shelves.push(finishRun(current, PANEL_CM.shelf.h));
                current = [];
            }
        });
        if (current.length) result.shelves.push(finishRun(current, PANEL_CM.shelf.h));
    });

    return result;
}

function finishRun(parts, height) {
    const widths = parts.flatMap(p => p.widths);
    const total = widths.reduce((a, b) => a + b, 0);
    return { parts, widths, total, height };
}

function plural(n, forms) {
    // forms: [1, 2-4, 5+]
    if (n === 1) return forms[0];
    const mod10 = n % 10, mod100 = n % 100;
    if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return forms[1];
    return forms[2];
}

const NAMES = {
    pl: {
        bar: ['bar', 'bary', 'barów'],
        corner: ['narożnik', 'narożniki', 'narożników'],
        shelf: ['regał', 'regały', 'regałów']
    },
    en: {
        bar: ['bar', 'bars', 'bars'],
        corner: ['corner', 'corners', 'corners'],
        shelf: ['shelf', 'shelves', 'shelves']
    }
};

/** "1 bar + 1 narożnik + 6 barów + 1 narożnik + 1 bar" */
export function describeSequence(parts, lang = 'pl') {
    const names = NAMES[lang] || NAMES.pl;
    const groups = [];
    parts.forEach(p => {
        const last = groups[groups.length - 1];
        if (last && last.type === p.type) last.count++;
        else groups.push({ type: p.type, count: 1 });
    });
    return groups.map(g => `${g.count} ${plural(g.count, names[g.type])}`).join(' + ');
}

function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

/** HTML do panelu Podsumowanie i wydruku zestawienia. */
export function renderPrintSpecHTML(spec, lang = 'pl') {
    const en = lang === 'en';
    const f = v => formatCm(v, lang);
    const dpiNote = en ? `at ${PRINT_DPI} dpi` : `przy ${PRINT_DPI} dpi`;
    const panelRows = `
        <ul class="print-spec-panels">
            <li><strong>${en ? 'Straight bar front' : 'Front modułu prostego'}:</strong> ${f(PANEL_CM.bar.w)} × ${f(PANEL_CM.bar.h)} cm <span class="print-spec-px">(${cmToPx(PANEL_CM.bar.w)} × ${cmToPx(PANEL_CM.bar.h)} px ${dpiNote})</span></li>
            <li><strong>${en ? 'Corner' : 'Narożnik'}:</strong> ${en ? '2 graphics at a right angle, each' : '2 grafiki pod kątem prostym, każda'} ${f(PANEL_CM.cornerArm.w)} × ${f(PANEL_CM.cornerArm.h)} cm <span class="print-spec-px">(${cmToPx(PANEL_CM.cornerArm.w)} × ${cmToPx(PANEL_CM.cornerArm.h)} px)</span></li>
            <li><strong>${en ? 'Back shelf (above the counter)' : 'Regał (od blatu w górę)'}:</strong> ${f(PANEL_CM.shelf.w)} × ${f(PANEL_CM.shelf.h)} cm <span class="print-spec-px">(${cmToPx(PANEL_CM.shelf.w)} × ${cmToPx(PANEL_CM.shelf.h)} px)</span></li>
        </ul>`;

    const runHtml = (run, idx, label) => `
        <div class="print-spec-run">
            <div class="print-spec-run-title">${esc(label)} ${idx + 1}: ${esc(describeSequence(run.parts, lang))}</div>
            <div class="print-spec-formula">${run.widths.map(w => f(w)).join(' + ')} = <strong>${f(run.total)} cm</strong> × ${f(run.height)} cm</div>
            <div class="print-spec-px">${en ? 'Whole strip' : 'Cały pas'}: ${cmToPx(run.total)} × ${cmToPx(run.height)} px ${dpiNote} · ${run.widths.length} ${en ? (run.widths.length === 1 ? 'print panel' : 'print panels') : plural(run.widths.length, ['panel', 'panele', 'paneli']) + ' do druku'}</div>
        </div>`;

    const bars = spec.bars.map((r, i) => runHtml(r, i, en ? 'Bar run' : 'Ciąg baru')).join('');
    const shelves = spec.shelves.map((r, i) => runHtml(r, i, en ? 'Shelf run' : 'Ciąg regałów')).join('');
    const empty = (!bars && !shelves)
        ? `<div class="print-spec-empty">${en ? 'Add bar modules to see the cutting plan.' : 'Dodaj moduły baru, aby zobaczyć plan cięcia grafiki.'}</div>` : '';

    return `${panelRows}${bars}${shelves}${empty}
        <div class="print-spec-hint">${en
            ? 'Cut the graphic left to right in the order above. Corners need two separate graphics.'
            : 'Grafikę tnij od lewej do prawej w kolejności z listy. Narożnik to dwie osobne grafiki.'}</div>`;
}

/** Krótki opis wymiaru dla grafiki wgrywanej na pojedynczy moduł. */
export function moduleGraphicSpecText(modelKey, lang = 'pl') {
    const en = lang === 'en';
    const f = v => formatCm(v, lang);
    if (modelKey === 'BAR_STRAIGHT') {
        return `${en ? 'Required' : 'Wymagany format'}: JPG/PNG, ${f(PANEL_CM.bar.w)} × ${f(PANEL_CM.bar.h)} cm (${cmToPx(PANEL_CM.bar.w)} × ${cmToPx(PANEL_CM.bar.h)} px ${en ? 'at' : 'przy'} ${PRINT_DPI} dpi).`;
    }
    if (modelKey && modelKey.startsWith('BAR_CORNER')) {
        const w = PANEL_CM.cornerArm.w * 2;
        return `${en ? 'Required' : 'Wymagany format'}: JPG/PNG, ${en ? 'one image for both arms' : 'jeden obraz na oba ramiona'} ${f(w)} × ${f(PANEL_CM.cornerArm.h)} cm (${cmToPx(w)} × ${cmToPx(PANEL_CM.cornerArm.h)} px). ${en ? 'For print it is cut into 2 × 63 cm.' : 'Do druku dzielony na 2 × 63 cm.'}`;
    }
    if (modelKey === 'BACK_SHELF') {
        return `${en ? 'Required' : 'Wymagany format'}: JPG/PNG, ${f(PANEL_CM.shelf.w)} × ${f(PANEL_CM.shelf.h)} cm (${cmToPx(PANEL_CM.shelf.w)} × ${cmToPx(PANEL_CM.shelf.h)} px ${en ? 'at' : 'przy'} ${PRINT_DPI} dpi), ${en ? 'stretched to the shelf back panel' : 'rozciągnięta na plecy regału'}.`;
    }
    return '';
}
