// Ten sam znak co w nagłówku strony, na ciemnym polu dla czytelności na papierze.
const PRINT_LOGO_URL = new URL('../../assets/logos/ArtBar-Solutions-print.svg', import.meta.url).href;

// Czarny znak na przezroczystym tle – do rysunku technicznego (biała kartka).
const DRAWING_LOGO_URL = new URL('../../assets/logos/ArtBar-Solutions-print-black.svg', import.meta.url).href;

export const PRINT_LOGO_MARGIN = `
    content: url("${PRINT_LOGO_URL}");
    width: 16mm;
    vertical-align: middle;
`;

export const PRINT_LOGO_PREVIEW = `<img class="print-logo-preview" src="${PRINT_LOGO_URL}" alt="Art Bar Solutions">`;

export const PRINT_LOGO_PREVIEW_CSS = `
  .print-logo-preview { display: block; width: 16mm; height: auto; }
  @media print { .print-logo-preview { display: none; } }
`;

// Logo w lewym górnym rogu arkusza (jednostki SVG = mm). Proporcje znaku 414:560.
export const DRAWING_LOGO_X = 10, DRAWING_LOGO_H = 14;
export const DRAWING_LOGO_W = DRAWING_LOGO_H * 414 / 560;

export function drawingLogo(x = DRAWING_LOGO_X, y = 8, h = DRAWING_LOGO_H) {
    return `<image href="${DRAWING_LOGO_URL}" x="${x}" y="${y}" width="${(h * 414 / 560).toFixed(2)}" height="${h}" role="img" aria-label="Art Bar Solutions"/>`;
}

const embedded = new Map();

function embedSvg(url) {
    // Osadzenie znaku uniezależnia nowo otwarte okno druku od wczytywania obrazów.
    if (!embedded.has(url)) {
        embedded.set(url, fetch(url).then(async response => {
            if (!response.ok) throw new Error(`Print logo: HTTP ${response.status}`);
            return `data:image/svg+xml,${encodeURIComponent(await response.text())}`;
        }).catch(error => {
            embedded.delete(url);
            console.warn('Nie udało się osadzić logo wydruku.', error);
            return url;
        }));
    }
    return embedded.get(url);
}

export async function writePrintDocument(printWindow, html) {
    const [logo, drawing] = await Promise.all([embedSvg(PRINT_LOGO_URL), embedSvg(DRAWING_LOGO_URL)]);
    if (printWindow.closed) return;
    printWindow.document.write(html.replaceAll(PRINT_LOGO_URL, logo).replaceAll(DRAWING_LOGO_URL, drawing));
    printWindow.document.close();
}
