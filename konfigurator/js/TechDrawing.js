import * as THREE from 'three';
import { computePrintSpec, formatCm } from './PrintSpec.js?v=184';
import { drawingLogo, writePrintDocument } from './PrintBrand.js?v=181';

/**
 * Rysunek techniczny strefy barowej (A4 poziomo, jednostki SVG = mm):
 *  - rzut z góry z prawdziwej geometrii modułów (obrys + szkielet, linie niższe kreskowane),
 *  - dwa poglądowe widoki aksonometryczne (od strony gości i od zaplecza) w tej samej stylistyce.
 * Kadr widoków 3D jest liczony z wierzchołków wszystkich modułów, więc zawsze obejmuje całą scenę.
 * Pomijane są światła LED, poświaty, logo i elementy pomocnicze.
 */

// ── Stylistyka arkusza ──────────────────────────────────────────────────
// Monochromatyczna kreska na białym papierze. Typy modułów różnią się tylko walorem szarości
// (ciepły dla baru, chłodny dla lodówek), złoto marki wyłącznie na numerach arkuszy i oznaczeniach układów,
// granat tylko dla warstwy paneli do druku (ten sam kolor co w zestawieniu grafik karty projektu).
const INK = '#1c1c1c';      // kreska główna i tekst
const INK2 = '#5c5c5c';     // tekst drugorzędny (6,7:1)
const SOFT = '#6b6b6b';     // małe etykiety (5,3:1)
const LINE2 = '#8f8f8f';    // linie pomocnicze (nie tekst)
const HAIR = '#cfcfcf';     // podziały arkusza
const RULE = '#e4e4e4';     // linie tabel
const ACCENT = '#7a6340';   // złoto marki przyciemnione do druku (5,7:1)

const TYPE_STYLE = {
    bar:    { fill: '#f0ebe3', stroke: INK, label: { pl: 'B', en: 'B' } },
    corner: { fill: '#e0d8cb', stroke: INK, label: { pl: 'N', en: 'C' } },
    shelf:  { fill: '#ececeb', stroke: INK, label: { pl: 'R', en: 'S' } },
    fridge: { fill: '#dde4ea', stroke: INK, label: { pl: 'L', en: 'F' } }
};

const fx = n => (+n).toFixed(2);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Tekst SVG z domyślną typografią arkusza. */
function txt(x, y, s, { size = 2.5, weight = 400, fill = INK, anchor = 'start', track = 0, extra = '' } = {}) {
    return `<text x="${fx(x)}" y="${fx(y)}" font-size="${size}"${weight !== 400 ? ` font-weight="${weight}"` : ''} fill="${fill}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}${track ? ` letter-spacing="${track}"` : ''}${extra ? ` ${extra}` : ''}>${s}</text>`;
}
/** Mała etykieta wersalikami (nagłówki sekcji, pola tabliczki). */
const cap = (x, y, s, o = {}) => txt(x, y, esc(s).toUpperCase(), { size: 1.85, weight: 600, fill: SOFT, track: 0.32, ...o });

const SHEET_FRAME = { x0: 8, y0: 8, x1: 289, y1: 202 };
const COL = { x: 222, r: 285, rule: 216 };
// Najbliższa skala rzutu 1:10 (1 mm na cm): pojedynczy moduł nie rozlewa się na cały arkusz.
const MAX_PLAN_SCALE = 1;

/** Rama arkusza, podział na pole rysunku i kolumnę informacji, nagłówek arkusza. */
function sheetChrome(num, title, subtitle) {
    const F = SHEET_FRAME;
    return `<rect width="${SHEET_W}" height="${SHEET_H}" fill="#fff"/>
        <rect x="${F.x0}" y="${F.y0}" width="${F.x1 - F.x0}" height="${F.y1 - F.y0}" fill="none" stroke="${INK}" stroke-width="0.25"/>
        <line x1="${COL.rule}" y1="${F.y0}" x2="${COL.rule}" y2="${F.y1}" stroke="${HAIR}" stroke-width="0.2"/>
        ${txt(14, 17.2, String(num).padStart(2, '0'), { size: 3.4, weight: 700, fill: ACCENT })}
        ${txt(22.5, 17.2, esc(title).toUpperCase(), { size: 3.4, weight: 700, track: 0.28 })}
        ${txt(22.5, 21.9, esc(subtitle), { size: 2.2, fill: INK2 })}`;
}

/** Tabliczka rysunkowa w prawym dolnym rogu. */
function titleBlock({ en, title, sheet, total, scaleTxt, date }) {
    const x = COL.x, r = COL.r, y = 158, mid = x + (r - x) / 2;
    const cell = (cx, cy, k, v) => cap(cx, cy + 2.6, k, { size: 1.6 }) + txt(cx, cy + 6.3, v, { size: 2.45, weight: 600 });
    return `<line x1="${COL.rule}" y1="${y}" x2="${SHEET_FRAME.x1}" y2="${y}" stroke="${HAIR}" stroke-width="0.2"/>
        ${drawingLogo(x, y + 4.5, 11)}
        ${txt(x + 11.5, y + 9.2, 'Art Bar Solutions', { size: 2.8, weight: 700 })}
        ${txt(x + 11.5, y + 12.9, 'artbar.com.pl · eventy@artbar.com.pl', { size: 1.75, fill: INK2 })}
        ${txt(x, y + 21, esc(title).toUpperCase(), { size: 2.1, weight: 700, track: 0.22 })}
        <line x1="${x}" y1="${y + 23.5}" x2="${r}" y2="${y + 23.5}" stroke="${RULE}" stroke-width="0.2"/>
        <line x1="${x}" y1="${y + 32.3}" x2="${r}" y2="${y + 32.3}" stroke="${RULE}" stroke-width="0.2"/>
        <line x1="${mid - 2}" y1="${y + 23.5}" x2="${mid - 2}" y2="${y + 41.5}" stroke="${RULE}" stroke-width="0.2"/>
        ${cell(x, y + 23.5, en ? 'Plan scale' : 'Skala rzutu', scaleTxt)}
        ${cell(mid, y + 23.5, en ? 'Units' : 'Jednostki', 'cm')}
        ${cell(x, y + 32.3, en ? 'Date' : 'Data', date)}
        ${cell(mid, y + 32.3, en ? 'Sheet' : 'Arkusz', `${sheet} / ${total}`)}`;
}

/** Kolumna informacji: nagłówki sekcji i wiersze etykieta / wartość wyrównana do prawej. */
function infoColumn(startY) {
    let y = startY, out = '';
    return {
        get y() { return y; },
        set y(v) { y = v; },
        section(title) {
            out += cap(COL.x, y, title);
            out += `<line x1="${COL.x}" y1="${fx(y + 1.6)}" x2="${COL.r}" y2="${fx(y + 1.6)}" stroke="${INK}" stroke-width="0.18"/>`;
            y += 5.6;
        },
        row(label, value, strong = false) {
            out += txt(COL.x, y, esc(label), { size: 2.35, fill: strong ? INK : INK2, weight: strong ? 600 : 400 });
            out += txt(COL.r, y, value, { size: 2.35, weight: strong ? 700 : 600, anchor: 'end' });
            out += `<line x1="${COL.x}" y1="${fx(y + 1.5)}" x2="${COL.r}" y2="${fx(y + 1.5)}" stroke="${RULE}" stroke-width="0.15"/>`;
            y += 4.3;
        },
        raw(svg, h) { out += svg; y += h; },
        gap(h = 3.4) { y += h; },
        get svg() { return out; }
    };
}

/** Linia wymiarowa w stylu architektonicznym: kreski 45°, linie pomocnicze z odstępem od obiektu. */
function dimLine(axis, a, b, at, edge, text, { color = INK, size = 2.7, weight = 600 } = {}) {
    const dir = at < edge ? -1 : 1;
    const tick = (px, py) => `M${fx(px - 0.9)} ${fx(py + 0.9)}L${fx(px + 0.9)} ${fx(py - 0.9)}`;
    let d, ext, t;
    if (axis === 'x') {
        ext = `M${fx(a)} ${fx(edge + dir * 1.4)}L${fx(a)} ${fx(at + dir * 1.6)}M${fx(b)} ${fx(edge + dir * 1.4)}L${fx(b)} ${fx(at + dir * 1.6)}`;
        d = `M${fx(a - 1.6)} ${fx(at)}L${fx(b + 1.6)} ${fx(at)}`;
        t = txt((a + b) / 2, at - 1.2, text, { size, weight, fill: color, anchor: 'middle' });
        d += tick(a, at) + tick(b, at);
    } else {
        ext = `M${fx(edge + dir * 1.4)} ${fx(a)}L${fx(at + dir * 1.6)} ${fx(a)}M${fx(edge + dir * 1.4)} ${fx(b)}L${fx(at + dir * 1.6)} ${fx(b)}`;
        d = `M${fx(at)} ${fx(a - 1.6)}L${fx(at)} ${fx(b + 1.6)}`;
        const tx = at - 1.2, ty = (a + b) / 2;
        t = txt(tx, ty, text, { size, weight, fill: color, anchor: 'middle', extra: `transform="rotate(-90 ${fx(tx)} ${fx(ty)})"` });
        d += tick(at, a) + tick(at, b);
    }
    return `<path d="${ext}" stroke="${LINE2}" stroke-width="0.13" fill="none"/>`
        + `<path d="${d}" stroke="${color}" stroke-width="0.22" fill="none" stroke-linecap="square"/>` + t;
}

/** Podziałka liniowa (rzut jest w skali, więc można z niej odczytać wymiary).
 *  Krok dobierany tak, by odcinek miał 9,5–24 mm: cała podziałka (3 odcinki) mieści się pod rzutem w każdej skali. */
function scaleBar(x, y, mmPerM, lang) {
    const STEPS = [0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100];
    const step = STEPS.find(s => s * mmPerM >= 9.5) || STEPS[STEPS.length - 1];
    const seg = step * mmPerM;
    const num = v => { const t = String(+v.toFixed(2)); return lang === 'en' ? t : t.replace('.', ','); };
    let out = '';
    for (let i = 0; i < 3; i++) {
        out += `<rect x="${fx(x + i * seg)}" y="${fx(y)}" width="${fx(seg)}" height="1.1" fill="${i % 2 ? '#fff' : INK}" stroke="${INK}" stroke-width="0.15"/>`;
        out += txt(x + i * seg, y + 3.6, num(i * step), { size: 1.75, fill: INK2, anchor: 'middle' });
    }
    out += txt(x + 3 * seg, y + 3.6, `${num(3 * step)} m`, { size: 1.75, fill: INK2, anchor: 'middle' });
    return out;
}

/** Podpis widoku przestrzennego nad kadrem. */
function viewCaption(frame, num, title, note) {
    const lead = num == null ? 0 : 5;
    return (num == null ? '' : txt(frame.x, frame.y - 2.2, String(num).padStart(2, '0'), { size: 2.2, weight: 700, fill: ACCENT }))
        + txt(frame.x + lead, frame.y - 2.2, esc(title).toUpperCase(), { size: 2.05, weight: 700, track: 0.22 })
        + cap(frame.x + frame.w, frame.y - 2.2, note, { anchor: 'end', size: 1.7 });
}

function typeOf(modelKey) {
    if (modelKey === 'BAR_STRAIGHT') return 'bar';
    if (modelKey && modelKey.startsWith('BAR_CORNER')) return 'corner';
    if (modelKey === 'BACK_SHELF') return 'shelf';
    if (modelKey && modelKey.startsWith('BACK_FRIDGE')) return 'fridge';
    return 'bar';
}

const r1 = v => Math.round(v * 2) / 2; // zaokrąglenie do 0,5 cm
const SHEET_W = 297, SHEET_H = 210;
const EXCLUDE_NAME = /(^|[_\W])led|Led|[Gg]low|[Ll]ogo|[Bb]ottle/;
const CUT_COLOR = '#174d70';

function isExcluded(mesh, root) {
    for (let p = mesh; p; p = p.parent) {
        if (p.visible === false) return true;
        if (p.name === 'LedLightRig' || p.userData?.isLogoPlane || p.userData?.isBottle) return true;
        if (p.name && EXCLUDE_NAME.test(p.name)) return true;
        if (p === root) break;
    }
    return false;
}

/** Zbiera geometrię modułu w układzie świata: trójkąty i krawędzie konstrukcyjne (kąt > 30°). */
function extractModule(moduleData) {
    const root = moduleData.mesh;
    root.updateMatrixWorld(true);
    const parts = [];
    const v = new THREE.Vector3();
    root.traverse(c => {
        if (!c.isMesh || !c.geometry || isExcluded(c, root)) return;
        const g = c.geometry, pos = g.attributes.position;
        if (!pos) return;
        const mw = c.matrixWorld, flip = mw.determinant() < 0;
        const mat = Array.isArray(c.material) ? c.material[0] : c.material;
        const idx = g.index, n = idx ? idx.count : pos.count;
        const tris = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
            v.fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(mw);
            tris[i * 3] = v.x; tris[i * 3 + 1] = v.y; tris[i * 3 + 2] = v.z;
        }
        if (flip) {
            for (let t = 0; t + 8 < tris.length; t += 9) {
                for (let k = 0; k < 3; k++) { const tmp = tris[t + 3 + k]; tris[t + 3 + k] = tris[t + 6 + k]; tris[t + 6 + k] = tmp; }
            }
        }
        const eg = new THREE.EdgesGeometry(g, 30), ep = eg.attributes.position;
        const edges = new Float32Array(ep.count * 3);
        for (let i = 0; i < ep.count; i++) {
            v.fromBufferAttribute(ep, i).applyMatrix4(mw);
            edges[i * 3] = v.x; edges[i * 3 + 1] = v.y; edges[i * 3 + 2] = v.z;
        }
        eg.dispose();
        const transparent = !!(mat && mat.transparent && mat.opacity < 0.95);
        parts.push({
            tris, edges,
            alpha: transparent ? Math.min(0.55, Math.max(0.2, mat.opacity)) : 1,
            double: !!(mat && mat.side === THREE.DoubleSide)
        });
    });
    const box = new THREE.Box3();
    parts.forEach(p => {
        for (let i = 0; i < p.tris.length; i += 3) box.expandByPoint(v.set(p.tris[i], p.tris[i + 1], p.tris[i + 2]));
    });
    return { parts, box };
}

/** Kierunek strony gości (XZ): przód baru prostego to lokalne +Z modułu. */
function guestDirection(modules) {
    const sum = new THREE.Vector3();
    modules.forEach(m => {
        if (m.modelKey !== 'BAR_STRAIGHT') return;
        sum.add(new THREE.Vector3(0, 0, 1).transformDirection(m.mesh.matrixWorld));
    });
    sum.y = 0;
    return sum.length() > 0.1 ? sum.normalize() : new THREE.Vector3(0, 0, 1);
}

// ── Rzut z góry ─────────────────────────────────────────────────────────
function planModule(ex, X, Y, type, id) {
    const st = TYPE_STYLE[type];
    let top = 0;
    ex.parts.forEach(p => { for (let i = 1; i < p.tris.length; i += 3) top = Math.max(top, p.tris[i]); });
    let tri = '', hi = '', lo = '';
    const seen = new Set();
    ex.parts.forEach(p => {
        const t = p.tris;
        for (let i = 0; i + 8 < t.length; i += 9) {
            const ax = t[i], ay = t[i + 1], az = t[i + 2], bx = t[i + 3], by = t[i + 4], bz = t[i + 5], cx = t[i + 6], cy = t[i + 7], cz = t[i + 8];
            const nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay);
            const ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
            const nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
            const len = Math.hypot(nx, ny, nz);
            if (len < 1e-9 || Math.abs(ny) / len < 0.2) continue; // pionowe ścianki rzutują się na linie
            let a = [X(ax), Y(az)], b = [X(bx), Y(bz)], c = [X(cx), Y(cz)];
            const s = ((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
            if (Math.abs(s) < 0.02) continue;
            if (s < 0) { const tmp = b; b = c; c = tmp; } // jedna orientacja, żeby wypełnienia się nie znosiły
            tri += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${c[0].toFixed(1)} ${c[1].toFixed(1)}Z`;
        }
        const e = p.edges;
        for (let i = 0; i + 5 < e.length; i += 6) {
            const x1 = X(e[i]), y1 = Y(e[i + 2]), x2 = X(e[i + 3]), y2 = Y(e[i + 5]);
            if (Math.hypot(x2 - x1, y2 - y1) < 0.3) continue;
            const k = `${x1.toFixed(1)},${y1.toFixed(1)},${x2.toFixed(1)},${y2.toFixed(1)}`;
            if (seen.has(k)) continue;
            seen.add(k);
            const d = `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
            if (Math.min(e[i + 1], e[i + 4]) >= top * 0.75) hi += d; else lo += d;
        }
    });
    // Obrys bryły: kontur wypełnienia (gruba kreska pod wypełnieniem daje ok. 0,22 mm na zewnątrz).
    return `<defs><path id="${id}" d="${tri}"/></defs>`
        + `<use href="#${id}" fill="${st.stroke}" stroke="${st.stroke}" stroke-width="0.45" stroke-linejoin="round"/>`
        + `<use href="#${id}" fill="${st.fill}" stroke="${st.fill}" stroke-width="0.08"/>`
        + `<path d="${lo}" fill="none" stroke="#a6a6a6" stroke-width="0.1" stroke-dasharray="0.7 0.5"/>`
        + `<path d="${hi}" fill="none" stroke="#3a3a3a" stroke-width="0.13" stroke-linecap="round"/>`;
}

function cutMarker(id) {
    return `<marker id="${id}" viewBox="0 0 6 6" refX="5.6" refY="3" markerWidth="2.1" markerHeight="2.1" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${CUT_COLOR}"/></marker>`;
}

/** Legenda warstwy paneli: dwa wiersze, wysokość 8,6 mm. */
function cutLegend(x, y, marker, en) {
    return `<circle cx="${x + 0.9}" cy="${y - 0.8}" r="0.75" fill="${CUT_COLOR}"/>
        ${txt(x + 8.5, y, en ? 'Start of run' : 'Początek ciągu', { size: 2.3, fill: INK2 })}
        <line x1="${x}" y1="${y + 3.5}" x2="${x + 6}" y2="${y + 3.5}" stroke="${CUT_COLOR}" stroke-width="0.4" marker-end="url(#${marker})"/>
        ${txt(x + 8.5, y + 4.3, en ? 'Cutting direction' : 'Kierunek cięcia', { size: 2.3, fill: INK2 })}`;
}

function planPanelMarks(item, panels, X, Y, marker) {
    const { m, type } = item;
    const sign = m.modelKey === 'BAR_CORNER_LEFT' ? -1 : 1;
    // Odcinki rzutu biegną tuż wewnątrz lica grafiki, z osobnym odcinkiem na każdym boku narożnika.
    const edges = type === 'corner'
        ? [[[-0.4 * sign, 0.30], [0.30 * sign, 0.30]], [[0.30 * sign, 0.30], [0.30 * sign, -0.4]]]
        : [[[-0.69, type === 'shelf' ? -0.12 : 0.30], [0.69, type === 'shelf' ? -0.12 : 0.30]]];
    const project = ([x, z]) => {
        const p = new THREE.Vector3(x, 0, z).applyMatrix4(m.mesh.matrixWorld);
        return { x: X(p.x), y: Y(p.z) };
    };
    const center = project([0, 0]);
    const fmt = n => n.toFixed(2);
    return panels.map(panel => {
        const edge = edges[panel.side];
        const start = project(edge[panel.isReversed ? 1 : 0]);
        const end = project(edge[panel.isReversed ? 0 : 1]);
        const dx = end.x - start.x, dy = end.y - start.y;
        const length = Math.hypot(dx, dy);
        const x1 = fmt(start.x + dx * 0.12), y1 = fmt(start.y + dy * 0.12);
        const x2 = fmt(start.x + dx * 0.86), y2 = fmt(start.y + dy * 0.86);
        const mx = (start.x + end.x) / 2, my = (start.y + end.y) / 2;
        const inset = Math.min(3.4, length * 0.38);
        const nx = -dy / length, ny = dx / length;
        const towardCenter = Math.sign((center.x - mx) * nx + (center.y - my) * ny);
        const labelSide = type === 'corner' ? -towardCenter : towardCenter;
        const size = Math.max(1.5, Math.min(2.5, length / 4));
        const line = `x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`;
        return `<g data-print-panel="${panel.label}"${panel.isStart ? ' data-print-start="true"' : ''}>
            <line ${line} stroke="#fff" stroke-width="0.9" stroke-linecap="round"/>
            <line ${line} stroke="${CUT_COLOR}" stroke-width="0.36" marker-end="url(#${marker})"/>
            ${panel.isStart ? `<circle cx="${x1}" cy="${y1}" r="0.82" fill="${CUT_COLOR}" stroke="#fff" stroke-width="0.28"/>` : ''}
            <text x="${fmt(mx + nx * inset * labelSide)}" y="${fmt(my + ny * inset * labelSide)}" dominant-baseline="central" text-anchor="middle" font-size="${fmt(size)}" font-weight="600" fill="${CUT_COLOR}" paint-order="stroke" stroke="#fff" stroke-width="0.7" stroke-linejoin="round">${panel.label}</text>
        </g>`;
    }).join('');
}

// ── Widok aksonometryczny z ukrywaniem linii niewidocznych ───────────────
function shadeColor(hex, tone) {
    const n = parseInt(hex.slice(1), 16);
    const ch = k => Math.round(((n >> k) & 255) * tone).toString(16).padStart(2, '0');
    return `#${ch(16)}${ch(8)}${ch(0)}`;
}

function renderAxonView(items, azDeg, elDeg, frame, clipId) {
    const A = azDeg * Math.PI / 180, E = elDeg * Math.PI / 180;
    const c = new THREE.Vector3(Math.sin(A) * Math.cos(E), Math.sin(E), Math.cos(A) * Math.cos(E)); // do kamery
    const r = new THREE.Vector3(c.z, 0, -c.x).normalize();
    const u = new THREE.Vector3().crossVectors(c, r);
    const light = new THREE.Vector3().addScaledVector(c, 0.5).addScaledVector(r, -0.45).add(new THREE.Vector3(0, 0.9, 0)).normalize();
    const sx = (x, y, z) => x * r.x + y * r.y + z * r.z;
    const sy = (x, y, z) => -(x * u.x + y * u.y + z * u.z);
    const dp = (x, y, z) => x * c.x + y * c.y + z * c.z;

    // kadr: obejmuje wierzchołki wszystkich modułów
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    items.forEach(it => it.ex.parts.forEach(p => {
        for (let i = 0; i < p.tris.length; i += 3) {
            const X = sx(p.tris[i], p.tris[i + 1], p.tris[i + 2]), Y = sy(p.tris[i], p.tris[i + 1], p.tris[i + 2]);
            if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
        }
    }));
    if (!isFinite(x0)) return '';
    const pad = 0.04, capH = 0;
    const availW = frame.w * (1 - 2 * pad), availH = (frame.h - capH) * (1 - 2 * pad);
    const s = Math.min(availW / Math.max(x1 - x0, 1e-6), availH / Math.max(y1 - y0, 1e-6)); // mm na metr
    const ox = frame.x + frame.w / 2 - ((x0 + x1) / 2) * s;
    const oy = frame.y + capH + (frame.h - capH) / 2 - ((y0 + y1) / 2) * s;
    const PX = (x, y, z) => ox + sx(x, y, z) * s;
    const PY = (x, y, z) => oy + sy(x, y, z) * s;

    // bufor głębi (do ukrywania krawędzi zasłoniętych)
    const K = 6, BW = Math.ceil(frame.w * K), BH = Math.ceil(frame.h * K);
    const buf = new Float32Array(BW * BH).fill(-1e9);
    const faces = [];
    const raster = (a, b, d, da, db, dd) => {
        const minx = Math.max(0, Math.floor(Math.min(a[0], b[0], d[0]))), maxx = Math.min(BW - 1, Math.ceil(Math.max(a[0], b[0], d[0])));
        const miny = Math.max(0, Math.floor(Math.min(a[1], b[1], d[1]))), maxy = Math.min(BH - 1, Math.ceil(Math.max(a[1], b[1], d[1])));
        const den = (b[1] - d[1]) * (a[0] - d[0]) + (d[0] - b[0]) * (a[1] - d[1]);
        if (Math.abs(den) < 1e-9) return;
        for (let py = miny; py <= maxy; py++) {
            for (let px = minx; px <= maxx; px++) {
                const qx = px + 0.5, qy = py + 0.5;
                const l1 = ((b[1] - d[1]) * (qx - d[0]) + (d[0] - b[0]) * (qy - d[1])) / den;
                const l2 = ((d[1] - a[1]) * (qx - d[0]) + (a[0] - d[0]) * (qy - d[1])) / den;
                const l3 = 1 - l1 - l2;
                if (l1 < -1e-4 || l2 < -1e-4 || l3 < -1e-4) continue;
                const z = l1 * da + l2 * db + l3 * dd;
                const k = py * BW + px;
                if (z > buf[k]) buf[k] = z;
            }
        }
    };
    items.forEach(it => it.ex.parts.forEach(p => {
        const t = p.tris;
        for (let i = 0; i + 8 < t.length; i += 9) {
            const ax = t[i], ay = t[i + 1], az = t[i + 2], bx = t[i + 3], by = t[i + 4], bz = t[i + 5], cx = t[i + 6], cy = t[i + 7], cz = t[i + 8];
            let nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay);
            let ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
            let nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
            const len = Math.hypot(nx, ny, nz);
            if (len < 1e-12) continue;
            nx /= len; ny /= len; nz /= len;
            let facing = nx * c.x + ny * c.y + nz * c.z;
            if (facing <= 0) {
                if (!p.double) continue;
                nx = -nx; ny = -ny; nz = -nz; facing = -facing;
            }
            const A2 = [PX(ax, ay, az), PY(ax, ay, az)], B2 = [PX(bx, by, bz), PY(bx, by, bz)], C2 = [PX(cx, cy, cz), PY(cx, cy, cz)];
            const area = Math.abs((B2[0] - A2[0]) * (C2[1] - A2[1]) - (C2[0] - A2[0]) * (B2[1] - A2[1])) / 2;
            if (area < 0.004) continue;
            const da = dp(ax, ay, az), db = dp(bx, by, bz), dc = dp(cx, cy, cz);
            if (p.alpha >= 1) {
                raster([(A2[0] - frame.x) * K, (A2[1] - frame.y) * K], [(B2[0] - frame.x) * K, (B2[1] - frame.y) * K], [(C2[0] - frame.x) * K, (C2[1] - frame.y) * K], da, db, dc);
            }
            const lam = Math.max(0, nx * light.x + ny * light.y + nz * light.z);
            const tone = Math.round((0.72 + 0.28 * lam) * 8) / 8;
            faces.push({ depth: (da + db + dc) / 3, dA: da, dB: db, dC: dc, tone, alpha: p.alpha, type: it.type, A2, B2, C2 });
        }
    }));

    // wypełnienia: algorytm malarza, sklejane w serie o tym samym stylu.
    // Trójkąty całkowicie zasłonięte (wnętrza, tylne ściany) pomijamy, żeby plik był lekki.
    const tolFace = 2.2 / (K * s);
    const seenAt = (p, d) => {
        const px = Math.floor((p[0] - frame.x) * K), py = Math.floor((p[1] - frame.y) * K);
        return px >= 0 && py >= 0 && px < BW && py < BH && d >= buf[py * BW + px] - tolFace;
    };
    const visibleFaces = faces.filter(f => f.alpha < 1 || seenAt(f.A2, f.dA) || seenAt(f.B2, f.dB) || seenAt(f.C2, f.dC)
        || seenAt([(f.A2[0] + f.B2[0] + f.C2[0]) / 3, (f.A2[1] + f.B2[1] + f.C2[1]) / 3], f.depth));
    faces.length = 0;
    visibleFaces.forEach(f => faces.push(f));
    faces.sort((f, g) => f.depth - g.depth);
    let fills = '', run = null;
    const flush = () => {
        if (!run) return;
        fills += `<path d="${run.d}" fill="${run.color}" stroke="${run.color}" stroke-width="0.1"${run.alpha < 1 ? ` fill-opacity="${run.alpha.toFixed(2)}" stroke-opacity="${run.alpha.toFixed(2)}"` : ''}/>`;
        run = null;
    };
    faces.forEach(f => {
        const color = shadeColor(TYPE_STYLE[f.type].fill, f.tone);
        const key = `${color}|${f.alpha}`;
        if (!run || run.key !== key) { flush(); run = { key, color, alpha: f.alpha, d: '' }; }
        run.d += `M${f.A2[0].toFixed(1)} ${f.A2[1].toFixed(1)}L${f.B2[0].toFixed(1)} ${f.B2[1].toFixed(1)}L${f.C2[0].toFixed(1)} ${f.C2[1].toFixed(1)}Z`;
    });
    flush();

    // krawędzie: tylko widoczne odcinki (test względem bufora głębi)
    const tol = 2.2 / (K * s);
    const seen = new Set();
    let lines = '';
    items.forEach(it => it.ex.parts.forEach(p => {
        const e = p.edges;
        for (let i = 0; i + 5 < e.length; i += 6) {
            const k = [e[i], e[i + 1], e[i + 2], e[i + 3], e[i + 4], e[i + 5]].map(z => Math.round(z * 500)).join(',');
            if (seen.has(k)) continue;
            seen.add(k);
            const ax = PX(e[i], e[i + 1], e[i + 2]), ay = PY(e[i], e[i + 1], e[i + 2]), da = dp(e[i], e[i + 1], e[i + 2]);
            const bx = PX(e[i + 3], e[i + 4], e[i + 5]), by = PY(e[i + 3], e[i + 4], e[i + 5]), db = dp(e[i + 3], e[i + 4], e[i + 5]);
            const len = Math.hypot(bx - ax, by - ay);
            if (len < 0.15) continue;
            const n = Math.max(2, Math.ceil(len * K));
            let start = -1;
            for (let j = 0; j <= n; j++) {
                const f = j / n, x = ax + (bx - ax) * f, y = ay + (by - ay) * f, d = da + (db - da) * f;
                const px = Math.floor((x - frame.x) * K), py = Math.floor((y - frame.y) * K);
                const vis = px >= 0 && py >= 0 && px < BW && py < BH && d >= buf[py * BW + px] - tol;
                if (vis && start < 0) start = j;
                if ((!vis || j === n) && start >= 0) {
                    const end = vis ? j : j - 1;
                    if (end > start) {
                        const f0 = start / n, f1 = end / n;
                        lines += `M${(ax + (bx - ax) * f0).toFixed(1)} ${(ay + (by - ay) * f0).toFixed(1)}L${(ax + (bx - ax) * f1).toFixed(1)} ${(ay + (by - ay) * f1).toFixed(1)}`;
                    }
                    start = -1;
                }
            }
        }
    }));

    const cid = clipId || `clip${Math.round(azDeg)}`;
    return `<clipPath id="${cid}"><rect x="${frame.x}" y="${frame.y}" width="${frame.w}" height="${frame.h}"/></clipPath>`
        + `<g clip-path="url(#${cid})">${fills}<path d="${lines}" fill="none" stroke="${INK}" stroke-width="0.13" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

/** Rzut modułów z oznaczeniami (panele do druku albo symbol modułu). */
function drawPlan(items, X, Y, idPrefix, cutId, panelsByModule, en) {
    const counters = { bar: 0, corner: 0, shelf: 0, fridge: 0 };
    let shapes = '', labels = '';
    items.forEach((it, i) => {
        counters[it.type]++;
        const tag = `${TYPE_STYLE[it.type].label[en ? 'en' : 'pl']}${counters[it.type]}`;
        shapes += planModule(it.ex, X, Y, it.type, `${idPrefix}${i}`);
        const panels = panelsByModule.get(it.m.id);
        if (panels) {
            labels += planPanelMarks(it, panels, X, Y, cutId);
            return;
        }
        const cx = (X(it.x0 / 100) + X(it.x1 / 100)) / 2, cy = (Y(it.z0 / 100) + Y(it.z1 / 100)) / 2;
        const pw = Math.abs(X(it.x1 / 100) - X(it.x0 / 100)), ph = Math.abs(Y(it.z1 / 100) - Y(it.z0 / 100));
        const fs = Math.max(1.5, Math.min(2.4, Math.min(pw, ph) / 4.5));
        labels += txt(cx, cy, tag, { size: fx(fs), weight: 600, anchor: 'middle',
            extra: 'dominant-baseline="central" paint-order="stroke" stroke="#fff" stroke-width="0.6" stroke-linejoin="round"' });
    });
    return shapes + labels;
}

const scaleRatioOf = mmPerCm => Math.round(10 / mmPerCm / 5) * 5 || Math.round(10 / mmPerCm);

/** Wiersze legendy typów modułów i rodzajów krawędzi. */
function legendRows(info, en) {
    const legend = [['bar', en ? 'B – straight bar' : 'B – bar prosty'], ['corner', en ? 'C – corner' : 'N – narożnik'],
        ['shelf', en ? 'S – back shelf' : 'R – regał zaplecza'], ['fridge', en ? 'F – fridge' : 'L – lodówka']];
    legend.forEach(([k, label]) => {
        info.raw(`<rect x="${COL.x}" y="${fx(info.y - 2.2)}" width="4.2" height="2.7" fill="${TYPE_STYLE[k].fill}" stroke="${INK}" stroke-width="0.18"/>`
            + txt(COL.x + 7, info.y, label, { size: 2.3, fill: INK2 }), 3.9);
    });
    info.raw(`<line x1="${COL.x}" y1="${fx(info.y - 0.8)}" x2="${COL.x + 4.2}" y2="${fx(info.y - 0.8)}" stroke="#3a3a3a" stroke-width="0.2"/>`
        + txt(COL.x + 7, info.y, en ? 'Edges visible from above' : 'Krawędzie widoczne z góry', { size: 2.3, fill: INK2 }), 3.9);
    info.raw(`<line x1="${COL.x}" y1="${fx(info.y - 0.8)}" x2="${COL.x + 4.2}" y2="${fx(info.y - 0.8)}" stroke="#a6a6a6" stroke-width="0.2" stroke-dasharray="0.9 0.6"/>`
        + txt(COL.x + 7, info.y, en ? 'Lower or hidden edges' : 'Krawędzie niższe, ukryte', { size: 2.3, fill: INK2 }), 3.9);
}

// ── Arkusze układów (wymiary całości; bez wymiarów poszczególnych modułów) ──
/** Dzieli moduły na układy (zestawy: bar z regałami) wg numeru układu. */
function groupLayouts(items) {
    const map = new Map();
    items.forEach(it => {
        const key = it.m.groupId != null ? it.m.groupId : 'none';
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(it);
    });
    return [...map.values()].map(list => {
        const x0 = Math.min(...list.map(i => i.x0)), x1 = Math.max(...list.map(i => i.x1));
        const z0 = Math.min(...list.map(i => i.z0)), z1 = Math.max(...list.map(i => i.z1));
        const y0 = Math.min(...list.map(i => i.box.min.y)), y1 = Math.max(...list.map(i => i.box.max.y));
        return { items: list, x0, x1, z0, z1, W: x1 - x0, D: z1 - z0, H: (y1 - y0) * 100 };
    }).sort((a, b) => a.x0 - b.x0 || a.z0 - b.z0 || a.x1 - b.x1 || a.z1 - b.z1);
}

function layoutSheets(groups, pageStart, totalPages, lang, panelsByModule, date) {
    const en = lang === 'en';
    const cmTxt = v => formatCm(r1(v), lang);
    let sheets = '';
    groups.forEach((grp, gi) => {
        const cut = `ly-cut-${gi}`;
        const area = { x: 36, y: 38, w: 166, h: 132 };
        const sc = Math.min(MAX_PLAN_SCALE, area.w / Math.max(grp.W, 1), area.h / Math.max(grp.D, 1)); // mm na cm
        const ox = area.x + (area.w - grp.W * sc) / 2, oy = area.y + (area.h - grp.D * sc) / 2;
        const X = x => ox + (x * 100 - grp.x0) * sc;
        const Y = z => oy + (z * 100 - grp.z0) * sc;
        const gx0 = ox, gx1 = ox + grp.W * sc, gy0 = oy, gy1 = oy + grp.D * sc;

        const plan = drawPlan(grp.items, X, Y, `ly${gi}m`, cut, panelsByModule, en);
        let dims = dimLine('x', gx0, gx1, gy1 + 9, gy1, `${cmTxt(grp.W)}`);
        dims += dimLine('y', gy0, gy1, gx0 - 9, gx0, `${cmTxt(grp.D)}`);

        const info = infoColumn(17.2);
        info.section(`${en ? 'Layout' : 'Układ'} ${gi + 1}`);
        info.row(en ? 'Width' : 'Szerokość', `${cmTxt(grp.W)} cm`);
        info.row(en ? 'Depth' : 'Głębokość', `${cmTxt(grp.D)} cm`);
        info.row(en ? 'Height' : 'Wysokość', `${cmTxt(grp.H)} cm`);
        info.row(en ? 'Items' : 'Elementy', `${grp.items.length}`, true);
        info.gap();
        const count = t => grp.items.filter(i => i.type === t).length;
        const names = { bar: en ? 'Straight bars' : 'Bary proste', corner: en ? 'Corners 90°' : 'Narożniki 90°',
            shelf: en ? 'Back shelves' : 'Regały zaplecza', fridge: en ? 'Fridges' : 'Lodówki' };
        info.section(en ? 'Modules' : 'Moduły');
        Object.keys(names).forEach(k => { if (count(k)) info.row(names[k], `${count(k)}`); });
        info.gap();
        if (grp.items.some(it => panelsByModule.has(it.m.id))) {
            info.section(en ? 'Print panels' : 'Panele do druku');
            info.raw(cutLegend(COL.x, info.y, cut, en), 9.6);
        }

        // Widok poglądowy układu w wolnej części kolumny
        let mini = '';
        const top = info.y + 5, bottom = 152;
        if (bottom - top >= 26) {
            const frame = { x: COL.x, y: top, w: COL.r - COL.x, h: bottom - top };
            const g = guestDirection(grp.items.map(i => i.m));
            const az = Math.atan2(g.x, g.z) * 180 / Math.PI;
            mini = viewCaption(frame, null, en ? 'Guest side view' : 'Widok od gości', en ? 'Not to scale' : 'Bez skali')
                + renderAxonView(grp.items, az + 35, 30, frame, `ly-clip-${gi}`);
        }

        sheets += `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SHEET_W} ${SHEET_H}" width="100%" font-family="Montserrat, Arial, sans-serif" class="tech-drawing-svg" style="font-variant-numeric: tabular-nums">
            <defs>${cutMarker(cut)}</defs>
            ${sheetChrome(pageStart + gi, `${en ? 'Layout dimensions' : 'Wymiary układu'} ${gi + 1}`,
                en ? 'Top view in its own scale · overall layout dimensions in cm' : 'Rzut z góry w osobnej skali · wymiary całego układu w cm')}
            ${plan}${dims}
            ${scaleBar(14, 190, sc * 100, lang)}
            ${info.svg}${mini}
            ${titleBlock({ en, title: en ? 'Layout dimensions' : 'Wymiary układu', sheet: pageStart + gi, total: totalPages, scaleTxt: `≈ 1:${scaleRatioOf(sc)}`, date })}
        </svg>`;
    });
    return sheets;
}

export function buildTechDrawingSVG(barBuilder, brandingManager, lang = 'pl', opts = {}) {
    const en = lang === 'en';
    const modules = barBuilder.modules || [];
    if (!modules.length) return null;
    const spec = opts.printSpec ?? computePrintSpec(brandingManager);
    const panelsByModule = new Map();
    [...spec.bars, ...spec.shelves].forEach(run => {
        run.panels.forEach((panel, index) => {
            if (!panelsByModule.has(panel.moduleId)) panelsByModule.set(panel.moduleId, []);
            panelsByModule.get(panel.moduleId).push({ ...panel, isStart: index === 0 });
        });
    });

    const items = modules.map(m => {
        const ex = extractModule(m);
        return { m, ex, type: typeOf(m.modelKey), box: ex.box };
    }).filter(it => it.ex.parts.length && isFinite(it.box.min.x));
    if (!items.length) return null;
    items.forEach(it => {
        it.x0 = it.box.min.x * 100; it.x1 = it.box.max.x * 100;
        it.z0 = it.box.min.z * 100; it.z1 = it.box.max.z * 100;
    });

    const minX = Math.min(...items.map(i => i.x0)), maxX = Math.max(...items.map(i => i.x1));
    const minZ = Math.min(...items.map(i => i.z0)), maxZ = Math.max(...items.map(i => i.z1));
    const W = maxX - minX, D = maxZ - minZ;
    const cmTxt = v => formatCm(r1(v), lang);

    // Arkusz A4 poziomo w jednostkach SVG (mm): 297 × 210
    const draw = { x: 34, y: 38, w: 170, h: 78 };
    const scale = Math.min(MAX_PLAN_SCALE, draw.w / Math.max(W, 1), draw.h / Math.max(D, 1)); // mm na cm
    const ox = draw.x + (draw.w - W * scale) / 2;
    const oy = draw.y + (draw.h - D * scale) / 2;
    const X = x => ox + (x * 100 - minX) * scale;
    const Y = z => oy + (z * 100 - minZ) * scale;

    const plan = drawPlan(items, X, Y, 'pm', 'plan-cut', panelsByModule, en);

    // Wymiary całości
    const gx0 = X(minX / 100), gx1 = X(maxX / 100), gy0 = Y(minZ / 100), gy1 = Y(maxZ / 100);
    let dims = dimLine('x', gx0, gx1, gy0 - 7, gy0, `${cmTxt(W)}`);
    dims += dimLine('y', gy0, gy1, gx0 - 8, gx0, `${cmTxt(D)}`);

    // Obwiednie i wymiary układów (gdy na scenie jest więcej niż jeden)
    const layouts = groupLayouts(items);
    let layoutDims = '';
    if (layouts.length > 1) {
        layouts.forEach((L, i) => {
            const pad = 1.4;
            const lx0 = X(L.x0 / 100) - pad, lx1 = X(L.x1 / 100) + pad;
            const ly0 = Y(L.z0 / 100) - pad, ly1 = Y(L.z1 / 100) + pad;
            layoutDims += `<rect x="${fx(lx0)}" y="${fx(ly0)}" width="${fx(lx1 - lx0)}" height="${fx(ly1 - ly0)}" fill="none" stroke="${LINE2}" stroke-width="0.18" stroke-dasharray="1.6 0.9"/>`;
            layoutDims += txt(lx0, ly0 - 1, `${en ? 'L' : 'U'}${i + 1}`, { size: 2.2, weight: 700, fill: ACCENT });
            const sub = { color: INK2, size: 2.1, weight: 500 };
            layoutDims += dimLine('x', lx0 + pad, lx1 - pad, ly1 + 3.2, ly1, cmTxt(L.W), sub);
            const rx = lx1 + 3.2, ry = (ly0 + ly1) / 2;
            layoutDims += `<path d="M${fx(lx1 + 0.6)} ${fx(ly0 + pad)}L${fx(rx + 1.6)} ${fx(ly0 + pad)}M${fx(lx1 + 0.6)} ${fx(ly1 - pad)}L${fx(rx + 1.6)} ${fx(ly1 - pad)}" stroke="${LINE2}" stroke-width="0.13"/>`
                + `<path d="M${fx(rx)} ${fx(ly0 + pad - 1.6)}L${fx(rx)} ${fx(ly1 - pad + 1.6)}M${fx(rx - 0.9)} ${fx(ly0 + pad + 0.9)}L${fx(rx + 0.9)} ${fx(ly0 + pad - 0.9)}M${fx(rx - 0.9)} ${fx(ly1 - pad + 0.9)}L${fx(rx + 0.9)} ${fx(ly1 - pad - 0.9)}" stroke="${INK2}" stroke-width="0.2" fill="none"/>`
                + txt(rx + 2.4, ry, cmTxt(L.D), { ...sub, fill: INK2, anchor: 'middle', extra: `transform="rotate(90 ${fx(rx + 2.4)} ${fx(ry)})"` });
        });
    }

    // Widoki przestrzenne: od strony gości i od zaplecza (kadr obejmuje wszystkie moduły)
    const g = guestDirection(modules);
    const az0 = Math.atan2(g.x, g.z) * 180 / Math.PI;
    const f1 = { x: 14, y: 138, w: 94, h: 59 }, f2 = { x: 116, y: 138, w: 94, h: 59 };
    const notToScale = en ? 'Not to scale' : 'Bez skali';
    const views = viewCaption(f1, 2, en ? 'View from the guest side' : 'Widok od strony gości', notToScale)
        + renderAxonView(items, az0 + 35, 30, f1, 'view-guest')
        + viewCaption(f2, 3, en ? 'View from the back of the bar' : 'Widok od zaplecza', notToScale)
        + renderAxonView(items, az0 + 145, 30, f2, 'view-back')
        + `<line x1="112" y1="133" x2="112" y2="198" stroke="${RULE}" stroke-width="0.2"/>`;

    // Kolumna informacji
    const stats = barBuilder.getStats();
    const info = infoColumn(17.2);
    info.section(en ? 'Bill of modules' : 'Zestawienie modułów');
    info.row(en ? 'Straight bars 150 cm' : 'Bary proste 150 cm', `${stats.BAR_STRAIGHT}`);
    info.row(en ? 'Corners 90°' : 'Narożniki 90°', `${stats.BAR_CORNER}`);
    info.row(en ? 'Back shelves' : 'Regały zaplecza', `${stats.BACK_SHELF}`);
    info.row(en ? 'Fridges' : 'Lodówki', `${(stats.BACK_FRIDGE || 0) + (stats.BACK_FRIDGE_SLIM || 0)}`);
    info.row(en ? 'Bar front length' : 'Długość frontu baru', `${formatCm(stats.totalFrontMeters * 100, lang)} cm`, true);
    info.gap();
    info.section(en ? 'Overall footprint' : 'Gabaryt łączny');
    info.row(en ? 'Width × depth' : 'Szer. × gł.', `${cmTxt(W)} × ${cmTxt(D)} cm`, true);
    if (layouts.length > 1) {
        info.gap();
        info.section(en ? 'Layouts (W × D)' : 'Układy (szer. × gł.)');
        layouts.slice(0, 6).forEach((L, i) => {
            info.row(`${en ? 'L' : 'U'}${i + 1} · ${L.items.length} ${en ? 'items' : 'el.'}`, `${cmTxt(L.W)} × ${cmTxt(L.D)} cm`);
        });
        if (layouts.length > 6) info.row(`+${layouts.length - 6}`, en ? 'see next sheets' : 'na kolejnych arkuszach');
    }
    if (panelsByModule.size) {
        info.gap();
        info.section(en ? 'Print panels' : 'Panele do druku');
        info.raw(cutLegend(COL.x, info.y, 'plan-cut', en), 9.6);
        // Ciągi do druku z literami boków (te same litery co w panelu Właściwości).
        const runs = [...spec.bars, ...spec.shelves].filter(run => run.panels.length);
        const legendHeight = 3.4 + 5.6 + 6 * 3.9;
        const fit = Math.max(0, Math.floor((152 - legendHeight - info.y - 3.4 - 5.6) / 4.3));
        if (runs.length && fit >= 2) {
            info.gap();
            info.section(en ? 'Print runs' : 'Ciągi do druku');
            const shown = runs.length > fit ? runs.slice(0, fit - 1) : runs;
            shown.forEach(run => {
                const first = run.panels[0].label, last = run.panels.at(-1).label;
                const name = run.sides?.length ? `${en ? (run.sides.length > 1 ? 'Sides' : 'Side') : (run.sides.length > 1 ? 'Boki' : 'Bok')} ${run.sides.join('+')}` : '—';
                info.row(name, `${first === last ? first : `${first}–${last}`} · ${cmTxt(run.total)} cm`);
            });
            if (shown.length < runs.length) info.row(`+${runs.length - shown.length}`, en ? 'see the graphics list' : 'w zestawieniu grafik');
        }
    }
    info.gap();
    info.section(en ? 'Legend' : 'Legenda');
    legendRows(info, en);

    const date = new Date().toLocaleDateString(en ? 'en-GB' : 'pl-PL');
    const totalPages = 1 + layouts.length;

    const overview = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SHEET_W} ${SHEET_H}" width="100%" font-family="Montserrat, Arial, sans-serif" class="tech-drawing-svg" style="font-variant-numeric: tabular-nums">
  <defs>${cutMarker('plan-cut')}</defs>
  ${sheetChrome(1, en ? 'Top view and views' : 'Rzut z góry i widoki',
      en ? 'Bar area technical drawing · dimensions in cm · check on site before production' : 'Rysunek techniczny strefy barowej · wymiary w cm · przed produkcją zweryfikuj na miejscu')}
  ${plan}
  ${dims}
  ${layoutDims}
  ${scaleBar(14, 123.5, scale * 100, lang)}
  ${cap(draw.x + draw.w, 125, en ? 'Bar front = guest side' : 'Front baru = strona gości', { anchor: 'end', size: 1.7 })}
  <line x1="${SHEET_FRAME.x0}" y1="130" x2="${COL.rule}" y2="130" stroke="${HAIR}" stroke-width="0.2"/>
  ${views}
  ${info.svg}
  ${titleBlock({ en, title: en ? 'Technical drawing' : 'Rysunek techniczny', sheet: 1, total: totalPages, scaleTxt: `≈ 1:${scaleRatioOf(scale)}`, date })}
</svg>`;
    return overview + layoutSheets(layouts, 2, totalPages, lang, panelsByModule, date);
}

export const DRAWING_FONT_LINK = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap">';

/** Otwiera rysunek w nowym oknie z ustawieniem A4 poziomo i wywołuje drukowanie (zapis do PDF z okna druku). */
export function printTechDrawing(svg, lang = 'pl') {
    const win = window.open('', '_blank');
    if (!win) return false;
    const title = lang === 'en' ? 'Technical drawing – Art Bar Solutions' : 'Rysunek techniczny – Art Bar Solutions';
    writePrintDocument(win, `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>${title}</title>
${DRAWING_FONT_LINK}
<style>@page { size: A4 landscape; margin: 0; } html, body { margin: 0; background: #fff; } .tech-drawing-svg { width: 297mm; height: 210mm; display: block; break-inside: avoid; } .tech-drawing-svg + .tech-drawing-svg { break-before: page; }</style>
</head><body>${svg}<script>window.onload = function () { var go = function () { setTimeout(function () { window.print(); }, 150); }; (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go, go); };<\/script></body></html>`);
    return true;
}
