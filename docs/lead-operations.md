# Suivi des demandes et vérification de réception

Le formulaire ne compte pas une ouverture de page ou un clic comme une demande reçue. Avec le traitement durable activé, la réponse `202` / `success: true` / `status: registered` établit l'enregistrement en base après vérification Turnstile. L'acceptation Resend, sa livraison et la copie Attio sont des états séparés. Voir [le dispositif durable et sa procédure d'exploitation](contact-durability.md). Le mode historique retourne `200` après acceptation Resend.

## Diagnostic d'une tentative

L'API retourne un `requestId` opaque et journalise un événement JSON `contact` contenant ce même identifiant, `stage`, `status` et `durationMs`. Une acceptation ajoute `providerId`, utilisable pour retrouver l'email chez Resend. Ni coordonnées, ni contenu du message, ni jeton, ni réponse brute d'un fournisseur ne doivent être ajoutés aux traces.

| Phase | Interprétation et action |
|---|---|
| `validation`, `origin_rejected` | Demande refusée avant envoi. Examiner le type d'écart sans copier les données du prospect dans les logs. |
| `challenge_missing`, `challenge_rejected` | Jeton absent/refusé ou hostname non autorisé ; demander une nouvelle vérification. |
| `challenge_unavailable`, `configuration_missing` | Défaillance avant transmission à Resend ; vérifier disponibilité et présence des variables, jamais leurs valeurs dans les sorties. |
| `send_rejected` | Rejet explicite du fournisseur ; rechercher le statut côté Resend et corriger sa cause. |
| `send_uncertain` | Réponse perdue, invalide, conflit ou erreur ambiguë ; rechercher la demande avant de conclure à son absence. |
| `provider_accepted` | Acceptation confirmée avec identifiant fournisseur ; vérifier livraison et boîte/CRM séparément. |
| `registered` | Demande et deux tâches enregistrées ; consulter le suivi durable pour leur avancement. |
| `registration_uncertain` | Réponse de la base perdue ou indisponible ; reprendre avec le même identifiant et les mêmes informations. Aucun envoi direct de secours. |
| `request_conflict` | Identifiant déjà utilisé avec des informations différentes ; vérifier le dossier avant tout nouvel envoi. |

Dans le projet Vercel `inastia`, filtrer les journaux sur `/api/contact`, l'identifiant et la période. Dans Resend, retrouver `providerId`, puis consulter l'événement de livraison ou de rejet. Un événement `email.delivered` indique l'acceptation par le serveur destinataire, pas la lecture humaine. Confirmer ensuite la présence dans la boîte ou le CRM et l'attribution à un membre de l'équipe.

La déduplication Resend dure 24 heures. Une reprise identique dans la page ouverte conserve clé et contenu ; un contenu modifié ou une nouvelle demande utilise une autre clé. Le client conserve les points de départ des horloges monotone et civile : si au moins l'un des temps écoulés atteint 23 heures, il refuse une reprise automatique avant tout appel à l'API et invite à vérifier la réception. Un décalage constant de l'horloge civile n'empêche pas le premier envoi. Une correction d'horloge importante après une tentative peut bloquer sa reprise par prudence ; l'horloge civile couvre aussi les veilles pendant lesquelles l'horloge monotone peut être suspendue. Le rechargement de la page et les requêtes manuelles hors de ce client ne sont pas couverts par cette borne en mémoire. Pour une reprise tardive ou après fermeture, vérifier d'abord la réception. Aucun stockage local des coordonnées n'est ajouté.

## Contrôle réel autorisé après déploiement

L'utilisateur a autorisé un unique envoi réel à `contact@inastia.fr` après déploiement. Préparer une seule demande synthétique dans le parcours « Gestion complète », nom « Test Audit », commune « Porto-Vecchio », type « Autre », email `audit-test@example.com`, téléphone vide, les deux choix commerciaux décochés, message indiquant explicitement « Test technique de réception Inastia — aucune demande commerciale, aucun rappel attendu ». Conserver sa référence opaque et son heure dans le relevé de vérification. Ne pas utiliser de coordonnées de prospect réel.

Après envoi : rapprocher la réponse de l'API, l'événement Vercel, l'identifiant Resend, l'événement fournisseur et la présence dans la boîte professionnelle OVH. Le responsable commercial confirme ensuite l'attribution et classe la demande comme test selon la procédure existante. Hub Inastia existe comme application indépendante ; le formulaire du site n'y crée pas automatiquement de dossier. Ne pas supprimer automatiquement le message ni répondre à l'adresse réservée d'exemple.

Les tests automatisés du dépôt utilisent des fournisseurs simulés et n'envoient pas ce message. Aucun contrôle réel n'est réputé réussi par la seule présence de cette procédure.

Le contrôle synthétique unique du 6 septembre 2026 est documenté dans [le registre opérationnel](privacy-operations.md). Il est exclu des demandes commerciales et ne constitue pas une autorisation de répéter cet envoi.

## Choix commerciaux et traitement humain

Inastia a confirmé répondre aux demandes, préparer audits/devis et effectuer des relances email et téléphone. Les deux choix facultatifs du formulaire sont distincts de la réponse à la demande et du rappel d'audit demandé. Ils ne sont pas précochés et ne conditionnent pas ces services.

Avant chaque relance commerciale, la personne chargée du suivi vérifie le canal autorisé, la preuve disponible, sa date et les retraits reçus. Le choix téléphone expire au maximum un an après la collecte, sans renouvellement automatique ; un retrait met fin plus tôt à l'autorisation. Pour l'email, vérifier le maintien du consentement dans la durée de conservation applicable. Un contact ou une nouvelle demande ne renouvelle pas automatiquement un choix antérieur.

L'email de demande conserve les choix, les libellés complets, la langue, la version affichée et la date déclarée par le navigateur, dont l'horloge n'est pas vérifiée. La version `commercial-2026-12-12-v2` actualise la ponctuation du texte d’information. Les formulaires déjà ouverts en `commercial-2026-09-06-v1` restent acceptés avec leur libellé d’origine. Le `requestId` permet de rapprocher cet email de l'événement `provider_accepted`, qui porte `providerId` et `receivedAt` calculé côté serveur. Cette date serveur n'est pas injectée dans le contenu stable d'une reprise idempotente. En cas de date incohérente, ne pas traiter la date déclarée comme une preuve suffisante.

Une case décochée ou l'absence de choix n'apporte aucune nouvelle autorisation. Ce n'est pas à elle seule la preuve du retrait d'un ancien consentement valide : rapprocher les demandes antérieures et les retraits, sans supposer une autorisation sur la seule présence de coordonnées. Un consentement au téléphone n'autorise pas les emails, et réciproquement.

Traiter un retrait reçu à `contact@inastia.fr`, par réponse email ou oralement lors d'un appel avant toute nouvelle relance : enregistrer le canal et la date dans le dispositif privé de suivi, puis informer les personnes habilitées. Conserver seulement la preuve et les données d'opposition nécessaires selon une règle documentée ; ne mettre aucune coordonnée ni liste d'opposition dans le dépôt de code ou dans un espace accessible au public.

La conservation du message original et de ses en-têtes, ainsi que de la corrélation serveur utile, doit être organisée dans l'espace privé habilité avant expiration des traces fournisseur. Resend annonce 30 jours pour l'offre observée ; cela ne constitue ni une politique de purge OVH ni une durée de conservation des prospects. Les personnes habilitées, le dispositif privé de suivi, les durées de preuve/opposition et la purge effective restent à confirmer. Aucun nouveau CRM ou archivage automatique n'est créé par cette procédure.

## Alertes et mesure

Vérifier d'abord les alertes déjà actives chez Vercel, Resend et dans le traitement de la boîte. Les événements `configuration_missing`, `challenge_unavailable`, `send_rejected`, `send_uncertain` et les rebonds fournisseur sont les signaux techniques à instruire. Choisir un destinataire d'exploitation et un seuil adapté au volume observé avant d'activer un nouvel envoi d'alertes. Les erreurs attendues de validation ne doivent pas produire une alerte individuelle, et une journée sans demande ne suffit pas à établir une panne.

Vérification du 6 septembre 2026 : les réglages Alerts du projet Vercel affichent
« Enable Observability Plus » ; aucune alerte de cette offre n'a été activée.
Les comptes Resend et Cloudflare ont ensuite pu être inspectés en lecture :
domaine Resend existant vérifié, offre Transactional Free, widget Turnstile
existant correspondant à la clé publique, mode Managed et préautorisation
désactivée. Les options et limites de preuve sont consignées dans
[le registre opérationnel](privacy-operations.md). Aucun abonnement supplémentaire
n'a été souscrit ni réglage fournisseur modifié.

Lors du contrôle historique du 6 septembre, les pages Webhooks de Resend et Notifications de Cloudflare ne montraient aucune
configuration existante lors du contrôle. Aucune notification automatique
d'erreur de réception n'est donc attestée par ces interfaces. La création d'un
webhook est maintenant couverte par [le suivi durable](contact-durability.md) ;
le destinataire et le seuil d'une éventuelle alerte restent à définir. Aucun
nouvel envoi d'alerte n'a été activé.

Le [suivi manuel des demandes qualifiées](copywriting-measurement.md) définit la grille privée, la déduplication et le bilan hebdomadaire des demandes reçues, qualifiées, proposées puis signées. Les acceptations techniques restent distinctes de ce bilan. Les clics et débuts de formulaire ne sont pas mesurés actuellement ; aucun traceur d'audience n'est ajouté pour remplir artificiellement ces indicateurs.

Les identifiants restent corrélables à une demande et ne sont donc pas réputés anonymes. Accès et conservation des logs doivent être qualifiés avec les autres traitements dans [le registre opérationnel](privacy-operations.md).

Sources : [idempotence Resend](https://resend.com/docs/dashboard/emails/idempotency-keys), [livraison Resend](https://resend.com/docs/webhooks/emails/delivered), [journalisation OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html).

Pour les choix commerciaux : [prospection électronique — CNIL](https://www.cnil.fr/fr/la-prospection-commerciale-par-courrier-electronique-sms-mms-et-automate-dappel)
et [règles téléphoniques applicables depuis le 11 août 2026 — Service Public](https://www.service-public.gouv.fr/particuliers/actualites/A19003?lang=fr).
