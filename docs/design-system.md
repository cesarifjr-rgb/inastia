# Direction graphique Inastia

## Les deux côtés de la clé

L’ouverture prend le point de vue de la personne qui arrive en Corse. La clé dévoile le travail de l’équipe. À la fin du parcours, la lumière de la lanterne signale le retour à la maison. Cette séquence relie les paysages, les exemples du quotidien et la prise de contact. Elle existe en français et en anglais.

## Couleurs et typographie

Les variables communes sont dans `src/styles.css`, les deux lumières du cap dans `src/home.css` et les couleurs du médaillon dans `src/key.css`.

| Variable | Valeur | Usage |
|---|---|---|
| `--sand` | `#f8f3e9` | Papier de fond |
| `--surface` | `#fffcf5` | Surface claire |
| `--surface-up` et `--paper` | `#e4eeea` | Fond vert d’eau |
| `--ink` | `#12394a` | Titres, textes et boutons |
| `--blue` | `#1c6285` | Accent |
| `--sea` | `#175360` | Accents de titres |
| `--muted` | `#3b4e51` | Détails |
| `--line` | `#ccd1c9` | Séparateurs |
| `--gold` | `#ffce87` | Accent sur le fond de la clé `#092e39` |
| `--gutter` | `clamp(36px, 5.55vw, 88px)` | Marge avant adaptation mobile |
| `--max` | `1280px` | Largeur de lecture maximale |

Newsreader compose les titres. L’italique détache la seconde moitié d’une phrase. Hanken Grotesk porte les commandes et le texte courant. Les fichiers WOFF2 et leurs licences sont locaux. Vérifier le contraste, le retour à la ligne et la lisibilité avant et après le chargement des polices dans les deux langues.

## Composition et usages

- **Le cap** ouvre la page avec la promesse, la zone, le contact et les honoraires. Sur petit écran, le titre prend place au-dessus du paysage pour garder les deux commandes lisibles. L’affiche, les deux films et le cadrage se règlent dans `src/cape.ts` et `src/home.css`. Le petit dessin de clé près de la signature reste le SVG `hospitalityArt`.
- **Les coulisses** associent trois situations à deux faces. L’émail vert et le soleil montrent le séjour. Le croissant et l’émail bleu racontent le travail d’Inastia. Le retournement est une action volontaire. Le toucher, le clavier et le clic donnent accès aux mêmes histoires. Garder les anciennes ancres `#portfolio` et `#resultats`.
- **Les services** se lisent dans une seule scène peinte. Les cinq personnes et la clé doivent rester visibles. Les repères explorent les volets d’une gestion complète. Les sept domaines du service sont détaillés sur sa page. Le calculateur conserve les centimes, les frais distincts et le contrôle du propriétaire sur les dépenses.
- **La côte** rassemble cinq estampes accessibles par liens directs. Sur grand écran, la souris et le focus clavier montrent le paysage de chaque étape. Le même dessin accompagne la page de destination. Les transitions interpages sont facultatives.
- **Le livre d’or** conserve les avis, leurs sources et leurs dates. Sur mobile, le lecteur avance à son rythme au doigt ou avec les flèches. Aucune rotation automatique.
- **La lanterne** ponctue la fin du parcours. Le contact donne accès au formulaire et aux moyens directs de joindre l’équipe. Les pages de service, les mentions légales et la page introuvable gardent une hiérarchie de lecture ordinaire.

## Mouvement et accessibilité

L’illustration du cap est une gouache fixe dans laquelle évoluent une scène calculée, les reflets et les voiliers. Les deux boucles muettes durent vingt secondes. Le médaillon en laiton et émail est une suite de rendus Blender. Les textes, les contrôles et la navigation restent dans le document HTML. La préférence de mouvement réduit, le bouton de pause, la visibilité de la zone et celle de l’onglet pilotent les animations. Les versions fixes préservent le même choix. Voir [les ressources par page](frontend-resources.md).

Contrôler au minimum les deux lumières, les trois moments, les deux faces, l’accès clavier, le geste horizontal, le défilement vertical, le départ et le retour sur la page, les images lentes ou indisponibles, la navigation sans JavaScript, le bandeau de consentement et l’action de contact mobile.

## Sources et limites éditoriales

Les images illustrent une idée du lieu ou un geste de l’équipe. Les situations sont des exemples. Les anciennes photographies et les noms des logements gérés sont retirés du site. Conserver la présentation familiale collective et distinguer les avis de voyageurs des preuves propriétaires. Aucun résultat, délai d’intervention physique, équipement inclus ou secteur supplémentaire ne se déduit du dessin.

Les sources de la version du 13 décembre 2026 et les poses haute résolution restent dans l’atelier de création hors du dossier publié. `npm run assets` contrôle les livrables web. `npx tsx scripts/render-share.ts` génère les deux cartes sociales. Les versions `900c977` et `1f1bd78` servent de repères historiques, avec leurs mesures de l’époque. Les trois textes juridiques restent indépendants de la refonte graphique.
