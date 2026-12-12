// Ten sam znak co w nagłówku strony, na ciemnym polu dla czytelności na papierze.
const PRINT_LOGO_URL = new URL('../../assets/logos/ArtBar-Solutions-print.svg', import.meta.url).href;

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

export function drawingLogo(x, y) {
    return `<image href="${PRINT_LOGO_URL}" x="${x}" y="${y}" width="16" height="20.8" role="img" aria-label="Art Bar Solutions"/>`;
}

let embeddedLogo;

export async function writePrintDocument(printWindow, html) {
    // Osadzenie znaku uniezależnia nowo otwarte okno druku od wczytywania obrazów.
    embeddedLogo ??= fetch(PRINT_LOGO_URL).then(async response => {
        if (!response.ok) throw new Error(`Print logo: HTTP ${response.status}`);
        return `data:image/svg+xml,${encodeURIComponent(await response.text())}`;
    });
    let logo;
    try {
        logo = await embeddedLogo;
    } catch (error) {
        embeddedLogo = null;
        logo = PRINT_LOGO_URL;
        console.warn('Nie udało się osadzić logo wydruku.', error);
    }
    if (printWindow.closed) return;
    printWindow.document.write(html.replaceAll(PRINT_LOGO_URL, logo));
    printWindow.document.close();
}
