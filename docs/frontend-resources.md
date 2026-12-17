# Ressources frontend par page

La génération HTML sélectionne les entrées dans `src/templates.ts`, avec le même
choix en français et en anglais.

| Pages | Fonctionnalités supplémentaires | Styles supplémentaires |
| --- | --- | --- |
| Accueil | Deux éclairages, livre, choix du projet, coulisses, calcul et impression, côte illustrée, avis, film et retour | home, album, start, guestbook, key, pricing, takeaway, passage, closing |
| Gestion complète | Remise de clés, sept prestations, calcul et impression | opening, article, management, management-art, pricing, takeaway, closing |
| Contact | Lettre, calcul sur demande et validation, suivi des étapes sous réserve du consentement | opening, form |
| Première location | Étapes et fiche de préparation imprimable | opening, first-rental, takeaway |
| Conciergerie privée | Services à la carte pour voyageurs | opening, private-concierge |
| Partenaires | Propositions par courriel | opening, partners |
| Esprit Inastia | Premier appel, film, sous-titres et description | opening, article, film, closing |
| Villes | Passage depuis la carte, liens entre villes | opening, article, passage, closing |
| Audit | Détail et contact pour un premier échange | opening, article, closing |

Les chapitres du Livre des clés choisissent une vidéo au premier démarrage dans `src/video-quality.ts`. Toutes les variantes conservent les 60 images par seconde. Le film de 55 s conserve ses pistes de sous-titres et ses versions de 960 et 1 600 pixels. Les versions légères de la baie restent soumises aux préférences de mouvement et d’économie de données.

| Débit estimé pour le chapitre | Largeur retenue |
| --- | --- |
| Moins de 0,6 Mbit/s | 384 px pour les chapitres 2 et 3, 416 px pour le chapitre 5, 448 px pour le chapitre 1 et 512 px pour conserver le détail des visages aux chapitres 4 et 6 |
| De 0,6 à moins de 1,6 Mbit/s | 576 px |
| De 1,6 à moins de 3 Mbit/s | Format mobile |
| À partir de 3 Mbit/s ou sans indication | Format mobile jusqu’à 760 px de largeur d’écran, format ordinateur au-delà |

Pour les chapitres 1 à 5, le format mobile mesure 704 × 528 pixels et le format ordinateur 1 152 × 864 pixels. Le chapitre 6, « Bilan », utilise respectivement 720 × 540 et 1 280 × 960 pixels.

Le lecteur retient la plus prudente des deux estimations disponibles, celle du navigateur et celle des transferts récents de médias du site. La mesure ne déclenche aucune requête supplémentaire et ne laisse aucune donnée en mémoire persistante. L’économie de données, les réseaux 2G et 3G et les 30 secondes qui suivent une interruption de chargement limitent la largeur au plus à 576 px. Le navigateur choisit lui-même le codec. Une pause, une reprise et une relecture conservent la même source.

Si un chapitre attend toujours sa première image après 2,4 secondes de chargement, le lecteur peut abandonner le transfert et demander une seule fois la version la plus légère. L’affiche reste en place pendant ce délai. Les octets déjà reçus pour le premier fichier peuvent être perdus. Cette reprise ne concerne ni les chapitres déjà visibles, en pause ou en recherche, ni les fichiers déjà au format le plus léger, ni les films de la baie et de présentation.

Le générateur déclare les entrées statiques de chaque page. Les styles globaux restent dans `src/common.css`. La navigation, les préférences et le mouvement proviennent de `src/client.ts`. Le rappel de contact mobile ne s’active que sur le parcours propriétaire. Les ressources de formulaire ne sont requises que sur la page de contact.

## Le signet du propriétaire, 16 décembre 2026

Les six chapitres sont accessibles directement. Dans « Annonce », chaque choix donne accès au guide correspondant. « Linge » associe un dessin à chaque lit. Dans « Clés », un retard change la lumière de la scène et révèle le port de nuit à 22 h 10, l’heure fictive du récit. Le médaillon partage la planche de la section « Tourner la clé » dans le format retenu pour l’écran. Le changement d’éclairage de la scène et les textes de décision fonctionnent aussi sans script.

Dès qu’une page du livre entre dans la zone de lecture, le navigateur peut charger les interactions sans attendre la fin du chargement des images. Pendant ce délai, `src/entries/home.ts` conserve le dernier choix sur le livre et règle immédiatement la lumière. Le module différé `src/album-client.ts` reprend cette décision et initialise le relevé et ses styles dans `src/statement-client.ts`. Le texte sélectionné au fil du livre fournit la ligne du carnet et le dernier choix affiché dans « Bilan ». Le signet et les quatre lignes modifiables du relevé ramènent au contrôle concerné, y compris au clavier. À l’impression, le relevé garde les décisions, le calcul, les coordonnées et la mention d’exemple fictif. Les commandes et les consignes d’édition disparaissent.

Dans « Panne », un montant de 0,01 à 1 000 000 € s’écrit avec un point ou une virgule. La simulation travaille en centimes. Une modification du champ retire l’accord précédent. Le solde, les frais de plateforme et les honoraires restent indépendants du calcul personnel et du formulaire. Seul un changement explicite de langue peut transférer le dernier signet et une dépense déjà approuvée à l’autre version de la page. Le transfert est consommé à la lecture, avec une limite d’une minute. Les montants ne passent ni par l’URL ni par les événements de mesure.

Sur écran court, les deux derniers chapitres placent l’illustration à côté du titre. `tests/bookmark.spec.ts` vérifie le solde et l’annulation en français et en anglais, le signet, les retours au clavier et au toucher ainsi que la position du résultat sur cinq formats mobiles.

## Les regards du Livre des clés, 17 décembre 2026

Les six chapitres sont muets et défilent à 60 images par seconde. « Devis », « Clés » et « Bilan » durent 6,25 secondes. « Annonce », « Linge » et « Panne » durent 5 secondes. Le film de 55 secondes propose un autre montage des cinq premiers chapitres. « Bilan » reste propre au livre.

Sur mobile, `tests/book-portraits.spec.ts` vérifie le contraste entre l’iris et le blanc de l’œil sur l’affiche puis en lecture, en dehors des clignements. Il suit le propriétaire et la concierge dans « Devis », le gros plan de « Linge », le plombier et le propriétaire lorsqu’il lève les yeux du relevé. Le personnage d’« Annonce » est vu de dos. Dans « Clés », le heurtoir du panneau central reste derrière la concierge. `tests/book-gestures.spec.ts` vérifie que le bleu de la porte dégage son profil au moment de la remise.

Pour chaque chapitre modifié, conserver le même cadrage au départ dans les quatre affiches AVIF et WebP et les huit vidéos H.264 et AV1. Dans « Devis », le contrat porte la signature sur l’affiche. Au début de la lecture, il est vierge et l’encre suit le stylo. L’affiche du film `projection.webp` partage ce dessin. Lors d’un nouveau montage, vérifier aussi les versions française et anglaise, leur piste sonore et les repères des sous-titres.

## La remise de la clé, 17 décembre 2026

Au chapitre 4, la concierge et la voyageuse suivent la clé des yeux puis se regardent de nouveau. Chacune cligne deux fois des yeux en plan large. Le gros plan du livre, des images 107 à 263 incluses en comptant depuis zéro, laisse de la place au-dessus du sourcil de la concierge et sous les deux pans du ruban. Le test de la remise de la clé dans `tests/book-gestures.spec.ts` vérifie que les deux iris et le blanc des yeux restent visibles avant et après le contact avec la paume. Il contrôle aussi que le profil de la voyageuse masque son second œil.

Pour republier la scène, mettre à jour ensemble les quatre affiches `histoire-04`, les huit vidéos de ce chapitre et les huit versions du film `le-livre` en français et en anglais. Le film montre la remise entre 34 et 38,75 secondes, avec un cadrage distinct. L’affiche du livre reprend la première image de son animation.

## Du contrat au séjour, 15 décembre 2026

Le livre et la FAQ utilisent le même exemple que le premier affichage du calculateur. Les montants proviennent de `src/example.ts` et de `src/amounts.ts`. Les quatre lignes du livre restent fixes, même après modification des champs. Les 17 % de frais de plateforme portent uniquement sur les nuitées dans ce calcul simplifié. La commission de 20 % TTC est calculée avant ces frais. Les montants réels sont à vérifier avec le devis, le contrat et le relevé de la plateforme.

Après la signature, le film montre ce calcul avant de passer à la préparation de l’annonce et aux séjours. Chaque version compte 3 300 images à 60 images par seconde, avec une piste stéréo et 18 repères de sous-titres pour les sons. Les noms `le-livre` et `le-livre-en` distinguent les montages. Les variantes mobiles mesurent 960 × 540 et les autres 1 600 × 900. Seul le fichier choisi pour la langue, la taille et le codec du navigateur est demandé à la lecture. La description comprend les chiffres et les textes importants même quand la vidéo est indisponible. Fermer le film par « Faire mon calcul » rejoint le reçu sans modifier ses valeurs.

Les cinq animations du livre sont aussi rendues à 60 images par seconde. Les scènes du contrat et de la remise des clés durent 6,25 secondes, soit 375 images chacune. Les trois autres durent 5 secondes, soit 300 images. L’ombre du papier s’applique au pseudo-élément `.spread::before` de la page fixe. Un filtre sur la double page entière ferait recalculer son ombre avec chaque image de la vidéo. Le changement de page attend le retrait effectif de la feuille animée avant de vérifier à nouveau la visibilité et les préférences du lecteur. Le seuil de reprise après une pause dans `src/album-client.ts` est d’une demi-image. Pour le dépannage, `tests/book-gestures.spec.ts` suit l’oreille et le col dans deux plans de même cadrage pour vérifier que le buste accompagne la tête.

Les essais de `tests/owner-offer.spec.ts` couvrent les deux langues, la distinction entre l’exemple et le calcul personnel, le passage du film au reçu, la lettre facultative et le signalement d’un dommage. Si les conditions tarifaires évoluent, revoir aussi les titres et les décomptes intégrés aux deux films, la description et les tests.

## Le projet et la première visite, 14 décembre 2026

Les deux choix de `src/start.ts` distinguent la première mise en location de la reprise des réservations existantes. Les boutons radio restent utilisables sans script. Sur mobile, les cinq onglets de chapitre suivent le défilement dans le livre. La plume de `src/start-client.ts` suit le trait vectoriel lorsque les mouvements sont actifs. La sélection sert à proposer une question dans la lettre. Elle ne remplit aucun champ de situation locative.

La fonction `visitSheet` de `src/components.ts` fournit le lien vers le PDF dans `public/documents`. Chaque langue dispose de sa fiche d’une page. Télécharger le document, cocher une case ou imprimer sa copie ne déclenche aucun envoi à Inastia. Les cinq cases du document restent distinctes des quatre repères de la page Première location.

`src/amounts.ts` fournit les montants du reçu et de la lettre. Les frais sont arrondis au centime avant soustraction. Après navigation dans l’historique, le navigateur peut rétablir les champs à la fin de `pageshow`. Le reçu est donc recalculé immédiatement, à la tâche suivante et avant impression.

`src/visit.ts` limite les choix fonctionnels à la session de l’onglet, pendant 30 minutes à partir du dernier choix. `src/letter.ts` affiche les suggestions. Seul le texte dans le champ du message est transmis lors de l’envoi. Les montants nécessitent une demande explicite et la question sur la mise en location est indépendante. L’utilisateur peut les modifier ou les retirer. Les cases marketing sont séparées et décochées initialement.

Le code de mesure est chargé à la demande depuis `src/consent.ts` après acceptation de la finalité concernée. L’autorisation et son échéance sont vérifiées à l’arrivée du module. Les liens du livre et de la mesure dans le HTML statique sont résolus à la compilation par `vite.config.ts`.

Les parcours de régression sont dans `tests/owner-start.spec.ts`. Ils n’envoient aucun formulaire. Pour les essais d’envoi, les tests d’intégration locaux simulent les prestataires.

## Le livre des arrivées, 13 décembre 2026

La page d’accueil précharge une seule vue de jour en AVIF, avec un repli WebP dans `picture`. Le format est panoramique, carré ou vertical selon la fenêtre. Chaque lumière dispose de deux résolutions de film et de deux encodages, AV1 et H.264. Le texte et les commandes restent dans le HTML. Un seul titre est accessible. Sur demande, le paysage de nuit et son lettrage se révèlent ensemble en 680 ms une fois l’affiche décodée. La pause conserve les deux vues fixes.

Depuis le 16 décembre, le voilier traverse la baie en quarante secondes de jour. Le bateau passe au large des derniers rochers et se rapproche progressivement au centre de la baie. Les trois tracés de `src/cape.ts` masquent le bateau derrière le relief et la végétation. Ils sont calés sur les peintures, indépendamment de la position du film. Le raccord entre la sortie et l’entrée se fait à couvert. Dans `tests/rivage-film.spec.ts`, les passages à 22, 27 et 29 secondes servent à vérifier la position réelle de la coque et le masquage de la pierre pour les formats panoramique, carré et vertical. La nuit, le bateau au mouillage suit une houle plus faible sur vingt secondes. Les films muets à 30 images par seconde comprennent la coque, les reflets et le sillage de jour. Les trois goélands suivent un arc de droite à gauche. La planche de 55 poses commence et se termine ailes déployées, ce qui permet à chacun d’alterner vol plané et battements à son rythme.

`src/management-art-client.ts` attend le chargement puis 600 ms de présence à l’écran avant de lancer la première boucle. L’onglet caché, la sortie du cadre, le mouvement réduit ou la pause mettent les décodeurs de la couverture au repos. Le mode économie de données et les connexions 2G conservent les affiches. Le film sonore de 55 secondes, avec pistes de sous-titres françaises et anglaises, attend une commande explicite. Les pistes texte sont préparées avant la vidéo, sans son. Les variantes AV1 utilisent la même durée et les mêmes dimensions que les fichiers H.264 de repli. Une vignette dessinée accompagne le démarrage du film et la description écrite s’ouvre sur place, y compris en cas de coupure. Lire le texte met le film en pause. Le lecteur garde la position et les images déjà chargées. Fermer la fenêtre arrête tout transfert encore en cours. En mode économie de données, la lecture du texte interrompt aussi le transfert. Si le film est entièrement chargé, on peut le reprendre hors connexion tant que la page reste ouverte.

Le récit illustré utilise des illustrations 4:3 et des commandes HTML natives. Le navigateur choisit entre AV1 et H.264 et entre deux résolutions selon la largeur. Les pistes sont silencieuses et se jouent une seule fois. Chaque illustration reste lisible sans vidéo. La préférence de mouvement réduit, une liaison 2G ou le mode économie de données laissent l’initiative de lecture au visiteur.

La première illustration, la clé ou les avis à l’écran déclenchent l’import du module `album-client.ts` depuis `management-art-client.ts`. Vite renseigne son URL avec empreinte au moment de la compilation. Le module active le feuilletage, le geste de la clé et les commandes de défilement des avis. Le lecteur conserve seulement la scène visible, attend 390 ms à la première visite et respecte les pauses locales et globales. Un passage rapide ne lance aucune scène intermédiaire. Les feuilles temporaires sont inertes, sans identifiant ni lecteur supplémentaire. La préférence de mouvement réduit remplace la rotation par une variation d’opacité de 105 ms.

`src/strips.ts` vérifie les capacités de rendu du navigateur et prépare uniquement la planche demandée. La clé utilise 36 poses et la reliure 48. Chaque face reste disponible en image fixe. Le script attend que le navigateur ait décodé les faces avant de charger les poses dans le même format, AVIF ou WebP. Le choix repose sur l’image locale du mécanisme. Aucune requête supplémentaire ne sert à tester le format. La clé reste activable au premier contact. Ses 36 poses se chargent après 170 ms de présence pour éviter un transfert quand on traverse la page vers la reliure.

La couleur de la page, les titres et le texte changent ensemble. Les deux lectures d’une scène occupent la même place, ce qui stabilise la maquette, le bouton et le lien. La position des deux vues fixes du livre suit le pli à la première et à la dernière image du dépliage.

Les entrées de lecture utilisent Web Animations, sur 10 px pendant 250 ms, et cessent à la prise de focus. Les transitions côtières gardent leur style critique dans `src/passage.css`.

Les fiches imprimables n’envoient ni le montant, ni la sélection de la liste de contrôle. Seul le bouton dédié passe temporairement en mode fiche. L’impression ordinaire reste une impression de la page.

Les relevés suivants sont historiques et concernent les versions indiquées.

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
Exécuter après `npm run build`.

```sh
npx playwright test tests/page-resources.spec.ts tests/film.spec.ts tests/album.spec.ts tests/book.spec.ts
```

Les parcours existants couvrent les formulaires simulés, les trois intentions,
les consentements, le calculateur, la checklist, les ancres, le menu et les
animations. Les mesures de poids ne démontrent pas une amélioration du LCP,
de l'INP ou du CLS au 75e percentile des visites. Les objectifs restent
LCP ≤ 2,5 s, INP ≤ 200 ms et CLS ≤ 0,1. Leur atteinte nécessite des mesures
de visites réelles.
