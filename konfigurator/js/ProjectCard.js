/**
 * Karta projektu do druku / PDF oraz czyste zrzuty 3D (bez interfejsu edytora).
 * Zawiera: widoki 3D baru (bez siatki, uchwytów i podglądu), zestawienie, wymiary grafik i rysunek techniczny.
 */
import * as THREE from 'three';
import { buildTechDrawingSVG, DRAWING_FONT_LINK } from './TechDrawing.js?v=184';
import { PRINT_LOGO_MARGIN, PRINT_LOGO_PREVIEW, PRINT_LOGO_PREVIEW_CSS, writePrintDocument } from './PrintBrand.js?v=181';
import { computePrintSpec, renderPrintSpecHTML } from './PrintSpec.js?v=184';

const VIEW_DIRS = [
    { dir: [-0.8, 0.62, 1], pl: 'Widok 3D z lewej strony', en: '3D view from the left' },
    { dir: [0.8, 0.62, 1], pl: 'Widok 3D z prawej strony', en: '3D view from the right' }
];

/** Zrzuty 3D wszystkich modułów z ustalonych kamer, bez zaznaczenia i uchwytów edytora. */
export function captureCleanViews(app, width = 1500, height = 940) {
    const bb = app.barBuilder;
    if (!bb || !bb.modules.length) return [];
    const lang = app.currentLang === 'en' ? 'en' : 'pl';
    const hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } };

    app.scene.children.forEach(c => {
        if (c.isLight || c === app.floorMesh || bb.modules.some(m => m.mesh === c)) return;
        hide(c);
    });
    [bb.ghostModule, bb.moveGizmo, ...(bb.socketHandles || [])].forEach(hide);

    const r = app.renderer;
    const prevPR = r.getPixelRatio();
    const prevSize = r.getSize(new THREE.Vector2());
    const out = [];
    try {
        bb.setSelectionGlowVisible(false);
        const box = new THREE.Box3();
        // Obwiednia samej bryły modułów (bez świateł i poświat LED, które rozciągałyby kadr)
        const grow = (o, skip) => {
            if (o === skip) return;
            if (o.isMesh && o.geometry) { o.geometry.computeBoundingBox(); if (o.geometry.boundingBox) box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); }
            o.children.forEach(c => grow(c, skip));
        };
        bb.modules.forEach(m => { m.mesh.updateMatrixWorld(true); grow(m.mesh, m.ledRig); });
        const center = box.getCenter(new THREE.Vector3());
        center.y = Math.min(center.y, 1.0);
        const corners = [];
        for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) corners.push(new THREE.Vector3(x, y, z));

        r.setPixelRatio(1);
        r.setSize(width, height, false);
        r.shadowMap.needsUpdate = true;
        const cam = new THREE.PerspectiveCamera(32, width / height, 0.1, 300);
        VIEW_DIRS.forEach(v => {
            const dir = new THREE.Vector3(...v.dir).normalize();
            let dist = 3;
            for (let i = 0; i < 70; i++, dist *= 1.05) {
                cam.position.copy(center).addScaledVector(dir, dist);
                cam.lookAt(center);
                cam.updateMatrixWorld(true);
                cam.updateProjectionMatrix();
                const fits = corners.every(c => {
                    const p = c.clone().project(cam);
                    return Math.abs(p.x) < 0.93 && Math.abs(p.y) < 0.9;
                });
                if (fits) break;
            }
            app.ledManager?.updateLightPool?.();
            r.render(app.scene, cam);
            out.push({ label: v[lang], url: r.domElement.toDataURL('image/jpeg', 0.9) });
        });
    } catch (err) {
        console.warn('Nie udało się wygenerować czystych widoków 3D:', err);
    } finally {
        bb.setSelectionGlowVisible(true);
        r.setPixelRatio(prevPR);
        r.setSize(prevSize.x, prevSize.y);
        hidden.forEach(o => { o.visible = true; });
        app.requestRender({ shadows: true, lights: true });
    }
    return out;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const PRINT_SPEC_PRINT_CSS = `
  .print-spec-panels { margin: 0 0 6px; padding-left: 16px; } .print-spec-panels li { margin: 2px 0; }
  .print-spec-run { border-left: 3px solid #e2d3b5; padding: 2px 0 2px 8px; margin: 4px 0; break-inside: avoid; }
  .print-spec-run-title { font-weight: 700; }
  .print-spec-direction { color: #174d70; }
  .print-spec-order { display: flex; flex-wrap: wrap; gap: 3px; margin: 3px 0; padding: 0; list-style: none; }
  .print-spec-order li { padding: 0 4px; border: 1px solid #c5d4dd; border-radius: 2px; white-space: nowrap; break-inside: avoid; }
  .print-spec-order strong { color: #174d70; }
  .print-spec-px, .print-spec-hint, .print-spec-empty { color: #666; font-size: 10.5px; }
  .print-spec-hint, .print-spec-empty { margin-top: 6px; }
`;

/** Wspólne style wydruku (biały papier). */
export const CARD_CSS = `
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #111; font-size: 12px; line-height: 1.45; background: #fff; }
  .head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #c39f65; padding-bottom: 6px; margin-bottom: 8px; }
  .meta { margin-left: auto; text-align: right; font-size: 11px; color: #666; }
  h1 { margin: 0 0 2px; font-size: 15px; text-transform: uppercase; letter-spacing: .5px; }
  h2 { font-size: 11px; margin: 12px 0 5px; text-transform: uppercase; letter-spacing: 1px; color: #8c6723; border-bottom: 1px solid #e2d3b5; padding-bottom: 3px; }
  .views { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .views figure { margin: 0; } .views img { display: block; max-width: 100%; max-height: 50mm; margin-inline: auto; border-radius: 6px; background: #0a0a0a; }
  .views figcaption { font-size: 10px; color: #666; margin-top: 3px; text-align: center; }
  .cols { display: grid; grid-template-columns: 1fr 1.25fr; gap: 18px; }
  table { width: 100%; border-collapse: collapse; } th, td { text-align: left; padding: 4px 8px; border-bottom: 1px solid #ececec; vertical-align: top; }
  th { color: #555; font-weight: 600; width: 52%; }
  .dot { display: inline-block; width: 12px; height: 12px; border-radius: 50%; border: 1px solid #999; vertical-align: middle; }
  ${PRINT_SPEC_PRINT_CSS}
  .foot { margin-top: 5px; font-size: 10px; color: #777; border-top: 1px solid #eee; padding-top: 3px; }
`;

/** Wiersze tabeli zestawienia sprzętu. */
export function specTableHtml(app) {
    const en = app.currentLang === 'en';
    const bb = app.barBuilder;
    const s = bb.getStats();
    const layouts = new Set(bb.modules.map(m => bb.ensureGroupId(m))).size;
    const len = en ? s.totalFrontMeters.toFixed(1) : s.totalFrontMeters.toFixed(1).replace('.', ',');
    const led = app.ledManager?.getSettings?.()?.color || '#facb7d';
    const row = (a, b) => `<tr><th>${a}</th><td><strong>${b}</strong></td></tr>`;
    return `<table>
      ${row(en ? 'Layouts' : 'Układy', layouts)}
      ${row(en ? 'Front length' : 'Długość frontu baru', `${len} m`)}
      ${row(en ? 'Straight bar modules (1.5 m)' : 'Moduły proste baru (1,5 m)', s.BAR_STRAIGHT)}
      ${row(en ? 'Corners 90°' : 'Narożniki 90°', s.BAR_CORNER)}
      ${row(en ? 'Back shelves' : 'Regały zaplecza', s.BACK_SHELF)}
      ${row(en ? 'Fridge 100 cm' : 'Lodówka 100 cm', s.BACK_FRIDGE)}
      ${row(en ? 'Fridge 50 cm' : 'Lodówka 50 cm', s.BACK_FRIDGE_SLIM)}
      <tr><th>${en ? 'LED lighting' : 'Podświetlenie LED'}</th><td><span class="dot" style="background:${esc(led)}"></span></td></tr>
    </table>`;
}

/** Pełny dokument karty projektu: strona 1 (widoki 3D + zestawienie) i arkusze rysunku technicznego (A4 poziomo). */
export function buildProjectCardHtml(app, views) {
    const en = app.currentLang === 'en';
    const date = new Date().toLocaleDateString(en ? 'en-US' : 'pl-PL');
    const printSpec = computePrintSpec(app.brandingManager);
    const sheets = buildTechDrawingSVG(app.barBuilder, app.brandingManager, app.currentLang, { printSpec }) || '';
    const viewsHtml = views.map(v => `<figure><img src="${v.url}" alt=""><figcaption>${esc(v.label)}</figcaption></figure>`).join('');
    const title = en ? 'Project card – Art Bar Solutions' : 'Karta projektu – Art Bar Solutions';
    return `<!DOCTYPE html><html lang="${en ? 'en' : 'pl'}"><head><meta charset="utf-8"><title>${title}</title>
${DRAWING_FONT_LINK}
<style>
@page { size: A4 landscape; margin: 0; }
@page card { size: A4 landscape; margin: 24mm 0 0; @top-left { ${PRINT_LOGO_MARGIN} margin-left: 12mm; } }
${CARD_CSS}
${PRINT_LOGO_PREVIEW_CSS}
.page { page: card; width: 297mm; padding: 8mm 12mm 5mm; }
.tech-drawing-svg { width: 297mm; height: 210mm; display: block; break-before: page; break-inside: avoid; }
.print-actions { padding: 12px 16px; }
.print-actions button { padding: 8px 14px; cursor: pointer; }
@media screen {
  .page { width: min(100%, 297mm); }
  .tech-drawing-svg { width: min(100%, 297mm); height: auto; }
}
@media screen and (max-width: 560px) {
  .page { padding: 8px 16px 16px; }
  .cols { grid-template-columns: 1fr; gap: 0; }
}
@media print {
  .print-actions { display: none; }
  .page { padding-block: 5mm 3mm; line-height: 1.3; }
  .views img { max-height: 42mm; }
  .cols { grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); }
}
</style>
<script>window.onload = function () { setTimeout(function () { window.print(); }, 350); };<\/script>
</head><body>
<div class="print-actions"><button type="button" onclick="window.print()">${en ? 'Print / save PDF' : 'Drukuj / zapisz PDF'}</button></div>
<section class="page">
  <div class="head">${PRINT_LOGO_PREVIEW}
    <div class="meta"><h1>${en ? 'Project card' : 'Karta projektu'}</h1>${date}</div></div>
  <div class="views">${viewsHtml}</div>
  <div class="cols">
    <div><h2>${en ? 'Equipment list' : 'Zestawienie sprzętu'}</h2>${specTableHtml(app)}</div>
    <div><h2>${en ? 'Print graphic sizes' : 'Wymiary grafik do druku'}</h2>${renderPrintSpecHTML(printSpec, app.currentLang)}</div>
  </div>
  <div class="foot">ArtBar Solutions · https://artbar.com.pl · eventy@artbar.com.pl · ${en ? 'Technical drawing on the following pages.' : 'Rysunek techniczny na kolejnych stronach.'}</div>
</section>
${sheets}
</body></html>`;
}

/** Otwiera kartę projektu w nowym oknie i wywołuje drukowanie (zapis do PDF z okna druku). */
export function openProjectCard(app) {
    if (!app.barBuilder.modules.length) { app.showToast?.(app.currentLang === 'en' ? 'Add some modules first.' : 'Najpierw dodaj moduły do sceny.'); return false; }
    const win = window.open('', '_blank');
    if (!win) { app.showToast?.(app.currentLang === 'en' ? 'Allow pop-ups to print the project card.' : 'Zezwól na wyskakujące okna, aby wydrukować kartę projektu.'); return false; }
    try {
        const views = captureCleanViews(app);
        writePrintDocument(win, buildProjectCardHtml(app, views));
        return true;
    } catch (err) {
        win.close();
        console.error('Nie udało się otworzyć karty projektu:', err);
        app.showToast?.(app.currentLang === 'en' ? 'Could not open the project card.' : 'Nie udało się otworzyć karty projektu.');
        return false;
    }
}
