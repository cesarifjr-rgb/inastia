// Shared by landing pages and consented enquiries. Keep the full attribution logic out of the initial page.
const pages = ['home', 'contact', 'about', 'partenaires', 'privacy', 'cgv', 'mentions-legales',
    'gestion-airbnb-corse-du-sud', 'audit-gratuit-potentiel-locatif',
    'premiere-mise-en-location-corse', 'conciergerie-ghisonaccia', 'conciergerie-airbnb-porto-vecchio',
    'conciergerie-location-saisonniere-solenzara', 'conciergerie-airbnb-zonza-pinarello', 'conciergerie-airbnb-lecci-saint-cyprien'];

export function knownPage(slug) {
    return pages.includes(slug);
}

export function journeyPage(pathname) {
    const slug = pathname.replace(/^\/(?:en\/)?/, '').replace(/\/$/, '') || 'home';
    return knownPage(slug) ? slug : undefined;
}
