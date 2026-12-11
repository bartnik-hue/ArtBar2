// Generator osobnych stron aktualności (SEO + linki do udostępniania).
//
// Źródło danych: tablica artbarNewsDatabase w assets/js/site.js (ta sama, z której korzysta strona).
// Uruchomienie: node aktualizuj-aktualnosci.mjs   (albo dwuklik w aktualizuj-aktualnosci.bat)
//
// Co robi:
//  1. Nadaje każdemu wpisowi bez pola `slug` czytelny adres (z tytułu) i zapisuje go w site.js.
//  2. Tworzy aktualnosci/<slug>/index.html dla każdego wpisu (treść w HTML, meta SEO, Open Graph, JSON-LD).
//  3. Wpisuje do aktualnosci.html statyczną listę linków (dla Google i bez JavaScriptu).
//  4. Odświeża sitemap.xml i robots.txt.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SITE = 'https://artbar.com.pl/';
const SITE_JS = path.join(ROOT, 'assets/js/site.js');
const OUT_DIR = path.join(ROOT, 'aktualnosci');
const TEMPLATE = path.join(ROOT, 'realizacje/circoloco-warsaw-2026/index.html');
const OG_DIR = 'assets/images/aktualnosci/og';

// ---------- 1. Dane ----------
let siteJs = fs.readFileSync(SITE_JS, 'utf8');
const START = 'const artbarNewsDatabase = [';
const startIdx = siteJs.indexOf(START);
const endIdx = siteJs.indexOf('\n    ];', startIdx);
if (startIdx < 0 || endIdx < 0) throw new Error('Nie znaleziono artbarNewsDatabase w site.js');
const arrayText = siteJs.slice(startIdx + START.length - 1, endIdx + 6);
const news = new Function(`return ${arrayText}`)();

const PL = { ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z' };
function slugify(text) {
  const base = text.toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[ąćęłńóśźż]/g, (c) => PL[c])
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (base.length <= 70) return base;
  return base.slice(0, 70).replace(/-[^-]*$/, '');
}

// Nadaj brakujące slugi (unikalne) i zapisz je w site.js zaraz po `id:`
const used = new Set(news.filter((n) => n.slug).map((n) => n.slug));
let added = 0;
for (const item of news) {
  if (item.slug) continue;
  let slug = slugify(item.title);
  if (used.has(slug)) {
    const year = (item.date.match(/(\d{4})\s*$/) || [])[1];
    slug = year && !slug.endsWith(year) ? `${slug}-${year}` : `${slug}-${item.num}`;
  }
  used.add(slug);
  item.slug = slug;
  const idLine = `id: '${item.id}',`;
  const pos = siteJs.indexOf(idLine, startIdx);
  if (pos < 0) throw new Error(`Brak linii id dla ${item.id}`);
  const lineStart = siteJs.lastIndexOf('\n', pos) + 1;
  const indent = siteJs.slice(lineStart, pos);
  siteJs = siteJs.slice(0, pos + idLine.length) + `\n${indent}slug: '${slug}',` + siteJs.slice(pos + idLine.length);
  added++;
}
if (added) fs.writeFileSync(SITE_JS, siteJs);

// ---------- 2. Pomocnicze ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s) => String(s ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const canon = (s) => s.replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
function cut(text, max = 158) {
  const t = strip(text);
  if (t.length <= max) return t;
  return t.slice(0, max).replace(/\s+\S*$/, '').replace(/[,;:–-]$/, '') + '…';
}
// Ścieżki względne z danych (assets/..., realizacje/...) -> z podstrony aktualnosci/<slug>/
const rel = (p) => (!p || /^(https?:|mailto:|tel:|#|\/|data:)/.test(p) ? p : `../../${p}`);
const fixLinks = (html) => String(html).replace(/(href|src)="([^"]+)"/g, (m, a, v) => `${a}="${rel(v)}"`);
const abs = (p) => (/^https?:/.test(p) ? p : SITE + p.replace(/^\.?\//, ''));

function isoDate(dateStr) {
  const nums = (dateStr.match(/\d+/g) || []).map(Number);
  const year = nums.findLast((n) => n > 1900);
  if (!year) return null;
  const yi = nums.lastIndexOf(year);
  const month = nums[yi - 1] && nums[yi - 1] <= 12 ? nums[yi - 1] : 1;
  const day = nums[yi - 2] && nums[yi - 2] <= 31 ? nums[yi - 2] : 1;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function youTubeEmbed(url) {
  const m = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([a-zA-Z0-9_-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&modestbranding=1&playsinline=1` : url;
}

function paragraphsHtml(text, { skipLead } = {}) {
  const paras = String(text || '').split(/\n\s*\n/).filter((p) => p.trim()).map(norm);
  if (skipLead) {
    const nlead = norm(skipLead);
    const cl = canon(skipLead);
    while (paras.length) {
      const p0 = paras[0];
      const cp0 = canon(p0);
      if (nlead.includes(p0) || (cl && cp0 && cl.includes(cp0))) paras.shift();
      else if (p0.startsWith(nlead)) {
        const rest = p0.slice(nlead.length).trim();
        if (rest) paras[0] = rest; else paras.shift();
        break;
      } else break;
    }
  }
  return paras.map((p) => {
    if (/^#{1,3}\s+/.test(p)) return `<h2 class="news-subheading">${fixLinks(p.replace(/^#{1,3}\s+/, '').replace(/<\/?strong>/g, ''))}</h2>`;
    return `<p>${fixLinks(p)}</p>`;
  }).join('\n        ');
}

function bulletsHtml(item) {
  if (!item.bullets || !item.bullets.length) return '';
  let title = (item.bulletsTitle || '').trim();
  let subtitle = (item.bulletsSubtitle || '').trim();
  if (!subtitle && title) {
    if (/<\/?br\s*\/?>/i.test(title)) { const p = title.split(/<\/?br\s*\/?>/i); title = p[0].trim(); subtitle = p.slice(1).join(' ').trim(); }
    else if (title.includes('\n')) { const p = title.split('\n'); title = p[0].trim(); subtitle = p.slice(1).join(' ').trim(); }
    else if (/^Zakres prac:\s*(.+)$/i.test(title)) { subtitle = title.match(/^Zakres prac:\s*(.+)$/i)[1].trim(); title = 'Zakres prac'; }
  }
  title = title.replace(/:$/, '').trim();
  if (!title && !subtitle) title = 'Zakres realizacji';
  const items = item.bullets.map((b) => {
    let t = b.trim().replace(/[,;]\s*$/, '');
    t = t.replace(/\((https?:\/\/[^\s)]+)\)/g, (m, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">odwiedź stronę</a>`);
    t = fixLinks(t).replace(/^<strong>([^<]*?):\s*<\/strong>\s*/, '$1: ');
    const ci = t.indexOf(':');
    const aPos = t.indexOf('<a');
    if (ci > 0 && (aPos < 0 || ci < aPos) && !t.slice(0, ci).includes('<')) {
      const head = t.slice(0, ci).trim();
      const desc = t.slice(ci + 1).trim();
      if (desc) return `<li><strong>${head}:</strong> ${desc}</li>`;
    }
    return `<li>${t.replace(/^([a-ząćęłńóśźż])/i, (m) => m.toUpperCase())}</li>`;
  }).join('\n          ');
  return `
      <section class="news-scope" aria-label="${esc(strip(title || 'Zakres'))}">
        ${title ? `<h2 class="news-subheading">${title}</h2>` : ''}
        ${subtitle ? `<p class="news-scope-intro">${fixLinks(subtitle)}</p>` : ''}
        <ul>
          ${items}
        </ul>
      </section>`;
}

function ctaParts(item) {
  if (!item.footerNote) return ['Planujesz festiwal, event lub bankiet?', 'Zaprojektujmy Twój bar. Skontaktuj się z nami.'];
  const note = strip(item.footerNote.replace(/\s*→.*$/, ''));
  if (note.includes('?')) {
    const parts = note.split('?');
    return [parts[0].trim() + '?', parts.slice(1).join('?').trim() || 'Nasz zespół przygotuje dedykowaną koncepcję artystyczną i strefę barową.'];
  }
  return [note, 'Nasz zespół przygotuje dedykowaną koncepcję artystyczną i kompleksową strefę barową.'];
}

// ---------- 3. Szablon (nagłówek strony z realizacji) ----------
const tpl = fs.readFileSync(TEMPLATE, 'utf8');
let siteHeader = tpl.slice(tpl.indexOf('<header id="main-header"'), tpl.indexOf('<main'));
siteHeader = siteHeader
  .replace(/(<a href="\.\.\/\.\.\/realizacje\/") aria-current="location"/g, '$1')
  .replace(/(<a href="\.\.\/\.\.\/aktualnosci\.html")/g, '$1 aria-current="location"');
const dialogHtml = tpl.slice(tpl.indexOf('<dialog class="photo-dialog"'), tpl.indexOf('</dialog>') + 9);

const ICON_ARROW_L = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="m14 5-7 7 7 7"/></svg>';
const ICON_ARROW_R = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="m10 5 7 7-7 7"/></svg>';

function newsUrl(item) { return `aktualnosci/${item.slug}/`; }

const svg = (d, extra = '') => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"${extra}>${d}</svg>`;
const ICON_FB = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.07C24 5.44 18.63.07 12 .07S0 5.44 0 12.07c0 5.99 4.39 10.95 10.13 11.85v-8.38H7.08v-3.47h3.05V9.43c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.23 2.69.23v2.95h-1.51c-1.49 0-1.96.93-1.96 1.87v2.25h3.33l-.53 3.47h-2.8v8.38C19.61 23.02 24 18.06 24 12.07Z"/></svg>';
const ICON_IN = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>';
const ICON_WA = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.34Zm-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.43 9.88-9.88 9.88Zm8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41Z"/></svg>';
const ICON_MAIL = svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>');
const ICON_LINK = svg('<path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/>');
const ICON_SHARE = svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>');

function pagerCard(target, dir) {
  const thumb = target.hasMaterials && target.coverImg ? `<img src="${rel(target.coverImg)}" alt="" loading="lazy" decoding="async">` : '';
  const label = dir === 'newer' ? 'Nowszy wpis' : 'Starszy wpis';
  const arrow = dir === 'newer' ? ICON_ARROW_L : ICON_ARROW_R;
  return `<a class="news-pager-link news-pager-link--${dir}" href="../${target.slug}/" rel="${dir === 'newer' ? 'prev' : 'next'}">
        <span class="news-pager-thumb">${thumb}</span>
        <span class="news-pager-text"><small>${arrow}${label}</small><span>${esc(strip(target.title))}</span><time>${esc(target.date)}</time></span>
      </a>`;
}

function ogImage(item) {
  const jpg = `${OG_DIR}/${item.slug}.jpg`;
  if (fs.existsSync(path.join(ROOT, jpg))) return { url: abs(jpg), w: 1200, h: 630 };
  if (item.hasMaterials && item.coverImg) return { url: abs(item.coverImg) };
  return { url: abs('assets/logos/ArtBar-Solutions_svg_6.svg') };
}

function renderPage(item, idx) {
  const url = SITE + newsUrl(item);
  const lead = item.s1 ? item.s1 + (item.s2 ? ' ' + item.s2 : '') : item.excerpt || '';
  const desc = cut(item.excerpt || lead);
  const published = isoDate(item.date);
  const og = ogImage(item);
  const hasCover = item.hasMaterials && item.coverImg;
  const isMds = item.id === 'bary-mds';
  const images = item.hasMaterials && item.images && item.images.length ? item.images : hasCover ? [item.coverImg] : [];
  const [ctaTitle, ctaDesc] = ctaParts(item);
  const newer = news[idx - 1];
  const older = news[idx + 1];

  let videoHtml = '';
  if (item.videoUrl) {
    const isYt = /youtu\.?be/.test(item.videoUrl);
    const media = isYt
      ? `<iframe src="${youTubeEmbed(item.videoUrl)}" title="Wideo – ${esc(strip(item.title))}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
      : `<video controls playsinline preload="none"${item.videoPoster || hasCover ? ` poster="${rel(item.videoPoster || item.coverImg)}"` : ''} src="${rel(item.videoUrl)}" aria-label="Film – ${esc(strip(item.title))}"></video>`;
    videoHtml = `
    <section class="event-section news-wide" aria-labelledby="video-title">
      <h2 id="video-title">${isMds ? 'Prezentacja wideo' : 'Wideo'}</h2>
      <div class="event-video news-video">
        ${media}
      </div>
    </section>`;
  }

  const mds3dHtml = isMds ? `
    <section class="event-section news-wide news-3d" aria-labelledby="mds3d-title">
      <h2 id="mds3d-title">Modułowa infrastruktura barowa MDS w 3D</h2>
      <div class="news-3d-grid">
        <div id="mds-3d-mount"></div>
        <div id="mds-presets-3d-mount"></div>
      </div>
    </section>` : '';

  const galleryHtml = images.length ? `
    <section class="event-section news-wide" aria-labelledby="gallery-title">
      <h2 id="gallery-title">Galeria zdjęć</h2>
      <div class="event-gallery">
        ${images.map((src, i) => `<a href="${rel(src)}" aria-label="Powiększ zdjęcie ${i + 1}"><img src="${rel(src)}" alt="${esc(strip(item.title))} – zdjęcie ${i + 1}" loading="lazy" decoding="async"></a>`).join('\n        ')}
      </div>
    </section>` : '';

  const effectHtml = item.effect ? `
      <div class="news-effect">
        ${item.effectTitle ? `<h2 class="news-subheading">${item.effectTitle}</h2>` : ''}
        ${paragraphsHtml(item.effect)}
      </div>` : '';

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: strip(item.title),
      description: desc,
      ...(published ? { datePublished: published } : {}),
      image: [og.url],
      url,
      mainEntityOfPage: url,
      inLanguage: 'pl-PL',
      author: { '@type': 'Organization', name: 'Art Bar Solutions', url: SITE },
      publisher: { '@type': 'Organization', name: 'Art Bar Solutions', url: SITE, logo: { '@type': 'ImageObject', url: abs('assets/logos/cropped-ArtBar-Solutions_jpg_10-32x32.jpg') } },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Art Bar Solutions', item: SITE },
        { '@type': 'ListItem', position: 2, name: 'Aktualności', item: SITE + 'aktualnosci.html' },
        { '@type': 'ListItem', position: 3, name: strip(item.title), item: url },
      ],
    },
  ];

  const mdsHead = isMds ? `
  <script type="importmap">
    {
      "imports": {
        "three": "https://unpkg.com/three@0.160.0/build/three.module.js",
        "three/addons/": "https://unpkg.com/three@0.160.0/examples/jsm/"
      }
    }
  </script>
  <script type="module">
    import('../../assets/3d/mds-bar-viewer.js?v=lite3').then((m) => m.mountMdsBarViewer(document.getElementById('mds-3d-mount')));
    import('../../assets/3d/bar-presets-viewer.js?v=lite5').then((m) => m.mountBarPresetsViewer(document.getElementById('mds-presets-3d-mount')));
  </script>` : '';

  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0e0e0e">
  <title>${esc(strip(item.title))} – Aktualności Art Bar Solutions</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Art Bar Solutions">
  <meta property="og:locale" content="pl_PL">
  <meta property="og:title" content="${esc(strip(item.title))}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${og.url}">${og.w ? `
  <meta property="og:image:width" content="${og.w}">
  <meta property="og:image:height" content="${og.h}">` : ''}
  <meta property="og:image:alt" content="${esc(strip(item.title))}">${published ? `
  <meta property="article:published_time" content="${published}">` : ''}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(strip(item.title))}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${og.url}">
  <link rel="icon" type="image/jpeg" href="../../assets/logos/cropped-ArtBar-Solutions_jpg_10-32x32.jpg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap">
  <script src="https://www.gstatic.com/antigravity/web/dev/tailwindcss.min.js"></script>
  <script>tailwind.config = { corePlugins: { preflight: false } };</script>
  <link rel="stylesheet" href="../../assets/main-header.css">
  <script defer src="../../assets/main-header.js"></script>
  <link rel="stylesheet" href="../../assets/realizacje.css">
  <link rel="stylesheet" href="../../assets/aktualnosci-wpis.css">
  <script defer src="../../assets/realizacje.js"></script>
  <script defer src="../../assets/aktualnosci-wpis.js"></script>
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>${mdsHead}
</head>
<body class="portfolio news-page">
  ${siteHeader.trim()}
  <header class="news-hero${hasCover ? '' : ' news-hero--plain'}">
    ${hasCover ? `<img src="${rel(item.coverImg)}" alt="${esc(strip(item.title))}" fetchpriority="high">` : ''}
    <div class="news-hero-inner">
      <p class="news-date"><time${published ? ` datetime="${published}"` : ''}>${esc(item.date)}</time></p>
      <h1>${esc(strip(item.title))}</h1>
      <p class="news-lead">${fixLinks(lead)}</p>
    </div>
  </header>
  <main class="portfolio-main event-main news-main">
    <div class="news-share news-col" role="group" aria-label="Udostępnij wpis">
      <span class="news-share-label">Udostępnij:</span>
      <a class="news-share-btn" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener noreferrer" aria-label="Udostępnij na Facebooku" title="Facebook">${ICON_FB}</a>
      <a class="news-share-btn" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" target="_blank" rel="noopener noreferrer" aria-label="Udostępnij na LinkedIn" title="LinkedIn">${ICON_IN}</a>
      <a class="news-share-btn" href="https://wa.me/?text=${encodeURIComponent(strip(item.title) + ' ' + url)}" target="_blank" rel="noopener noreferrer" aria-label="Wyślij przez WhatsApp" title="WhatsApp">${ICON_WA}</a>
      <a class="news-share-btn" href="mailto:?subject=${encodeURIComponent(strip(item.title))}&amp;body=${encodeURIComponent(url)}" aria-label="Wyślij e-mailem" title="E-mail">${ICON_MAIL}</a>
      <button class="news-share-btn" type="button" data-copy-link="${url}" aria-label="Kopiuj link" title="Kopiuj link">${ICON_LINK}</button>
      <button class="news-share-btn news-share-native" type="button" data-share-title="${esc(strip(item.title))}" data-share-url="${url}" aria-label="Udostępnij" title="Udostępnij" hidden>${ICON_SHARE}</button>
      <span class="news-share-status" role="status" aria-live="polite"></span>
    </div>

    <article class="news-body news-col">
      <div class="news-content">
        ${paragraphsHtml(item.intro, { skipLead: lead })}
      </div>${bulletsHtml(item)}${effectHtml}
    </article>
${mds3dHtml}${videoHtml}${galleryHtml}

    <section class="event-section event-contact news-wide" aria-labelledby="contact-title">
      <div>
        <h2 id="contact-title">${esc(ctaTitle)}</h2>
        <p>${esc(ctaDesc)}</p>
      </div>
      <div class="event-links">
        <a class="event-button" href="../../kontakt.html">Zapytaj o wycenę</a>
        <a class="event-text-link" href="../../aktualnosci.html">Wszystkie aktualności</a>
      </div>
    </section>

    <nav class="news-pager news-wide" aria-label="Inne aktualności">
      ${newer ? pagerCard(newer, 'newer') : '<span></span>'}
      ${older ? pagerCard(older, 'older') : '<span></span>'}
    </nav>
  </main>
  ${dialogHtml}
  <footer class="portfolio-footer">© Art Bar Solutions</footer>
</body>
</html>
`;
}

// ---------- 4. Zapis stron ----------
fs.mkdirSync(OUT_DIR, { recursive: true });
const liveSlugs = new Set();
news.forEach((item, idx) => {
  const dir = path.join(OUT_DIR, item.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), renderPage(item, idx));
  liveSlugs.add(item.slug);
});
const orphans = fs.readdirSync(OUT_DIR).filter((d) => !liveSlugs.has(d) && fs.statSync(path.join(OUT_DIR, d)).isDirectory());

// ---------- 5. Statyczna lista linków w aktualnosci.html ----------
const LIST_START = '<!-- LISTA-AKTUALNOSCI:START (generuje aktualizuj-aktualnosci.mjs) -->';
const LIST_END = '<!-- LISTA-AKTUALNOSCI:END -->';
const listPath = path.join(ROOT, 'aktualnosci.html');
let listHtml = fs.readFileSync(listPath, 'utf8');
const staticList = news.map((item) => `
          <a href="${newsUrl(item)}" class="w-full text-left p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-[#FACB7D]/10 hover:border-[#FACB7D]/50 transition-all duration-200 group flex items-center gap-3">
            <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden border border-white/10 shrink-0 bg-black/60">${item.hasMaterials && item.coverImg ? `<img src="${item.coverImg}" alt="" loading="lazy" decoding="async" class="w-full h-full object-cover">` : ''}</div>
            <div class="flex-1 min-w-0">
              <div class="text-[10px] font-mono font-bold text-[#FACB7D] uppercase tracking-wider mb-0.5 truncate">${esc(item.date)}</div>
              <div class="text-xs font-normal text-white/95 group-hover:text-[#FACB7D] transition-colors line-clamp-2 leading-snug">${esc(strip(item.title))}</div>
            </div>
          </a>`).join('');
const block = `${LIST_START}${staticList}
          ${LIST_END}`;
if (listHtml.includes(LIST_START)) {
  listHtml = listHtml.replace(new RegExp(`${LIST_START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${LIST_END}`), block);
} else {
  const anchor = '<div id="news-buttons-list"';
  const i = listHtml.indexOf(anchor);
  if (i < 0) throw new Error('Brak #news-buttons-list w aktualnosci.html');
  const j = listHtml.indexOf('>', i) + 1;
  listHtml = listHtml.slice(0, j) + '\n          ' + block + listHtml.slice(j);
}
fs.writeFileSync(listPath, listHtml);

// ---------- 6. sitemap.xml + robots.txt ----------
const today = new Date().toISOString().slice(0, 10);
const pages = ['', 'aktualnosci.html', 'realizacje/', 'o-nas.html', 'konfigurator.html', 'kontakt.html', 'polityka-prywatnosci.html']
  .filter((p) => p === '' || fs.existsSync(path.join(ROOT, p)));
const realizacje = fs.readdirSync(path.join(ROOT, 'realizacje'))
  .filter((d) => !d.startsWith('_') && fs.existsSync(path.join(ROOT, 'realizacje', d, 'index.html')))
  .map((d) => `realizacje/${d}/`);
const urls = [
  ...pages.map((p) => ({ loc: SITE + p, lastmod: today })),
  ...realizacje.map((p) => ({ loc: SITE + p, lastmod: today })),
  ...news.map((n) => ({ loc: SITE + newsUrl(n), lastmod: isoDate(n.date) || today })),
];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

console.log(`Gotowe: ${news.length} stron aktualności, ${added} nowych adresów (slug), sitemap: ${urls.length} adresów.`);
if (orphans.length) console.log(`Uwaga: foldery bez wpisu w site.js (do ręcznego usunięcia): ${orphans.join(', ')}`);
