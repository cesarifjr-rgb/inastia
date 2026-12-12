# Inastia

Site vitrine de la conciergerie familiale Inastia, sur la côte est de la Corse, de Ghisonaccia à Porto-Vecchio.

- Site : [inastia.fr](https://inastia.fr)
- Dépôt : [cesarifjr-rgb/inastia](https://github.com/cesarifjr-rgb/inastia)
- Hébergement : projet Vercel `inastia`, avec intégration Git existante.

## Développement

Node.js 24 et npm sont requis. Depuis la racine du dépôt :

```sh
npm ci
npm run dev
```

Le serveur démarre sur `http://127.0.0.1:3100`. La commande génère les pages avant de lancer Vite. Après modification d'un template ou d'un contenu TypeScript, relancer `npm run generate` pour actualiser les HTML ; le CSS et le JavaScript client bénéficient du rechargement Vite.

## Sécurité du formulaire et des dépendances

Les clés `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY` et `ATTIO_API_KEY` sont réservées
à l’environnement Production de Vercel. Ne pas les copier dans les previews, le
développement ou les fichiers locaux. La fonction de contact refuse les envois
dans les environnements Vercel Preview et Development, même si des clés y sont
ajoutées par erreur. Les tests locaux et navigateur utilisent des fournisseurs
simulés ; ils n’envoient aucun message réel. Les réponses API ne sont pas mises
en cache.

La CI contrôle les dépendances avec `npm audit --audit-level=moderate`. Dependabot
propose les mises à jour npm et GitHub Actions chaque semaine ; les actions CI
sont fixées à une révision précise. Relire et tester les mises à jour avant
intégration, sans fusion automatique.

## Architecture

```text
src/content/pages.ts       Contenus des pages secondaires FR/EN
src/content/legal/         Fragments juridiques français
src/home.ts                Accueil FR/EN : gestion complète en trois volets
src/reviews.ts             Extraits Google statiques, sources et date de relevé
src/components.ts          Navigation, footer, FAQ et appels à contact
src/templates.ts           Documents, pages secondaires et formulaire
src/lib.ts                 Helpers d'URL, échappement et images
scripts/generate.ts        Génération HTML, sitemap et robots.txt
.generated/                HTML intermédiaires, non versionnés
src/client.ts              Navigation et comportements d'interface
src/art.ts                 Illustrations SVG/CSS et hospitalityArt(locale) FR/EN
src/motion.ts              Entrées natives, pause CSS et visibilité de l’illustration
src/contact.ts             Vérification anti-spam et états du formulaire
src/styles.css             Typographie, navigation et styles communs
src/home.css               Composition de l’accueil et cadrage du littoral
src/management.css         Composition de l’offre unique
src/management-art.ts      Illustration de maison et textes FR/EN
src/management-art.css     Scène SVG/CSS en volume et sélection des volets
src/management-art-client.ts Visibilité, pause et cycle de page de la scène
src/pricing.ts             Tarif FR/EN à 20 % TTC et détail des prestations
src/pricing-client.ts      Exemple de calcul en centimes, taux en points de base
src/pricing.css            Présentation des tarifs et calcul mobile
api/contact.js             Fonction Vercel : validation, Turnstile, Resend
scripts/render-share.ts    Carte sociale, favicon et icône mobile
public/                    Images, polices locales, licences et PDF légal
```

Les templates TypeScript produisent du HTML statique. Vite 8 compile 32 documents dans `dist/`, dont 31 pages indexables (14 FR, 14 EN et trois documents légaux FR) et une page 404. Les anciennes routes `/pack-lancement-airbnb` et `/menage-airbnb-corse-du-sud`, ainsi que leurs équivalents `/en/`, sont redirigées de façon permanente vers la page de gestion complète dans la même langue. Elles ne sont plus générées ni listées dans le sitemap ; `scripts/generate.ts` retire uniquement leurs anciens HTML intermédiaires. `vercel.json` fait autorité pour les redirections ; Vite dev/preview les reproduit localement. Leur contrôle final reste à effectuer sur l’hébergement. Les trois pages légales restent en français ; les liens anglais le précisent. Les URL sans extension reposent sur `cleanUrls` dans `vercel.json`.

Ne pas modifier `.generated/` ou `dist/` directement. Les sources de contenu, les templates et les scripts de génération font autorité.

Le tarif confirmé le 6 septembre 2026 est de 20 % TTC des nuitées avant frais de
plateforme, hors ménage, linge et taxe de séjour. Le calculateur est un exemple
arithmétique modifiable, sans estimation de revenus. Sa valeur de 17 % pour la
plateforme est une hypothèse à remplacer par les frais réels. La politique et
les limites du contrôle de conservation figurent dans `docs/data-retention.md`.

## Images et polices

Les variantes AVIF/WebP à 240, 480, 800 et 1200 pixels sont versionnées dans `public/images/`. Les originaux `villa_amichi.webp`, `villa_lova.webp` et `casa_verde.webp` restent à la racine. Après une modification d'original, exécuter manuellement :

```sh
npm run assets
```

Cette commande régénère les photographies et vérifie la présence des polices locales. Les sous-ensembles latins de Newsreader et de Hanken Grotesk sont versionnés dans `public/fonts/` avec leurs licences. Conserver ces fichiers dans chaque livraison.

## Illustration d’accueil et image sociale

La page d’accueil associe le dessin du soleil et de la clé à deux paysages en gouache créés pour Inastia. Ces vues imaginaires du littoral restent fixes. Les variantes légères AVIF et WebP de `rivage` et `baie` sont versionnées dans `public/images/`. Le portfolio utilise les photographies des trois logements. Une scène interactive présente les volets de la gestion complète avant le tarif et le calculateur.

L’équipe est présentée collectivement, conformément au choix actuel de ne pas publier de prénoms. Le suivi d’une rotation décrit le processus annoncé ; il ne constitue pas un cas client ni un document de mission réelle. Les extraits Google de `src/reviews.ts` sont des avis de voyageurs conservés dans leur langue d’origine, avec auteur, date de séjour et lien source. La note globale porte sa date de relevé, le 5 septembre 2026. Ces contenus sont statiques : vérifier manuellement les sources avant de les actualiser ; ne pas les présenter comme une synchronisation Google ni comme des témoignages propriétaires.

La fonction `hospitalityArt(locale)` de `src/art.ts` génère le SVG intégré au HTML en français ou en anglais. L’accueil présente également un film décoratif de 20 secondes, en boucle et sans piste audio. Les objets 3D et les reflets ont été calculés avant la publication. La compilation du site et la lecture du film ne nécessitent ni moteur 3D ni dépendance vidéo.

Les quatre fichiers de `public/films` sont des variantes du même plan. La première image est disponible en AVIF et WebP dans `public/images/rivage-brise-*`. Conserver le cadrage et le premier plan synchronisés lors du remplacement du film. Le navigateur choisit la version mobile jusqu’à 760 px, puis le format compatible. Les détails et les conditions de lecture figurent dans [la documentation des ressources](docs/frontend-resources.md).

Chrome doit être disponible pour produire la carte de partage en local. Depuis la racine, exécuter la commande suivante.

```sh
npx tsx scripts/render-share.ts
```

Ce script compose la carte dans Chrome avec les polices locales et la vue du littoral. Il génère `public/images/inastia-share.png` en 1200 × 630 avec Sharp ainsi que les icônes. Cette opération est indépendante de la compilation Vercel.

`src/motion.ts` coordonne Web Animations et IntersectionObserver. La clé pivote en CSS sur son anneau. La commande de pause, la préférence de réduction des mouvements, la visibilité de la page et la restauration de l’historique pilotent les mouvements. Les textes restent lisibles sans JavaScript.

## Formulaire et configuration

`contactPath(locale, intent)` conserve le motif dans le lien de contact. Les trois intentions sont `gestion`, `audit` et `intendance`. Le bouton principal « Parlons de votre logement » ouvre la gestion. Le formulaire conserve les anciens liens annonce et rotation. La conciergerie privée adresse les voyageurs à l’équipe par courriel.

La [matrice des responsabilités](docs/responsibility-matrix.md) rapproche le périmètre annoncé et les frais de la gestion complète. Le [suivi des demandes qualifiées](docs/copywriting-measurement.md) fournit une grille privée à remplir et une méthode de bilan manuel, sans connexion au Hub ni mesure d’audience automatique.

La page de gestion détaille les sept domaines en français et en anglais. L’assistance voyageurs est disponible 24 h/24, 7 j/7. Le délai d’intervention sur place dépend des circonstances. Les honoraires de gestion, les prestations liées au séjour et les dépenses du logement sont présentés séparément.

Les choix commerciaux par email et téléphone sont facultatifs, distincts et non précochés. Le formulaire les transmet avec la version des libellés et une date déclarée par le navigateur ; l’événement d’acceptation fournisseur porte la date de réception serveur. Une horloge de visiteur décalée ne bloque pas le premier envoi. La reprise inchangée conserve son contenu et son identifiant ; le client compare les temps écoulés mesurés par les horloges monotone et civile de la page. Si l’une indique au moins 23 heures, il invite à vérifier la réception avant une nouvelle demande. Cette borne prudente couvre aussi les cas usuels de veille ; elle ne prolonge pas la garantie d’idempotence Resend de 24 heures et ne couvre pas un rechargement ou une requête manuelle. L’accord téléphone vaut au maximum un an, sans renouvellement automatique : la vérification des dates, des retraits et des preuves avant relance reste humaine, selon [la procédure](docs/lead-operations.md).

`api/contact.js` vérifie les données et le jeton Cloudflare Turnstile avant d'envoyer via Resend à `contact@inastia.fr`, depuis `noreply@inastia.fr`. `src/contact.ts` charge Turnstile à l'interaction et gère chargement, erreur, expiration, succès et nouvel envoi. Les champs sont verrouillés pendant l'envoi puis restaurés. Le type de bien et la commune sont validés côté serveur ; tout téléphone fourni doit être plausible, sans restriction aux seuls numéros français.

Une demande conserve son identifiant opaque lors d'une reprise sans modification, tant que la page reste ouverte. L'API utilise cet identifiant comme clé d'idempotence Resend avec un contenu stable ; un nouveau jeton Turnstile est nécessaire à chaque tentative. Une réponse perdue est présentée comme incertaine. Les journaux structurés permettent de retrouver la phase et l'identifiant fournisseur sans enregistrer les coordonnées, le message ni le jeton. L'acceptation fournisseur ne prouve pas la réception en boîte : voir [le suivi opérationnel](docs/lead-operations.md).

Les variables serveur nécessaires sont `RESEND_API_KEY` et `TURNSTILE_SECRET_KEY` ; voir `.env.example`. Les configurer dans les environnements Vercel concernés. Ne jamais exposer les valeurs dans le code client, les logs ou Git. Le domaine d'expédition Resend et les domaines autorisés Turnstile doivent correspondre à l'environnement utilisé.

La [liaison Attio et Google Ads](docs/attio-google-ads.md) ajoute les demandes
acceptées au CRM en arrière-plan avec `ATTIO_API_KEY`, configurée uniquement
côté serveur en production. L’attribution Google Ads exige l’accord du visiteur ;
la qualification et l’autorisation d’export restent explicites dans Attio.

Le serveur accepte les réponses Turnstile pour `inastia.fr` et `www.inastia.fr`. `TURNSTILE_ALLOWED_HOSTNAMES` permet d'ajouter des hôtes exacts, séparés par des virgules, après leur autorisation dans le widget Cloudflare. Aucun sous-domaine de prévisualisation ni wildcard n'est autorisé automatiquement.

Vite dev/preview ne sert pas les fonctions Vercel. Les tests locaux du formulaire simulent les services ; ils ne prouvent pas la délivrabilité réelle. Ne pas ajouter de clé réelle pour faire fonctionner les tests simulés.

## Vérifications

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

Playwright utilise Chrome installé sur la machine et démarre automatiquement le preview sur `http://127.0.0.1:4100` lorsqu'aucun `BASE_URL` n'est fourni. Hors CI, il peut réutiliser un preview déjà lancé sur ce port. Les tests couvrent notamment les routes, liens, métadonnées, images, navigation, accessibilité et états simulés du formulaire. La CI installe Chrome puis exécute cette suite après le build ; elle conserve les preuves d'échec pendant sept jours. Aucun secret fournisseur n'est requis en CI.

Pour contrôler un déploiement depuis PowerShell :

```powershell
$env:BASE_URL = 'https://inastia.fr'
npm run test:e2e
Remove-Item Env:BASE_URL
```

Sur une URL distante, les tests de mutation du formulaire sont ignorés. Aucun résultat de QA n'est présumé par cette documentation : exécuter les vérifications pour la révision à livrer et distinguer tests simulés et contrôles réels.

## Livraison

Les corrections de l'audit du 6 septembre 2026 sont réalisées sur `codex/audit-recommendations`. Le contrôle GitHub `build-and-test` est requis par Vercel avant promotion en production ; la liaison Git et les domaines existants sont conservés. Les bundles JS/CSS dont le nom contient l'empreinte Vite utilisent un cache d'un an avec `immutable`. Le HTML et les fichiers à nom stable gardent leur comportement de revalidation.

Les compléments confirmés par Inastia sont réalisés sur `codex/contact-consent`, à partir de `17d981b` : relances email/téléphone avec choix indépendants, messagerie OVH, loyers encaissés directement par les propriétaires, bases juridiques et transferts fournisseurs documentés. Les informations internes encore inconnues restent signalées dans [le suivi des traitements](docs/privacy-operations.md).

La révision inspirée des références HostnFly et WeHost est réalisée sur `codex/inspiration-motion`, dans le worktree `C:/Users/Admin/Documents/inastia-gestion-complete`, à partir de `c4a1e39`. Elle précise les bénéfices et les liens de l’accueil, et enrichit la scène de gestion de diagrammes originaux animés : calendrier, échanges et vérifications. La gestion complète reste la seule offre et le rappel d’audit sous 24 h est conservé. Le style rétabli depuis `900c977` est maintenu ; le responsable principal coordonne la publication après validation. Le projet précédent `C:/Users/Admin/Documents/inastia-design-frontier` reste distinct : ne pas y reprendre les règles Atlas pour cette version. Relire les modifications et vérifier la version avant intégration à `main`. L'intégration Git du projet Vercel `inastia` assure le déploiement ; conserver cette liaison et les domaines existants. Ne pas forcer de push.

Après chaque release, effectuer un contrôle production : domaines, accueil mobile/desktop, pages de services, liens FR/EN, contact, images, métadonnées et erreurs navigateur. Vérifier l'état du déploiement et les journaux serveur si nécessaire. Un envoi réel de formulaire doit être explicitement autorisé et identifié comme test.

Pour modifier le contenu, éditer `src/home.ts` et `src/content/pages.ts` en FR/EN ; les quatre sections de gestion détaillent annonce/calendrier, voyageurs, préparation/signalement et décisions/coûts. Modifier `management-art.ts` et son CSS pour la scène, sans réécrire le moteur de mouvement pour un simple changement de texte. Les frais, le linge et les prestations restent à convenir ; aucune inclusion automatique dans la commission. Les trois fragments juridiques conservent les clauses historiques, même si elles mentionnent plusieurs prestations.

La référence `900c977` et la sauvegarde vérifiée `C:/Users/Admin/Documents/Inastia-Sauvegardes/Inastia-2026-09-05_18-58-Cala-Lova.zip` permettent de retrouver l’ancien style et ses contenus. Préparer tout retour dans un dossier ou worktree séparé, comparer les changements et faire coordonner la réversion ou le redéploiement par le responsable principal ; aucun reset destructif ni force-push. Les mesures et preuves de baseline du dossier Frontier restent historiques : ne pas les réécrire comme résultats de cette version.

La direction graphique et ses tokens sont décrits dans [docs/design-system.md](docs/design-system.md).
