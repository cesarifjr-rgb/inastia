# Ressources frontend par page

La génération HTML sélectionne les entrées dans `src/templates.ts`, avec le même
choix en français et en anglais.

| Pages | Fonctionnalités supplémentaires | Styles supplémentaires |
| --- | --- | --- |
| Accueil | Cap jour et nuit, clé à retourner, scène de gestion, tarif et livre d’or | home, key, management-art, pricing, passage |
| Gestion complète | Scène de gestion, calculateur et ouverture des prestations par ancre | management, management-art, pricing |
| Contact | Formulaire, validations et mesure consentie des étapes | Aucun |
| Première mise en location | Checklist | first-rental |
| Partenaires | Ouverture des questions par ancre | partners |
| Intendance | Aucune | intendance |
| Conciergerie privée | Aucune | private-concierge |
| Cinq pages du territoire | Transition native depuis la carte de la côte | passage |
| Autres pages | Aucune | Aucun |

Chaque entrée importe d'abord `src/client.ts`, qui conserve le menu, les
consentements, les animations et le CTA mobile. Les dépendances sont déclarées
dans le HTML compilé : le formulaire n'attend pas un import déclenché après
l'initialisation du client. Les fichiers partagés restent réutilisables en cache
entre pages. Vite traite les entrées HTML et leurs modules dans son
[build multipage](https://vite.dev/guide/features#html).

Les entrées utilisent désormais les [animations natives du navigateur](https://developer.mozilla.org/en-US/docs/Web/API/Element/animate)
et [IntersectionObserver](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API).
Elles gardent un mouvement de 10 px sur 250 ms, toujours lisible, annulé au focus
ou à la pause. Les mouvements CSS de l'illustration et leur suspension sont
conservés. Les styles du formulaire restent dans la base commune, y compris les
champs spécifiques à l'intendance.

## Le cap et la clé, le 13 décembre 2026

Les deux boucles de vingt secondes à 30 images par seconde sont muettes. La balise picture et le préchargement AVIF de jour partagent exactement la même sélection de taille. Les deux lecteurs sont en préchargement désactivé. Une affiche CSS de nuit prend le relais dès la sélection de cette lumière. Chaque lecteur conserve son image fixe jusqu’à la première lecture effective.

| Lumière | Écran | AV1 en octets | H.264 en octets |
|---|---|---:|---:|
| Jour | Jusqu’à 760 px | 419 413 | 524 209 |
| Jour | Au-delà | 1 125 723 | 1 122 721 |
| Nuit | Jusqu’à 760 px | 287 502 | 470 266 |
| Nuit | Au-delà | 762 641 | 992 455 |

`src/management-art-client.ts` attend le chargement de la page puis 600 ms de visibilité pour la première lecture automatique. Le bouton de reprise ou le retour à une vidéo déjà chargée n’ajoute aucun délai. Changer la lumière suspend le plan précédent. L’observation de la zone visible, la page masquée et la restauration depuis l’historique pilotent aussi les scènes de gestion.

Le premier rendu de la clé contient les deux faces réunies sur une seule image. Elles restent manipulables au clic, au toucher et à la barre d’espace. Quand la clé devient visible, les navigateurs compatibles décodent au plus une planche de 36 poses par visite de la page, de 590 224 octets sur mobile et 1 105 586 octets au-delà. Le glissement horizontal laisse le défilement vertical au navigateur. Si la planche est inaccessible, le changement de face conserve son sens et son texte.

L’économie de données signalée par le navigateur et les connexions 2G détectées évitent les téléchargements de films et de planches animées. La réduction du mouvement suspend la lecture automatique et le chargement de la planche jusqu’à une reprise volontaire. Les deux contrôles de lumière et les exemples restent fonctionnels sans JavaScript. Sur un grand écran compatible, le lien vers une commune peut animer la même estampe de l’accueil à la page locale. Le navigateur doit connaître ce choix dès le premier rendu. Les deux pages reçoivent les règles de `passage.css` directement dans leur en-tête HTML. Le budget CSS inclut ces octets. La préférence de mouvement réduit, la pause et la désactivation des scripts conservent les liens ordinaires.

`src/form-events.ts` regroupe les événements propres au formulaire sur les pages de contact. Les choix Analytics et Ads, l’attribution et les durées de conservation sont inchangés. Les autres pages continuent à enregistrer les parcours uniquement selon les choix du visiteur.

`tests/key.spec.ts`, `tests/rivage-film.spec.ts`, `tests/motion.spec.ts` et `tests/page-resources.spec.ts` couvrent les interactions et les budgets. Les chiffres des étapes de septembre ci-dessous documentent l’historique de la séparation des ressources.

## Première étape : séparation des ressources, 23 septembre 2026

Référence : `10cb12e9fb37ddc8c764681c5eaf0d4aeadb7273`. Version comparée :
séparation des entrées et des styles décrite ci-dessus, sans changement de contenu.

Mesures locales sur les builds de production Vite, Chrome 153.0.8010.53,
viewport 375 × 812, nouveau contexte navigateur pour chaque page, aucun
consentement enregistré. Les réponses JS/CSS de même origine sont relevées
jusqu'à stabilisation du réseau. Les chiffres gzip sont une estimation obtenue
en compressant chaque réponse décodée avec `node:zlib.gzipSync`, puis en
additionnant les tailles. Ils ne représentent pas le transfert HTTP réel de
Vercel, qui peut utiliser une autre compression. Un ko vaut 1 000 octets.

Avec les préférences d'animation ordinaires, **tous les scripts chargés, GSAP
compris**, et les styles donnent :

| Page FR | JS + CSS avant, ko gzip estimés | Après | Réduction |
| --- | ---: | ---: | ---: |
| Accueil | 70,216 | 66,625 | 5,1 % |
| Contact gestion | 25,608 | 21,975 | 14,2 % |
| Gestion complète | 25,608 | 22,017 | 14,0 % |
| Première mise en location | 73,737 | 65,171 | 11,6 % |
| Intendance | 73,325 | 64,416 | 12,2 % |
| Partenaires | 28,582 | 19,869 | 30,5 % |
| Confidentialité | 25,608 | 16,699 | 34,8 % |
| Audit | 70,216 | 61,307 | 12,7 % |

Le JavaScript commun minifié passe de 33 093 à 16 042 octets. Avec la réduction
des animations activée, les entrées spécialisées portent le total JS à
18 686 octets pour l'accueil/gestion, 29 814 pour Contact, 16 575 pour la
checklist et 16 255 pour Partenaires. Les autres pages restent à 16 042 octets.
La feuille commune passe de 65 480 à 47 237 octets.

Compromis : les pages spécialisées ajoutent une requête JS ; l'accueil et la
gestion ajoutent aussi une requête CSS. Sur ces deux pages, le CSS gzip estimé
augmente de 880 octets, car deux fichiers se compressent moins bien qu'un seul.
Le total JS + CSS reste inférieur à la référence, et les pages suivantes
réutilisent la feuille commune sans charger les styles de gestion inutiles.

## Deuxième étape : entrées natives, 23 septembre 2026

Référence : `b4c8006904d4153f343c0d975a1e9271e93eae0a`, après la séparation
des ressources. GSAP et ScrollTrigger servaient uniquement aux courtes entrées
de contenu : leur suppression enlève 112 714 octets de JavaScript minifié et
deux requêtes au chargement des pages animées. La bibliothèque est également
retirée des dépendances. Les consentements et les fonctionnalités des pages
gardent leur initialisation immédiate.

La comparaison Lighthouse locale utilise les deux builds de production sur
deux ports du même ordinateur, Chrome 153, émulation mobile, réseau et processeur
ralentis par les réglages Lighthouse par défaut. Les passages sont alternés
avant/après puis après/avant. Ces mesures de laboratoire servent à détecter
une régression et à comparer la modification ; elles ne mesurent pas le
75e percentile des visites réelles.

| Accueil, laboratoire local | Avant (2 passages) | Après (2 passages) |
| --- | ---: | ---: |
| LCP | 3,059–3,063 s | 2,268–2,284 s |
| Score performance | 92/100 | 97/100 |
| Temps de blocage total | 33–35,5 ms | 0 ms |
| CLS | 0 | 0 |

## Vérification

`tests/page-resources.spec.ts` impose des budgets de ressources réellement
chargées sur les principales pages FR/EN et une page légale. Les pages animées
sont aussi contrôlées avec les animations actives, dans le même budget.
Exécuter après `npm run build` :

```sh
npx playwright test tests/page-resources.spec.ts
```

Les parcours existants couvrent les formulaires simulés, les trois intentions,
les consentements, le calculateur, la checklist, les ancres, le menu et les
animations. Les mesures de poids ne démontrent pas une amélioration du LCP,
de l'INP ou du CLS au 75e percentile des visites. Les objectifs restent
LCP ≤ 2,5 s, INP ≤ 200 ms et CLS ≤ 0,1 ; leur atteinte nécessite des mesures
de visites réelles.
