/**
 * Ciclo de vida de las navegaciones con ClientRouter (astro:transitions).
 * - Tema y `lang` se re-aplican sobre el documento entrante antes del swap (sin parpadeo).
 * - Tras cada navegación (no la carga inicial) el foco va a <main id="contenido"> y se anuncia el título.
 */
import { languageStore } from '../stores/languageStore';

const isDark = () => {
    let saved: string | null = null;
    try {
        saved = localStorage.getItem('theme');
    } catch {
        /* modo privado */
    }
    return saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};

// El swap copia los atributos del <html> entrante (sin clase `dark` ni el idioma elegido).
document.addEventListener('astro:before-swap', (event) => {
    const root = (event as Event & { newDocument: Document }).newDocument.documentElement;
    root.classList.toggle('dark', isDark());
    root.lang = languageStore.get();
});
document.addEventListener('astro:after-swap', () => {
    document.documentElement.classList.toggle('dark', isDark());
    document.documentElement.lang = languageStore.get();
});

let firstLoad = true;
document.addEventListener('astro:page-load', () => {
    if (firstLoad) {
        firstLoad = false;
        return;
    }
    document.getElementById('contenido')?.focus({ preventScroll: true });
    // /compare/ fija su título al hidratar: se lee un poco después para anunciar el definitivo.
    setTimeout(() => {
        const live = document.getElementById('anuncio-navegacion');
        if (live) live.textContent = document.title;
    }, 400);
});
