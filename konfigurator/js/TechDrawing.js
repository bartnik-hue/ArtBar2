import * as THREE from 'three';
import { computePrintSpec, describeSequence, formatCm } from './PrintSpec.js';

/**
 * Rysunek techniczny strefy barowej (A4 poziomo, jednostki SVG = mm):
 *  - rzut z góry z prawdziwej geometrii modułów (obrys + szkielet, linie niższe kreskowane),
 *  - dwa poglądowe widoki aksonometryczne (od strony gości i od zaplecza) w tej samej stylistyce.
 * Kadr widoków 3D jest liczony z wierzchołków wszystkich modułów, więc zawsze obejmuje całą scenę.
 * Pomijane są światła LED, poświaty, logo i elementy pomocnicze.
 */

const TYPE_STYLE = {
    bar:    { fill: '#fbf3e2', stroke: '#8a6a2c', label: { pl: 'B', en: 'B' } },
    corner: { fill: '#f6e7c8', stroke: '#8a6a2c', label: { pl: 'N', en: 'C' } },
    shelf:  { fill: '#eceff3', stroke: '#4a5562', label: { pl: 'R', en: 'S' } },
    fridge: { fill: '#e3f0fb', stroke: '#2f6690', label: { pl: 'L', en: 'F' } }
};

function typeOf(modelKey) {
    if (modelKey === 'BAR_STRAIGHT') return 'bar';
    if (modelKey && modelKey.startsWith('BAR_CORNER')) return 'corner';
    if (modelKey === 'BACK_SHELF') return 'shelf';
    if (modelKey && modelKey.startsWith('BACK_FRIDGE')) return 'fridge';
    return 'bar';
}

const r1 = v => Math.round(v * 2) / 2; // zaokrąglenie do 0,5 cm
const SHEET_W = 297, SHEET_H = 210;
const MODULE_NAMES = {
    bar:    { pl: 'Bar prosty', en: 'Straight bar' },
    corner: { pl: 'Narożnik', en: 'Corner' },
    shelf:  { pl: 'Regał zaplecza', en: 'Back shelf' },
    fridge: { pl: 'Lodówka', en: 'Fridge' }
};
const EXCLUDE_NAME = /(^|[_\W])led|Led|[Gg]low|[Ll]ogo|[Bb]ottle/;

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
    return `<defs><path id="${id}" d="${tri}"/></defs>`
        + `<use href="#${id}" fill="${st.stroke}" stroke="${st.stroke}" stroke-width="0.6" stroke-linejoin="miter"/>`
        + `<use href="#${id}" fill="${st.fill}" stroke="${st.fill}" stroke-width="0.08"/>`
        + `<path d="${lo}" fill="none" stroke="#9a9a9a" stroke-width="0.12" stroke-dasharray="0.8 0.6"/>`
        + `<path d="${hi}" fill="none" stroke="#1a1a1a" stroke-width="0.2"/>`;
}

// ── Widok aksonometryczny z ukrywaniem linii niewidocznych ───────────────
function shadeColor(hex, tone) {
    const n = parseInt(hex.slice(1), 16);
    const ch = k => Math.round(((n >> k) & 255) * tone).toString(16).padStart(2, '0');
    return `#${ch(16)}${ch(8)}${ch(0)}`;
}

function renderAxonView(items, azDeg, elDeg, frame, caption) {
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
    const pad = 0.05, capH = 6;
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

    const cid = `clip${Math.round(azDeg)}`;
    return `<clipPath id="${cid}"><rect x="${frame.x}" y="${frame.y}" width="${frame.w}" height="${frame.h}"/></clipPath>`
        + `<rect x="${frame.x}" y="${frame.y}" width="${frame.w}" height="${frame.h}" fill="#fff" stroke="#bdbdbd" stroke-width="0.25"/>`
        + `<g clip-path="url(#${cid})">${fills}<path d="${lines}" fill="none" stroke="#1a1a1a" stroke-width="0.15" stroke-linecap="round"/></g>`
        + `<text x="${frame.x + 2}" y="${frame.y + 4}" font-size="2.6" font-weight="700" fill="#8a6a2c">${caption}</text>`;
}

// ── Arkusze wymiarowe: moduły osobno i układy ────────────────────────────
/** Moduł w jego własnych osiach (bez obrotu sceny), z zachowaniem rozmiaru. */
function moduleInOwnAxes(item) {
    const world = item.m.mesh.matrixWorld.clone();
    const scale = new THREE.Vector3().setFromMatrixScale(world);
    const toAxes = new THREE.Matrix4().makeScale(scale.x, scale.y, scale.z)
        .multiply(world.clone().invert());
    const box = new THREE.Box3();
    const point = new THREE.Vector3();
    const project = (vertices, measure) => {
        const projected = new Float32Array(vertices.length);
        for (let i = 0; i < vertices.length; i += 3) {
            point.fromArray(vertices, i).applyMatrix4(toAxes);
            point.toArray(projected, i);
            if (measure) box.expandByPoint(point);
        }
        return projected;
    };
    const parts = item.ex.parts.map(part => ({
        ...part,
        tris: project(part.tris, true),
        edges: project(part.edges, false)
    }));
    return { parts, box };
}

function moduleDetail(item, x, y, width, height, marker, lang) {
    const ex = moduleInOwnAxes(item);
    const size = ex.box.getSize(new THREE.Vector3());
    const scale = Math.min((width - 25) / Math.max(size.x, 0.01), (height - 29) / Math.max(size.z, 0.01));
    const x0 = x + 17 + (width - 25 - size.x * scale) / 2;
    const y0 = y + 18 + (height - 29 - size.z * scale) / 2;
    const x1 = x0 + size.x * scale, y1 = y0 + size.z * scale;
    const X = value => x0 + (value - ex.box.min.x) * scale;
    const Y = value => y0 + (value - ex.box.min.z) * scale;
    const dy = y0 - 4, dx = x0 - 5;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const cm = value => formatCm(r1(value * 100), lang) + ' cm';
    const name = MODULE_NAMES[item.type][lang === 'en' ? 'en' : 'pl'];
    const label = lang === 'en' ? 'Height' : 'Wysokość';
    return `<g class="tech-module-detail">
        <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#fff" stroke="#bbb" stroke-width="0.35"/>
        <text x="${x + 4}" y="${y + 6}" font-size="3.3" font-weight="700">${item.tag} · ${name}</text>
        ${planModule(ex, X, Y, item.type, `detail-${item.tag}`)}
        <path d="M${x0} ${dy - 1}V${y0} M${x1} ${dy - 1}V${y0} M${dx - 1} ${y0}H${x0} M${dx - 1} ${y1}H${x0}" fill="none" stroke="#777" stroke-width="0.2"/>
        <path d="M${x0} ${dy}H${x1}" fill="none" stroke="#111" stroke-width="0.3" marker-start="url(#${marker})" marker-end="url(#${marker})"/>
        <path d="M${dx} ${y0}V${y1}" fill="none" stroke="#111" stroke-width="0.3" marker-start="url(#${marker})" marker-end="url(#${marker})"/>
        <text x="${cx}" y="${dy - 1.4}" font-size="2.8" text-anchor="middle">${cm(size.x)}</text>
        <text x="${dx - 1.5}" y="${cy}" transform="rotate(-90 ${dx - 1.5} ${cy})" font-size="2.8" text-anchor="middle">${cm(size.z)}</text>
        <text x="${x + 4}" y="${y + height - 4}" font-size="2.9">${label}: ${cm(size.y)}</text>
    </g>`;
}

function moduleSheets(items, lang, pageStart, totalPages) {
    const en = lang === 'en';
    const title = en ? 'INDIVIDUAL MODULE DIMENSIONS' : 'WYMIARY POSZCZEGÓLNYCH MODUŁÓW';
    const note = en ? 'Top views in individual scales · Units: cm' : 'Rzuty z góry w osobnych skalach · Jednostki: cm';
    const perPage = 6, width = 89, height = 80;
    const count = Math.ceil(items.length / perPage);
    let sheets = '';
    for (let i = 0; i < count; i++) {
        const marker = `detail-arrow-${i}`;
        const details = items.slice(i * perPage, (i + 1) * perPage).map((item, index) =>
            moduleDetail(item, 10 + (index % 3) * 94, 24 + Math.floor(index / 3) * 86, width, height, marker, lang)
        ).join('');
        sheets += `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SHEET_W} ${SHEET_H}" width="100%" font-family="Montserrat, Arial, sans-serif" class="tech-drawing-svg">
            <defs><marker id="${marker}" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L6,3 L0,6 z" fill="#111"/></marker></defs>
            <rect width="${SHEET_W}" height="${SHEET_H}" fill="#fff"/>
            <rect x="6" y="6" width="285" height="198" fill="none" stroke="#111" stroke-width="0.5"/>
            <text x="10" y="14" font-size="4" font-weight="700">${title}</text>
            <text x="10" y="20" font-size="3" fill="#444">${note}</text>
            <text x="286" y="14" text-anchor="end" font-size="3">${pageStart + i} / ${totalPages}</text>
            ${details}
        </svg>`;
    }
    return sheets;
}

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
    });
}

/** Odcinki wymiarowe wzdłuż osi: kolejne, nienakładające się przedziały modułów. */
function chainIntervals(list, a, b) {
    const sorted = list.map(i => [i[a], i[b]]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const out = [];
    sorted.forEach(([lo, hi]) => {
        const last = out[out.length - 1];
        if (!last) { out.push([lo, hi]); return; }
        if (Math.abs(lo - last[0]) < 1 && Math.abs(hi - last[1]) < 1) return;
        const overlap = Math.min(hi, last[1]) - Math.max(lo, last[0]);
        if (overlap > 0.5 * Math.min(hi - lo, last[1] - last[0])) return;
        out.push([lo, hi]);
    });
    return out;
}

function layoutSheets(groups, pageStart, totalPages, lang) {
    const en = lang === 'en';
    const cmTxt = v => formatCm(r1(v), lang);
    const title = en ? 'LAYOUT DIMENSIONS' : 'WYMIARY UKŁADU';
    let sheets = '';
    groups.forEach((grp, gi) => {
        const mk = `ly-arr-${gi}`;
        const area = { x: 36, y: 36, w: 158, h: 112 };
        const sc = Math.min(area.w / Math.max(grp.W, 1), area.h / Math.max(grp.D, 1));
        const ox = area.x + (area.w - grp.W * sc) / 2, oy = area.y + (area.h - grp.D * sc) / 2;
        const X = x => ox + (x * 100 - grp.x0) * sc;
        const Y = z => oy + (z * 100 - grp.z0) * sc;
        const gx0 = ox, gx1 = ox + grp.W * sc, gy0 = oy, gy1 = oy + grp.D * sc;

        const counters = { bar: 0, corner: 0, shelf: 0, fridge: 0 };
        const rows = [];
        let shapes = '', labels = '';
        grp.items.forEach((it, i) => {
            counters[it.type]++;
            const st = TYPE_STYLE[it.type];
            const tag = `${st.label[en ? 'en' : 'pl']}${counters[it.type]}`;
            rows.push({ tag, w: it.x1 - it.x0, d: it.z1 - it.z0, h: (it.box.max.y - it.box.min.y) * 100 });
            shapes += planModule(it.ex, X, Y, it.type, `ly${gi}m${i}`);
            const cx = ox + ((it.x0 + it.x1) / 2 - grp.x0) * sc, cy = oy + ((it.z0 + it.z1) / 2 - grp.z0) * sc;
            const fs = Math.max(1.6, Math.min(3.2, Math.min((it.x1 - it.x0), (it.z1 - it.z0)) * sc / 4.2));
            labels += `<text x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" dominant-baseline="central" font-size="${fs.toFixed(2)}" font-weight="700" text-anchor="middle" fill="#222" paint-order="stroke" stroke="#fff" stroke-width="0.7" stroke-linejoin="round">${tag}</text>`;
        });

        const line = (x1, y1, x2, y2) => `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#111" stroke-width="0.3" marker-start="url(#${mk})" marker-end="url(#${mk})"/>`;
        const ext = (x1, y1, x2, y2) => `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#777" stroke-width="0.2" stroke-dasharray="1 0.8"/>`;
        const px = v => ox + (v - grp.x0) * sc, pz = v => oy + (v - grp.z0) * sc;
        const dimX = (lo, hi, rowY, edgeY, txt, bold) => ext(px(lo), rowY + (rowY > edgeY ? 1.5 : -1.5), px(lo), edgeY)
            + ext(px(hi), rowY + (rowY > edgeY ? 1.5 : -1.5), px(hi), edgeY)
            + line(px(lo), rowY, px(hi), rowY)
            + `<text x="${((px(lo) + px(hi)) / 2).toFixed(2)}" y="${(rowY - 1.1).toFixed(2)}" font-size="${bold ? 3.2 : 2.6}" ${bold ? 'font-weight="700"' : ''} text-anchor="middle">${txt}</text>`;
        const dimZ = (lo, hi, rowX, edgeX, txt, bold) => {
            const my = ((pz(lo) + pz(hi)) / 2).toFixed(2), tx0 = (rowX - 1.1).toFixed(2);
            return ext(rowX + (rowX > edgeX ? 1.5 : -1.5), pz(lo), edgeX, pz(lo))
                + ext(rowX + (rowX > edgeX ? 1.5 : -1.5), pz(hi), edgeX, pz(hi))
                + line(rowX, pz(lo), rowX, pz(hi))
                + `<text x="${tx0}" y="${my}" font-size="${bold ? 3.2 : 2.6}" ${bold ? 'font-weight="700"' : ''} text-anchor="middle" transform="rotate(-90 ${tx0} ${my})">${txt}</text>`;
        };

        const front = grp.items.filter(i => i.type === 'bar' || i.type === 'corner');
        const back = grp.items.filter(i => i.type === 'shelf' || i.type === 'fridge');
        let dims = '';
        if (front.length) chainIntervals(front, 'x0', 'x1').forEach(([lo, hi]) => { dims += dimX(lo, hi, gy1 + 8, gy1, cmTxt(hi - lo)); });
        dims += dimX(grp.x0, grp.x1, gy1 + 16, gy1, cmTxt(grp.W), true);
        if (back.length) chainIntervals(back, 'x0', 'x1').forEach(([lo, hi]) => { dims += dimX(lo, hi, gy0 - 8, gy0, cmTxt(hi - lo)); });
        if (front.length) chainIntervals(front, 'z0', 'z1').forEach(([lo, hi]) => { dims += dimZ(lo, hi, gx0 - 8, gx0, cmTxt(hi - lo)); });
        dims += dimZ(grp.z0, grp.z1, gx0 - 16, gx0, cmTxt(grp.D), true);
        if (back.length) chainIntervals(back, 'z0', 'z1').forEach(([lo, hi]) => { dims += dimZ(lo, hi, gx1 + 8, gx1, cmTxt(hi - lo)); });

        const tx = 222;
        let ty = 30;
        const tl = (txt, opts = '') => { const o = `<text x="${tx}" y="${ty}" font-size="2.8" ${opts}>${txt}</text>`; ty += 4.3; return o; };
        let table = tl(`${en ? 'LAYOUT' : 'UKŁAD'} ${gi + 1} (${grp.items.length} ${en ? 'items' : 'el.'})`, 'font-weight="700" fill="#8a6a2c"');
        table += tl(`${en ? 'Size (W × D × H)' : 'Gabaryt (szer. × gł. × wys.)'}:`);
        table += tl(`${cmTxt(grp.W)} × ${cmTxt(grp.D)} × ${cmTxt(grp.H)} cm`, 'font-weight="700"');
        ty += 2;
        table += tl(en ? 'ELEMENTS (W × D × H, cm)' : 'ELEMENTY (SZ. × GŁ. × WYS., cm)', 'font-weight="700" fill="#8a6a2c"');
        rows.slice(0, 34).forEach(r => { table += tl(`${r.tag}: ${cmTxt(r.w)} × ${cmTxt(r.d)} × ${cmTxt(r.h)}`, 'font-size="2.5"'); });
        if (rows.length > 34) table += tl(`… +${rows.length - 34}`, 'font-size="2.5"');

        sheets += `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SHEET_W} ${SHEET_H}" width="100%" font-family="Montserrat, Arial, sans-serif" class="tech-drawing-svg">
            <defs><marker id="${mk}" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L6,3 L0,6 z" fill="#111"/></marker></defs>
            <rect width="${SHEET_W}" height="${SHEET_H}" fill="#fff"/>
            <rect x="6" y="6" width="285" height="198" fill="none" stroke="#111" stroke-width="0.5"/>
            <line x1="216" y1="22" x2="216" y2="204" stroke="#111" stroke-width="0.35"/>
            <text x="10" y="14" font-size="4" font-weight="700">${title} ${gi + 1}</text>
            <text x="10" y="20" font-size="3" fill="#444">${en ? 'Top view in own scale · chains: front (bottom, left) and back (top, right) · Units: cm' : 'Rzut z góry w osobnej skali · łańcuchy: front (dół, lewa) i zaplecze (góra, prawa) · Jednostki: cm'}</text>
            <text x="286" y="14" text-anchor="end" font-size="3">${pageStart + gi} / ${totalPages}</text>
            ${shapes}${labels}${dims}${table}
        </svg>`;
    });
    return sheets;
}

export function buildTechDrawingSVG(barBuilder, brandingManager, lang = 'pl', opts = {}) {
    const en = lang === 'en';
    const modules = barBuilder.modules || [];
    if (!modules.length) return null;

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

    // Arkusz A4 poziomo w jednostkach SVG (mm): 297 × 210
    const sheetW = SHEET_W, sheetH = SHEET_H;
    const draw = { x: 22, y: 26, w: 190, h: 96 };
    const scale = Math.min(draw.w / Math.max(W, 1), draw.h / Math.max(D, 1)); // mm na cm
    const ox = draw.x + (draw.w - W * scale) / 2;
    const oy = draw.y + (draw.h - D * scale) / 2;
    const X = x => ox + (x * 100 - minX) * scale;
    const Y = z => oy + (z * 100 - minZ) * scale;
    const scaleRatio = Math.round(10 / scale / 5) * 5 || Math.round(10 / scale);

    const counters = { bar: 0, corner: 0, shelf: 0, fridge: 0 };
    let shapes = '', labels = '';
    items.forEach((it, idx) => {
        counters[it.type]++;
        const st = TYPE_STYLE[it.type];
        const tag = `${st.label[en ? 'en' : 'pl']}${counters[it.type]}`;
        it.tag = tag;
        const a = r1(it.x1 - it.x0), b = r1(it.z1 - it.z0);
        const w = Math.max(a, b), d = Math.min(a, b); // długość × głębokość
        const cx = ox + ((it.x0 + it.x1) / 2 - minX) * scale, cy = oy + ((it.z0 + it.z1) / 2 - minZ) * scale;
        const pw = (it.x1 - it.x0) * scale, ph = (it.z1 - it.z0) * scale;
        const fs = Math.max(1.6, Math.min(3.2, Math.min(pw, ph) / 4.2));
        shapes += planModule(it.ex, X, Y, it.type, `pm${idx}`);
        const halo = 'paint-order="stroke" stroke="#fff" stroke-width="0.7" stroke-linejoin="round"';
        labels += `<text x="${cx.toFixed(2)}" y="${(cy - fs * 0.2).toFixed(2)}" font-size="${fs.toFixed(2)}" font-weight="700" text-anchor="middle" fill="#222" ${halo}>${tag}</text>`;
        labels += `<text x="${cx.toFixed(2)}" y="${(cy + fs * 0.95).toFixed(2)}" font-size="${(fs * 0.72).toFixed(2)}" text-anchor="middle" fill="#555" ${halo}>${formatCm(w, lang)}×${formatCm(d, lang)}</text>`;
    });

    const cmTxtOv = v => formatCm(r1(v), lang);
    // Linie wymiarowe całości (zbiorcze)
    const dimTop = draw.y - 8, dimLeft = draw.x - 8;
    const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#111" stroke-width="0.3" marker-start="url(#arr)" marker-end="url(#arr)"/>`;
    const ext = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#777" stroke-width="0.2" stroke-dasharray="1 0.8"/>`;
    const gx0 = X(minX / 100), gx1 = X(maxX / 100), gy0 = Y(minZ / 100), gy1 = Y(maxZ / 100);
    let dims = '';
    dims += ext(gx0, dimTop - 2, gx0, gy0) + ext(gx1, dimTop - 2, gx1, gy0);
    dims += arrow(gx0, dimTop, gx1, dimTop);
    dims += `<text x="${((gx0 + gx1) / 2).toFixed(2)}" y="${dimTop - 1.6}" font-size="3.4" font-weight="700" text-anchor="middle">${formatCm(r1(W), lang)} cm</text>`;
    dims += ext(dimLeft - 2, gy0, gx0, gy0) + ext(dimLeft - 2, gy1, gx0, gy1);
    dims += arrow(dimLeft, gy0, dimLeft, gy1);
    const midY = ((gy0 + gy1) / 2).toFixed(2);
    dims += `<text x="${dimLeft - 1.8}" y="${midY}" font-size="3.4" font-weight="700" text-anchor="middle" transform="rotate(-90 ${dimLeft - 1.8} ${midY})">${formatCm(r1(D), lang)} cm</text>`;

    // Wymiary każdego układu osobno (gdy na scenie jest więcej niż jeden układ)
    const layouts = groupLayouts(items);
    let layoutDims = '';
    if (layouts.length > 1) {
        const ldim = (x1, y1, x2, y2) => `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#8a6a2c" stroke-width="0.25" marker-start="url(#arr)" marker-end="url(#arr)"/>`;
        layouts.forEach((L, i) => {
            const lx0 = ox + (L.x0 - minX) * scale, lx1 = ox + (L.x1 - minX) * scale;
            const ly0 = oy + (L.z0 - minZ) * scale, ly1 = oy + (L.z1 - minZ) * scale;
            const pad = 1.2;
            layoutDims += `<rect x="${(lx0 - pad).toFixed(2)}" y="${(ly0 - pad).toFixed(2)}" width="${(lx1 - lx0 + 2 * pad).toFixed(2)}" height="${(ly1 - ly0 + 2 * pad).toFixed(2)}" fill="none" stroke="#8a6a2c" stroke-width="0.3" stroke-dasharray="2 1.2"/>`;
            layoutDims += `<text x="${(lx0 - pad + 0.8).toFixed(2)}" y="${(ly0 - pad - 0.9).toFixed(2)}" font-size="2.8" font-weight="700" fill="#8a6a2c">${en ? 'L' : 'U'}${i + 1}</text>`;
            const by = ly1 + pad + 3.2;
            layoutDims += ldim(lx0, by, lx1, by)
                + `<text x="${((lx0 + lx1) / 2).toFixed(2)}" y="${(by - 0.9).toFixed(2)}" font-size="2.5" fill="#6b5320" text-anchor="middle">${cmTxtOv(L.W)}</text>`;
            const rx = lx1 + pad + 3.2, ry = ((ly0 + ly1) / 2).toFixed(2);
            layoutDims += ldim(rx, ly0, rx, ly1)
                + `<text x="${(rx + 2.6).toFixed(2)}" y="${ry}" font-size="2.5" fill="#6b5320" text-anchor="middle" transform="rotate(90 ${(rx + 2.6).toFixed(2)} ${ry})">${cmTxtOv(L.D)}</text>`;
        });
    }

    // Widoki przestrzenne: od strony gości i od zaplecza (kadr obejmuje wszystkie moduły)
    const g = guestDirection(modules);
    const az0 = Math.atan2(g.x, g.z) * 180 / Math.PI;
    const row = { y: 131, h: 67 };
    const view1 = renderAxonView(items, az0 + 35, 30, { x: 12, y: row.y, w: 98, h: row.h },
        en ? 'VIEW 1 – FROM THE GUEST SIDE (NOT TO SCALE)' : 'WIDOK 1 – OD STRONY GOŚCI (BEZ SKALI)');
    const view2 = renderAxonView(items, az0 + 145, 30, { x: 114, y: row.y, w: 98, h: row.h },
        en ? 'VIEW 2 – FROM THE BACK OF THE BAR (NOT TO SCALE)' : 'WIDOK 2 – OD ZAPLECZA (BEZ SKALI)');

    // Tabelka po prawej
    const stats = barBuilder.getStats();
    const spec = computePrintSpec(brandingManager);
    const tx = 222;
    let ty = 30;
    const line = (txt, opts = '') => { const out = `<text x="${tx}" y="${ty}" font-size="3" ${opts}>${txt}</text>`; ty += 4.6; return out; };
    let table = '';
    table += line(en ? 'BILL OF MODULES' : 'ZESTAWIENIE MODUŁÓW', 'font-weight="700" fill="#8a6a2c"');
    table += line(`${en ? 'Straight bars (150 cm)' : 'Bary proste (150 cm)'}: ${stats.BAR_STRAIGHT}`);
    table += line(`${en ? 'Corners 90°' : 'Narożniki 90°'}: ${stats.BAR_CORNER}`);
    table += line(`${en ? 'Back shelves' : 'Regały zaplecza'}: ${stats.BACK_SHELF}`);
    table += line(`${en ? 'Fridges' : 'Lodówki'}: ${(stats.BACK_FRIDGE || 0) + (stats.BACK_FRIDGE_SLIM || 0)}`);
    table += line(`${en ? 'Bar front length' : 'Długość frontu baru'}: ${formatCm(stats.totalFrontMeters * 100, lang)} cm`, 'font-weight="700"');
    ty += 2;
    table += line(en ? 'OVERALL FOOTPRINT – ALL LAYOUTS' : 'GABARYT ŁĄCZNY – WSZYSTKIE UKŁADY', 'font-weight="700" fill="#8a6a2c"');
    table += line(`${formatCm(r1(W), lang)} × ${formatCm(r1(D), lang)} cm`);
    if (layouts.length > 1) {
        ty += 2;
        table += line(en ? 'LAYOUTS (W × D)' : 'UKŁADY (SZ. × GŁ.)', 'font-weight="700" fill="#8a6a2c"');
        layouts.slice(0, 6).forEach((L, i) => {
            table += line(`${en ? 'L' : 'U'}${i + 1}: ${cmTxtOv(L.W)} × ${cmTxtOv(L.D)} cm · ${L.items.length} ${en ? 'items' : 'el.'}`, 'font-size="2.7"');
        });
        if (layouts.length > 6) table += line(`… +${layouts.length - 6}`, 'font-size="2.7"');
    }
    ty += 2;
    if (spec.bars.length) {
        table += line(en ? 'BAR RUNS' : 'CIĄGI BARU', 'font-weight="700" fill="#8a6a2c"');
        spec.bars.forEach((run, i) => {
            const words = `${i + 1}. ${describeSequence(run.parts, lang)}`.split(' ');
            let rowTxt = '';
            words.forEach(wd => {
                if ((rowTxt + ' ' + wd).trim().length > 38) { table += line(rowTxt.trim(), 'font-size="2.6"'); rowTxt = '   '; }
                rowTxt += ' ' + wd;
            });
            if (rowTxt.trim()) table += line(rowTxt.trim(), 'font-size="2.6"');
        });
    }
    ty += 2;
    table += line(en ? 'LEGEND' : 'LEGENDA', 'font-weight="700" fill="#8a6a2c"');
    const legend = [['bar', en ? 'B – straight bar' : 'B – bar prosty'], ['corner', en ? 'C – corner' : 'N – narożnik'],
        ['shelf', en ? 'S – back shelf' : 'R – regał'], ['fridge', en ? 'F – fridge' : 'L – lodówka']];
    legend.forEach(([k, txt]) => {
        table += `<rect x="${tx}" y="${ty - 2.6}" width="4" height="3" fill="${TYPE_STYLE[k].fill}" stroke="${TYPE_STYLE[k].stroke}" stroke-width="0.3"/>`;
        table += `<text x="${tx + 6}" y="${ty}" font-size="2.8">${txt}</text>`;
        ty += 4.4;
    });
    table += `<line x1="${tx}" y1="${ty - 1}" x2="${tx + 6}" y2="${ty - 1}" stroke="#1a1a1a" stroke-width="0.3"/><text x="${tx + 8}" y="${ty}" font-size="2.6">${en ? 'edges visible from above' : 'krawędzie widoczne z góry'}</text>`;
    ty += 4.2;
    table += `<line x1="${tx}" y1="${ty - 1}" x2="${tx + 6}" y2="${ty - 1}" stroke="#9a9a9a" stroke-width="0.3" stroke-dasharray="1.2 0.8"/><text x="${tx + 8}" y="${ty}" font-size="2.6">${en ? 'lower / hidden edges' : 'krawędzie niższe, ukryte'}</text>`;

    const date = new Date().toLocaleDateString(en ? 'en-GB' : 'pl-PL');
    const title = en ? 'TECHNICAL DRAWING – TOP VIEW' : 'RYSUNEK TECHNICZNY – RZUT Z GÓRY';

    const overview = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sheetW} ${sheetH}" width="100%" font-family="Montserrat, Arial, sans-serif" class="tech-drawing-svg">
  <defs><marker id="arr" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L6,3 L0,6 z" fill="#111"/></marker>
  <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0 L0 0 0 5" fill="none" stroke="#eee" stroke-width="0.2"/></pattern></defs>
  <rect x="0" y="0" width="${sheetW}" height="${sheetH}" fill="#fff"/>
  <rect x="6" y="6" width="${sheetW - 12}" height="${sheetH - 12}" fill="url(#grid)" stroke="#111" stroke-width="0.5"/>
  <line x1="216" y1="6" x2="216" y2="${sheetH - 6}" stroke="#111" stroke-width="0.35"/>
  <line x1="6" y1="128" x2="216" y2="128" stroke="#111" stroke-width="0.25"/>
  ${shapes}
  ${labels}
  ${dims}
  ${layoutDims}
  <text x="${(draw.x + draw.w / 2)}" y="125.6" font-size="2.4" text-anchor="middle" fill="#666">${en ? 'Front of the bar (guests side) – check on site' : 'Front baru (strona gości) – zweryfikuj na miejscu'}</text>
  ${view1}
  ${view2}
  ${table}
  <rect x="216" y="${sheetH - 34}" width="${sheetW - 222}" height="28" fill="#fff" stroke="#111" stroke-width="0.35"/>
  <text x="${tx}" y="${sheetH - 27}" font-size="3.3" font-weight="700">Art Bar Solutions</text>
  <text x="${tx}" y="${sheetH - 22}" font-size="2.6">${title}</text>
  <text x="${tx}" y="${sheetH - 17.5}" font-size="2.6">${en ? 'Units: cm' : 'Jednostki: cm'} · ${en ? 'Plan scale' : 'Skala rzutu'} ≈ 1:${scaleRatio} (A4)</text>
  <text x="${tx}" y="${sheetH - 13}" font-size="2.6">${en ? 'Date' : 'Data'}: ${date}</text>
  <text x="${tx}" y="${sheetH - 8.5}" font-size="2.2" fill="#666">${en ? 'Generated by the 3D bar configurator' : 'Wygenerowano w konfiguratorze baru 3D'}</text>
</svg>`;
    const modulePages = opts.moduleSheets === false ? 0 : Math.ceil(items.length / 6);
    const totalPages = 1 + layouts.length + modulePages;
    // Tagi modułów (B1, N1, R1...) potrzebne arkuszom pojedynczych modułów ustawia pętla rzutu powyżej
    return overview + layoutSheets(layouts, 2, totalPages, lang) + (modulePages ? moduleSheets(items, lang, 2 + layouts.length, totalPages) : '');
}

/** Otwiera rysunek w nowym oknie z ustawieniem A4 poziomo i wywołuje drukowanie (zapis do PDF z okna druku). */
export function printTechDrawing(svg, lang = 'pl') {
    const win = window.open('', '_blank');
    if (!win) return false;
    const title = lang === 'en' ? 'Technical drawing – Art Bar Solutions' : 'Rysunek techniczny – Art Bar Solutions';
    win.document.write(`<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>${title}</title>
<style>@page { size: A4 landscape; margin: 0; } html, body { margin: 0; background: #fff; } svg { width: 297mm; height: 210mm; display: block; }</style>
</head><body>${svg}<script>window.onload = function () { setTimeout(function () { window.print(); }, 200); };<\/script></body></html>`);
    win.document.close();
    return true;
}
