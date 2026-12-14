/**
 * Wymiary grafik do druku dla konfiguratora Art Bar.
 *
 * Wymiary paneli (cm) podane przez Art Bar:
 *  - front modułu prostego: 149 × 107,1
 *  - narożnik: 2 grafiki pod kątem prostym, każda 63 × 107,1
 *  - regał (obszar od blatu w górę): 149 × 131,2
 *
 * Moduł buduje "łopatologiczny" schemat cięcia grafiki na moduły dla każdego ciągu baru
 * i regałów. Numery paneli są wspólne dla zestawienia i rzutu technicznego.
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

/** Proporcje boków jako "szerokość : wysokość", np. "1,39 : 1" (wysokość = 1). */
export function formatRatio(width, height, lang = 'pl') {
    const r = Math.round((width / height) * 100) / 100;
    const txt = r.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
    return `${lang === 'en' ? txt : txt.replace('.', ',')} : 1`;
}

/**
 * Zwraca listę ciągów baru i ciągów regałów w kolejności, w jakiej grafika przechodzi przez moduły.
 */
export function computePrintSpec(brandingManager) {
    const result = { bars: [], shelves: [] };
    if (!brandingManager) return result;

    let panelNumber = 0;
    // Ciąg do druku = ścianki o jednej grafice. Bok z własną grafiką (albo połączone boki) to osobny ciąg.
    const finishRun = (panels, height) => {
        const parts = [];
        panels.forEach(panel => {
            const type = panel.corner ? 'corner' : panel.module.modelKey === 'BACK_SHELF' ? 'shelf' : 'bar';
            const last = parts[parts.length - 1];
            if (!last || last.moduleId !== panel.module.id) parts.push({ type, moduleId: panel.module.id, isReversed: panel.isReversed });
        });
        const out = panels.map(panel => ({
            moduleId: panel.module.id, side: panel.side, isReversed: panel.isReversed, width: panel.printWidth,
            label: `P${String(++panelNumber).padStart(2, '0')}`
        }));
        const sides = [...new Set(panels.map(panel => panel.sideRef?.letter).filter(Boolean))];
        const total = out.reduce((sum, panel) => sum + panel.width, 0);
        return { parts, panels: out, total, height, sides };
    };
    const zoneOf = panel => panel.sideRef?.zone ? panel.sideRef.zone.head : null;

    const layout = brandingManager.computeFrontLayout();
    layout.barFrames.forEach(frame => {
        let panels = frame.panels;
        if (!panels.length) return;
        if (frame.chain.closed) {
            // Ciąg do druku nie przechodzi przez punkt startowy obwodu, gdy obwód ma kilka stref.
            const boundary = panels.findIndex((panel, i) => zoneOf(panel) !== zoneOf(panels[(i + panels.length - 1) % panels.length]));
            if (boundary > 0) panels = panels.slice(boundary).concat(panels.slice(0, boundary));
        }
        let run = [];
        panels.forEach(panel => {
            if (run.length && zoneOf(run[0]) !== zoneOf(panel)) {
                result.bars.push(finishRun(run, PANEL_CM.bar.h));
                run = [];
            }
            run.push(panel);
        });
        if (run.length) result.bars.push(finishRun(run, PANEL_CM.bar.h));
    });
    // Lodówka przerywa ciąg grafiki regałów: każdy ciąg regałów to osobny bok.
    layout.shelfFrames.forEach(frame => result.shelves.push(finishRun(frame.panels, PANEL_CM.shelf.h)));

    return result;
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
function describeSequence(parts, lang) {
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

    const sidesText = run => !run.sides?.length ? '' : ` · ${en ? (run.sides.length > 1 ? 'sides' : 'side') : (run.sides.length > 1 ? 'boki' : 'bok')} ${run.sides.join(', ')}`;
    const runHtml = (run, idx, label) => {
        const count = run.panels.length;
        const first = run.panels[0].label;
        const last = run.panels[count - 1].label;
        const order = count > 1 ? `${first} → ${last}` : first;
        const panels = run.panels.map(panel => `<li data-print-panel="${panel.label}"><strong>${panel.label}</strong> ${f(panel.width)} cm</li>`).join('');
        return `
        <div class="print-spec-run">
            <div class="print-spec-run-title">${esc(label)} ${idx + 1}${sidesText(run)}: ${esc(describeSequence(run.parts, lang))}</div>
            <div class="print-spec-direction">${en ? 'Start and cutting direction' : 'Początek i kierunek cięcia'}: <strong>${order}</strong></div>
            <ol class="print-spec-order" role="list">${panels}</ol>
            <div>${en ? 'Whole strip' : 'Cały pas'}: <strong>${f(run.total)} × ${f(run.height)} cm</strong></div>
            <div class="print-spec-px">${cmToPx(run.total)} × ${cmToPx(run.height)} px ${dpiNote} · ${count} ${en ? (count === 1 ? 'print panel' : 'print panels') : plural(count, ['panel', 'panele', 'paneli']) + ' do druku'}</div>
        </div>`;
    };

    const bars = spec.bars.map((r, i) => runHtml(r, i, en ? 'Bar run' : 'Ciąg baru')).join('');
    const shelves = spec.shelves.map((r, i) => runHtml(r, i, en ? 'Shelf run' : 'Ciąg regałów')).join('');
    const empty = (!bars && !shelves)
        ? `<div class="print-spec-empty">${en ? 'Add bar modules to see the cutting plan.' : 'Dodaj moduły baru, aby zobaczyć plan cięcia grafiki.'}</div>` : '';

    const hint = bars || shelves ? `<div class="print-spec-hint">${en
        ? 'Widths are listed in cutting order. All panels in each run share the height of the strip. Panel numbers match the technical drawing.'
        : 'Szerokości podano w kolejności cięcia. Wszystkie panele w danym ciągu mają wysokość całego pasa. Numery odpowiadają oznaczeniom na rzucie.'}</div>` : '';
    return `${panelRows}${bars}${shelves}${empty}${hint}`;
}

/** Wymiary plików widoczne przed wgraniem grafiki panoramicznej. */
export function renderPanoramaGraphicSpecHTML(spec, lang = 'pl', { moduleIds, mode, showPreviewNote = true } = {}) {
    const en = lang === 'en';
    const inScope = part => !moduleIds || moduleIds.has(part.moduleId);
    const runSizes = (runs, name) => runs.flatMap((run, index) => {
        const panels = run.panels.filter(inScope);
        if (!panels.length) return [];
        const sides = run.sides?.length ? ` (${run.sides.join(', ')})` : '';
        return [{ name: `${name} ${index + 1}${sides}`, width: panels.reduce((sum, p) => sum + p.width, 0), height: run.height }];
    });

    let sizes;
    if (mode === 'repeat') {
        const types = new Set([...spec.bars, ...spec.shelves].flatMap(run => run.parts.filter(inScope).map(part => part.type)));
        sizes = [
            { type: 'bar', name: en ? 'Straight bar front' : 'Front modułu prostego', width: PANEL_CM.bar.w, height: PANEL_CM.bar.h },
            { type: 'corner', name: en ? 'Corner, both sides' : 'Narożnik, oba boki', width: 2 * PANEL_CM.cornerArm.w, height: PANEL_CM.cornerArm.h },
            { type: 'shelf', name: en ? 'Back shelf' : 'Regał', width: PANEL_CM.shelf.w, height: PANEL_CM.shelf.h }
        ].filter(size => types.has(size.type));
    } else {
        sizes = [
            ...runSizes(spec.bars, en ? 'Bar run' : 'Ciąg baru'),
            ...runSizes(spec.shelves, en ? 'Shelf run' : 'Ciąg regałów')
        ];
    }

    const format = en ? 'File format: JPG or PNG (RGB).' : 'Format pliku: JPG lub PNG (RGB).';
    if (!sizes.length) {
        const empty = en ? 'Add a bar module or shelf to see the required proportions.' : 'Dodaj moduł baru lub regał, aby zobaczyć wymagane proporcje grafiki.';
        return `<strong>${format}</strong> ${empty}`;
    }
    const heading = en ? 'Required proportions (width : height)' : 'Wymagane proporcje (szerokość : wysokość)';
    const rows = sizes.map(({ name, width, height }) => `
        <div>
            <dt>${name}</dt>
            <dd><strong>${formatRatio(width, height, lang)}</strong><span>${formatCm(width, lang)} × ${formatCm(height, lang)} cm</span></dd>
        </div>`).join('');
    const resNote = en
        ? 'Any resolution works as long as the proportions match; a larger file prints sharper.'
        : 'Rozdzielczość dowolna, byle proporcje się zgadzały; im większy plik, tym ostrzejszy druk.';
    const previewNote = en
        ? 'The preview preserves image proportions. Short artwork repeats along the run. Use the full strip dimensions for artwork intended to appear once.'
        : 'Podgląd zachowuje proporcje obrazu. Krótka grafika powtarza się wzdłuż ciągu. Jeśli ma pojawić się raz, przygotuj plik w proporcjach całego pasa.';
    return `
        <strong>${format}</strong>
        <div>${heading}</div>
        <dl class="panorama-upload-sizes">${rows}</dl>
        <div>${resNote}</div>
        ${showPreviewNote && mode !== 'repeat' ? `<div>${previewNote}</div>` : ''}`;
}

/** Krótki opis wymiaru dla grafiki wgrywanej na pojedynczy moduł. */
export function moduleGraphicSpecText(modelKey, lang = 'pl') {
    const en = lang === 'en';
    const f = v => formatCm(v, lang);
    const req = en ? 'Required proportions' : 'Wymagane proporcje';
    if (modelKey === 'BAR_STRAIGHT') {
        return `${req}: JPG/PNG, ${formatRatio(PANEL_CM.bar.w, PANEL_CM.bar.h, lang)} (${f(PANEL_CM.bar.w)} × ${f(PANEL_CM.bar.h)} cm).`;
    }
    if (modelKey && modelKey.startsWith('BAR_CORNER')) {
        const w = PANEL_CM.cornerArm.w * 2;
        return `${req}: JPG/PNG, ${en ? 'one image for both arms' : 'jeden obraz na oba ramiona'} ${formatRatio(w, PANEL_CM.cornerArm.h, lang)} (${f(w)} × ${f(PANEL_CM.cornerArm.h)} cm). ${en ? 'For print it is cut into 2 × 63 cm.' : 'Do druku dzielony na 2 × 63 cm.'}`;
    }
    if (modelKey === 'BACK_SHELF') {
        return `${req}: JPG/PNG, ${formatRatio(PANEL_CM.shelf.w, PANEL_CM.shelf.h, lang)} (${f(PANEL_CM.shelf.w)} × ${f(PANEL_CM.shelf.h)} cm), ${en ? 'for the shelf back panel' : 'na plecy regału'}.`;
    }
    return '';
}
