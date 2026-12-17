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
src/home.ts                Accueil bilingue et parcours propriétaire
src/cape.ts                Couverture en relief et lumières jour et nuit
src/film.ts                Court métrage, lecteur et récit accessible
src/album.ts               Du contrat au séjour, les cinq chapitres FR et EN
src/start.ts               Première location ou reprise d’une annonce, au choix
src/example.ts             Exemple de séjour du livre, du film et du calculateur
src/album-client.ts        Lecture des scènes à la demande et changement de page
src/page-turn.ts           Feuilletage et retour au repos après interruption
src/closing.css            Reliure de la dernière page
src/strips.ts              Chargement des planches de poses au format adapté
src/objects.ts             Catalogue des miniatures de service
src/takeaway.ts            Fiches de calcul et de préparation à imprimer
src/key.ts                 Trois décors réversibles, textes et commandes natives
src/key-client.ts          Manipulation directe des poses sur l’accueil
src/postcards.ts           Estampes communes au territoire et à ses cinq pages
src/form-events.ts         Mesure consentie des étapes propres au contact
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
src/management-art.css     Repères et sélection des volets sur la gouache
src/management-art-client.ts Visibilité et cycle de vie des scènes, films et clé
src/pricing.ts             Tarif FR/EN à 20 % TTC et détail des prestations
src/pricing-client.ts      Exemple de calcul en centimes, taux en points de base
src/pricing.css            Présentation des tarifs et calcul mobile
api/contact.js             Fonction Vercel : validation, Turnstile, Resend
scripts/render-share.ts    Carte sociale, favicon et icône mobile
public/                    Images, polices locales, licences et PDF légal
```

Les templates TypeScript produisent du HTML statique. Vite 8 compile 30 documents dans `dist/`, dont 29 pages indexables (13 FR, 13 EN et trois documents légaux FR) et une page 404. Les anciennes routes `/pack-lancement-airbnb`, `/menage-airbnb-corse-du-sud` et `/intendance-residence-secondaire-corse`, ainsi que leurs équivalents `/en/`, sont redirigées de façon permanente vers la page de gestion complète dans la même langue. Elles ne sont plus générées ni listées dans le sitemap ; `scripts/generate.ts` retire uniquement leurs anciens HTML intermédiaires. `vercel.json` fait autorité pour les redirections ; Vite dev/preview les reproduit localement. Leur contrôle final reste à effectuer sur l’hébergement. Les trois pages légales restent en français ; les liens anglais le précisent. Les URL sans extension reposent sur `cleanUrls` dans `vercel.json`.

Ne pas modifier `.generated/` ou `dist/` directement. Les sources de contenu, les templates et les scripts de génération font autorité.

Le tarif confirmé le 6 septembre 2026 est de 20 % TTC des nuitées avant frais de
plateforme, hors ménage, linge et taxe de séjour. Le calculateur est un exemple
arithmétique modifiable, sans estimation de revenus. Sa valeur de 17 % pour la
plateforme est une hypothèse à remplacer par les frais réels. La politique et
les limites du contrôle de conservation figurent dans `docs/data-retention.md`.

## Images, films et polices

La version du 13 décembre 2026 retire la galerie et les photos des logements gérés du site public. Les fichiers historiques à la racine du dépôt ne sont pas des ressources à déployer. La compilation utilise uniquement les illustrations et rendus préparés dans `public/`. Les polices Fraunces et Instrument Sans et leurs licences sont conservées dans `public/fonts/`.

```sh
npm run assets
```

Cette commande vérifie les polices, les dimensions des affiches et des planches, les huit variantes des boucles, les vingt vidéos des cinq chapitres, les huit versions du court métrage et ses deux pistes de sous-titres ainsi que l’absence des anciennes variantes photographiques dans la galerie publique. Elle ne régénère aucune photo.

## Le livre des arrivées

La couverture associe le lettrage et le soleil de `src/brand.ts` à six illustrations de la baie. Chaque lumière dispose de sa composition panoramique, carrée et verticale. La mer et le voilier forment deux boucles muettes de vingt secondes. Le lettrage du jour et celui de la nuit partagent le même masque que leur paysage. Le changement de lumière, le choix de la scène et le dernier feuillet restent utilisables sans JavaScript.

Les dix-huit icônes de services, les deux dessins de correspondance et les cinq objets de lecture ont été dessinés en SVG puis préparés pour le Web. Les pictogrammes des menus se chargent à l’ouverture. Ils accompagnent des liens dont le texte donne le sens, sans annonce redondante par les lecteurs d’écran.

Le récit « Du contrat au séjour » suit la signature, la mise en ligne de l’annonce, la préparation des lits, l’accueil et une fuite dans la cuisine. Le propriétaire reçoit un devis et choisit la date de démarrage. La première double page illustre les honoraires. Sur 1 000 € de nuitées, les frais de plateforme de 170 € donnés en exemple et les 200 € TTC de gestion laissent 630 € avant autres charges. Les montants modifiés restent propres au calculateur, à son impression et à la demande du propriétaire s’il choisit de les inclure.

La deuxième page permet d’explorer une première mise en location ou la reprise d’une annonce. La dernière montre comment l’équipe vérifie le problème et fait intervenir un professionnel avec l’accord du propriétaire. Les cinq chapitres et le choix de projet restent disponibles sans script. Les scènes silencieuses se jouent séparément sur la page active, selon les préférences du visiteur. La couverture dépliée révèle la terrasse et la clé. Les personnages sont fictifs. L’accueil, la gestion et la première location proposent une fiche de préparation de la visite en PDF, en français et en anglais, avec cinq cases à cocher dans le document.

Le court métrage de cinquante-cinq secondes se lance uniquement sur demande. Les montants et légendes sont composés dans la langue de la page, avec des versions distinctes en français et en anglais. Chaque montage existe en deux tailles, chacune en AV1 et H.264. La fenêtre de projection garde la position de lecture quand elle se ferme, tout en libérant la connexion. Le lien du livre ouvre une projection sur place ou mène au lecteur de `/about#film`. Le lien de la projection rejoint `#calcul` au clavier comme au toucher. La page anglaise offre les mêmes possibilités. Les originaux illustrés, les tracés SVG des accessoires, les scripts de dessin et de montage, la partition et les sauvegardes des versions antérieures sont conservés en dehors du site.

Les trois situations de `src/key.ts` illustrent le service, sans les attribuer à un client. Les cartes du littoral sont des vues imaginaires. Le site n’identifie aucun logement géré. Les extraits Google de `src/reviews.ts` restent dans leur langue d’origine, avec auteur, date de séjour et lien source. La note globale porte sa date de relevé. Vérifier les sources avant toute mise à jour. Ces extraits concernent des séjours de voyageurs.

Les contrôles de mouvement et la pause sont décrits dans [Ressources frontend](docs/frontend-resources.md). Le fonctionnement sans JavaScript et la réduction des mouvements font partie de la recette de [la direction graphique](docs/design-system.md).

## Images sociales

```sh
npx tsx scripts/render-share.ts
```

Avec Chrome et les fontes locales, ce script génère les cartes de partage française et anglaise en 1200 × 630 et les icônes. Cette étape est indépendante de la compilation Vercel.

## Formulaire et configuration

`contactPath(locale, intent)` conserve le motif dans le lien de contact. Les deux choix sont `gestion` et `audit`. Un ancien lien d’intendance demande un nouveau choix explicite. L’API refuse les nouvelles demandes de cette prestation. Les conditions des contrats antérieurs restent accessibles à l’article 13 des CGV. Le bouton principal « Parlons de votre logement » ouvre la gestion. Le formulaire conserve les anciens liens annonce et rotation. La conciergerie privée adresse les voyageurs à l’équipe par courriel.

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
