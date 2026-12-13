# Direction graphique Inastia

## Le livre des arrivées

La maquette d’un livre ouvert fait surgir la côte corse entre deux pages. On suit d’abord le regard du voyageur. En faisant tourner le décor, le propriétaire découvre les gestes que l’équipe effectue en son absence. La lumière, le choix d’un moment et le point de vue fonctionnent indépendamment. Le choix de la nuit décale l’arrivée du ferry.

## Couleurs et typographie

Les variables communes résident dans `src/styles.css`. Les éclairages de la couverture et les deux faces du petit théâtre sont dans `src/home.css` et `src/key.css`.

| Variable | Valeur | Emploi |
|---|---|---|
| `--sand` | `#fcf8ef` | Papier ivoire |
| `--surface` | `#fffdf7` | Feuilles claires, carte de contact |
| `--surface-up` et `--paper` | `#e1eff8` et `#e2f0f8` | Papier bleuté |
| `--ink` | `#152953` | Texte courant |
| `--ultramarine` | `#102e80` | Marque, titres, actions |
| `--accent` | `#e23a1b` | Soleil, rubans, repère de lecture |
| `--muted` et `--line` | `#41516b` et `#b9c6d6` | Notes et filets |
| `--dawn` et `--dusk` | `#c6e3f9` et `#eff3f2` | Couverture de jour |
| `--dawn` et `--dusk` de nuit | `#0b1841` et `#132e5a` | Port sous la lune |

Le mot Inastia et l’emblème du livre sont des dessins vectoriels dans `src/brand.ts`. Les titres associent Fraunces romain et italique. Instrument Sans sert aux textes, commandes et légendes. Les trois polices WOFF2 et leurs licences sont hébergées sur le domaine. Ne pas convertir les textes d’interface en images.

## Lecture et actions

- Le début de page rend visibles la nature du service, les communes desservies, le lien vers la prise de contact et les honoraires de 20 % TTC. Vérifier l’ensemble dès la première visite avec les préférences de confidentialité affichées.
- La clé actionne un théâtre à deux faces. Les trois scènes illustrent l’arrivée, une douche froide et le départ. Un choix radio change de scène. Une case à cocher retourne le décor. Le glissement horizontal est facultatif.
- Les deux chemins de location rejoignent les pages de première mise en location ou de reprise. Le bloc des services conserve les cinq personnages et trois repères de la scène de remise des clés. Le détail des honoraires le suit immédiatement.
- Le calculateur illustre une réservation. Garder le taux illustratif de plateforme distinct du tarif de gestion. Le propriétaire peut imprimer son calcul et sa liste de préparation sans communiquer les valeurs.
- La carte relie cinq entrées du littoral à cinq pages. Le soulignement du lieu, la taille du repère et le timbre changent ensemble. Les reliefs sont accentués, les points sont indicatifs. Les sources de la carte sont accessibles sous le visuel.
- Le livre d’or conserve les sources et les dates des avis. La consultation est manuelle. La dernière couverture se déplie à la demande, à côté des actions de contact.

## Mouvement et accessibilité

Le livre, la mer, les oiseaux, les personnages de papier et les accessoires utilisent des images fixes, des boucles muettes et des planches de poses. Les deux boucles durent vingt secondes. Une action explicite lance le film sonore. Le lecteur natif conserve les sous-titres et les commandes du système. Une description écrite est disponible sur `/about#film` et `/en/about#film`.

Conserver la préférence de mouvement réduit, la pause, le focus au clavier et les alternatives sans script. Vérifier la lisibilité en plein jour, de nuit, avec le bandeau de consentement, avec les vidéos bloquées et à 320 px de large. Les contrôles correspondants sont décrits dans [Ressources par page](frontend-resources.md).

## Sources et limites éditoriales

Les images illustrent une idée du lieu ou un geste de l’équipe. Les situations sont des exemples. Les anciennes photographies et les noms des logements gérés sont retirés du site. Conserver la présentation familiale collective et distinguer les avis de voyageurs des preuves propriétaires. Aucun résultat, délai d’intervention physique, équipement inclus ou secteur supplémentaire ne se déduit du dessin.

Les sources de la version du 13 décembre 2026 et les poses haute résolution restent dans l’atelier de création hors du dossier publié. `npm run assets` contrôle les livrables web. `npx tsx scripts/render-share.ts` génère les deux cartes sociales. Les versions `900c977`, `1f1bd78` et `aadf026` servent de repères historiques, avec leurs mesures de l’époque. Les trois textes juridiques restent indépendants de la refonte graphique.
