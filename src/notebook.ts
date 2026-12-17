import type { Locale } from "./content/pages.ts";
import { arrow, t } from "./lib.ts";
import { ornament } from "./objects.ts";

// These are prompts for the owner, not directions or access codes for guests.
const places: Record<string, [string, string, string, string]> = {
  "conciergerie-ghisonaccia": [
    "Ghisonaccia, Ventiseri ou Prunelli-di-Fiumorbo ?",
    "Ghisonaccia, Ventiseri or Prunelli-di-Fiumorbo?",
    "Un lieu-dit et un repère visible depuis la route nous aident à situer l’entrée. Notre équipe part de Travo.",
    "A locality and a landmark visible from the road help us find the entrance. Our team is based in Travo.",
  ],
  "conciergerie-location-saisonniere-solenzara": [
    "À Solenzara ou vers Cala d’Oro ?",
    "In Solenzara or towards Cala d’Oro?",
    "Précisez le lieu-dit. Si le stationnement est à distance de la maison, indiquez où commence le chemin à pied.",
    "Tell us the locality. If parking is away from the property, tell us where the walk to the house starts.",
  ],
  "conciergerie-airbnb-zonza-pinarello": [
    "Le village ou le littoral ?",
    "Village or coast?",
    "La commune de Zonza s’étend de la montagne au littoral. Indiquez si la maison se trouve au village, à Sainte-Lucie-de-Porto-Vecchio ou vers Pinarello.",
    "Zonza stretches from the mountains to the coast. Tell us if your home is in the village, in Sainte-Lucie-de-Porto-Vecchio or near Pinarello.",
  ],
  "conciergerie-airbnb-lecci-saint-cyprien": [
    "Comment rejoint-on la plage ?",
    "How do you reach the beach?",
    "À Saint-Cyprien, aussi appelé San Ciprianu, le chemin réel depuis votre porte compte pour l’annonce. Signalez les accès communs et le stationnement.",
    "In Saint-Cyprien, also known as San Ciprianu, the actual route from your door matters to guests. Mention shared entrances and parking.",
  ],
  "conciergerie-airbnb-porto-vecchio": [
    "Où les voyageurs laissent-ils la voiture ?",
    "Where can guests park?",
    "À Porto-Vecchio, le nom du quartier ou de la résidence nous aide à préparer la remise des clés. Distinguez l’entrée des voitures de l’accès à pied.",
    "In Porto-Vecchio, your neighbourhood or residence name helps us plan the handover. Tell us if the pedestrian entrance is separate from the driveway.",
  ],
};

export function arrivalNote(locale: Locale, slug: string): string {
  const local = places[slug];
  if (!local) return "";
  return `<aside class="arrival-note container">
    <div>${ornament("boussole", "100px")}<h2>${t(locale,"La fiche d’arrivée", "Arrival notes")}</h2></div>
    <div><h3>${t(locale,local[0],local[1])}</h3>
    <p>${t(locale,local[2],local[3])}</p>
    <small>${t(locale, "Pour le premier échange, gardez vos codes d’accès pour vous.", "Please keep entry codes private when you first get in touch.")}</small></div>
  </aside>`;
}

export function teamNote(locale: Locale): string {
  return `<section class="team-note container">
    <div><h2>${t(locale,"Un mot de <em>Travo.</em>", "A letter from <em>Travo.</em>")}</h2>
      <a class="text-link" href="tel:+33613812550">+33 6 13 81 25 50${arrow}</a></div>
    <div><p>${t(locale, "Bonjour,", "Hello,")}</p>
    <p>${t(locale, "Quand vous ouvrez les volets en arrivant, qu’est-ce qui vous fait dire « ça y est, on est chez nous » ?", "When you open the shutters on your first morning back, what makes you think ‘we’re home’?")}</p>
    <p>${t(locale, "C’est ce qu’on aimerait découvrir avec vous, en faisant le tour de la maison. Montrez-nous le volet qu’il faut soulever pour le fermer, le placard que vous gardez pour vos affaires, le coin de la terrasse où l’on prend le café.", "That’s what we’d love to discover as you show us around. Tell us which shutter needs a little lift to close, which cupboard you keep for your things, where on the terrace you like to have coffee.")}</p>
    <p>${t(locale, "Ces détails, nous en faisons des consignes pour l’équipe et les voyageurs. Et le jour où quelque chose demande votre avis, vous avez au bout du fil les personnes qui connaissent la maison.", "We turn those details into instructions for our team and your guests. And when something needs your attention, the people on the other end of the phone know your home.")}</p>
    <p>${t(locale, "À bientôt en Corse,", "See you in Corsica,")}</p>
    <p class="team-signoff">${t(locale,"L’équipe Inastia, à Travo", "The Inastia team in Travo")}</p>
    <p class="company-note">${t(locale,"Jacques Cesari est président de la SAS Inastia.", "Jacques Cesari is the president of SAS Inastia.")} <a href="/mentions-legales" lang="fr">${t(locale,"Mentions légales", "Legal notice (French)")}</a></p></div>
  </section>`;
}
