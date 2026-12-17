import { knownPage } from './journey-page.js';
export { journeyPage } from './journey-page.js';

export const JOURNEY_VERSION = 'journey-2026-09-21-v1';
export const JOURNEY_LIFETIME = 30 * 60 * 1000;
export const CONTACT_PLACEMENTS = ['hero', 'pricing', 'header', 'mobile_menu', 'mobile_sticky', 'footer', 'callout', 'faq',
    'content', 'profile', 'contact', 'email_fallback', 'phone', 'direct'];

export function journeyAttribution(value, now = Date.now()) {
    if (!value || typeof value !== 'object' || value.consent !== true || value.version !== JOURNEY_VERSION
        || !knownPage(value.page) || !CONTACT_PLACEMENTS.includes(value.placement)
        || !['fr', 'en'].includes(value.locale) || !Number.isFinite(value.at)
        || value.at > now || now - value.at >= JOURNEY_LIFETIME) return undefined;
    return { consent: true, version: JOURNEY_VERSION, page: value.page, placement: value.placement,
        locale: value.locale, at: value.at };
}
