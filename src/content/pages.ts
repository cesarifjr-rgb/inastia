export type Locale = "fr" | "en";

export type PageContent = {
  slug: string;
  kind: "service" | "location" | "about" | "audit";
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  intro: string;
  image: "villa_amichi" | "villa_lova" | "casa_verde";
  imageAlt: string;
  sections: { title: string; summary?: string; text: string; items?: string[] }[];
  faq: { question: string; answer: string }[];
};

export const managementHandoverContent = {
  fr: {
    eyebrow: "Préparer la reprise",
    title: "Votre logement est déjà en location ?",
    intro: "Que vous gériez vous-même votre location ou avec une conciergerie, nous préparons le relais à partir de votre organisation actuelle.",
    steps: [
      {
        title: "Réservations et calendrier",
        text: "Nous faisons le point sur les séjours confirmés, les arrivées à venir et vos périodes personnelles. Nous précisons qui suit chaque réservation pendant la transition.",
      },
      {
        title: "Annonces et accès",
        text: "Nous examinons vos annonces, les comptes qui les portent et les accès nécessaires à leur gestion. Les possibilités de reprise sont vérifiées avec vous avant toute modification.",
      },
      {
        title: "Clés et date de relais",
        text: "Nous préparons les accès au logement, la remise des clés et les consignes utiles. Nous convenons ensemble d’une date de démarrage et des tâches reprises par Inastia.",
      },
    ],
    note: "Le transfert des comptes, des avis ou des réservations n’est pas automatique. Les modalités dépendent de votre situation et des plateformes utilisées.",
  },
  en: {
    eyebrow: "Preparing the handover",
    title: "Already renting out your property?",
    intro: "Whether you manage your rental yourself or work with a management company, we plan the handover around your current arrangements.",
    steps: [
      {
        title: "Bookings and calendar",
        text: "We review confirmed stays, upcoming arrivals and your own time at the property. We agree who handles each booking during the transition.",
      },
      {
        title: "Listings and access",
        text: "We review your listings, the accounts that hold them and the access needed to manage them. We check the handover options with you before making any changes.",
      },
      {
        title: "Keys and handover date",
        text: "We prepare property access, the key handover and useful instructions. Together, we agree a start date and the tasks Inastia will take over.",
      },
    ],
    note: "Accounts, reviews and bookings do not transfer automatically. The arrangements depend on your situation and the platforms you use.",
  },
};

export const pages: Record<Locale, PageContent[]> = {
  fr: [
    {
      slug: "conciergerie-airbnb-porto-vecchio",
      kind: "location",
      title: "Conciergerie Porto-Vecchio : location saisonnière | Inastia",
      description:
        "Propriétaire à Porto-Vecchio ? Gestion complète de votre location saisonnière : annonces, voyageurs, ménage et linge. Première location ou reprise de gestion.",
      eyebrow: "Porto-Vecchio",
      heading:
        "Votre conciergerie pour la location saisonnière à Porto-Vecchio.",
      intro:
        "Annonce, réservations, messages voyageurs, passages sur place : la location demande un suivi régulier, même quand vous êtes loin. Notre équipe familiale en assure la gestion complète à Porto-Vecchio. Vous choisissez vos périodes personnelles et validez les interventions supplémentaires. Nous coordonnons le quotidien.",
      image: "villa_amichi",
      imageAlt: "Villa d’Amichi, une maison du portfolio Inastia à Pinarello",
      sections: [
        {
          title: "Porto-Vecchio : situer votre logement et ses accès",
          text: "Pour étudier votre location à Porto-Vecchio, précisez le quartier ou le lieu-dit, pas seulement la commune. L’accès à la résidence, le stationnement, les escaliers éventuels et la remise des clés nous aident à organiser les arrivées et les passages de l’équipe. Pour un logement dans les environs, nous confirmons la prise en charge à partir de son adresse.",
          items: [
            "Quartier, lieu-dit ou adresse du logement",
            "Accès, stationnement et consignes de la résidence, le cas échéant",
            "Capacité d’accueil, séjours confirmés et périodes personnelles",
          ],
        },
        {
          title: "Une saison qui se prépare",
          text: "Avant les premières réservations, nous faisons le point sur votre annonce, vos prix et vos disponibilités. Vous définissez vos périodes personnelles. Nous organisons les prestations nécessaires au logement.",
          items: [
            "Présentation de l’annonce",
            "Tarification et calendrier",
            "Organisation des prestations sur place",
          ],
        },
        {
          title: "Un relais entre chaque séjour",
          text: "Des clés au linge propre, chaque rotation demande de la coordination. Nous organisons les arrivées, le ménage et la vérification de la préparation du logement. Les photos après intervention documentent cette préparation. Les anomalies vous sont signalées.",
          items: [
            "Coordination des arrivées et départs",
            "Contrôle du ménage",
            "Suivi des petites interventions",
          ],
        },
        {
          title: "Les informations qui vous concernent",
          text: "Nous suivons les échanges voyageurs et vous transmettons les points qui demandent votre attention. Vous gardez la vue sur le calendrier et les interventions, sans avoir à coordonner chaque passage vous-même.",
        },
      ],
      faq: [
        {
          question: "Intervenez-vous dans les environs de Porto-Vecchio ?",
          answer:
            "Nous étudions les demandes à Porto-Vecchio et dans ses environs. L’adresse et les contraintes d’accès nous permettent de confirmer les prestations possibles.",
        },
        {
          question:
            "Mon logement est déjà en location. Pouvez-vous reprendre le suivi ?",
          answer:
            "Oui. Nous examinons les réservations confirmées, les annonces, les accès aux comptes et les clés pour convenir d’une date de relais. Le transfert des comptes, des avis ou des réservations n’est pas automatique : les possibilités sont vérifiées selon votre situation et les plateformes.",
        },
        {
          question: "Comment préparer une première location à Porto-Vecchio ?",
          answer:
            "Indiquez le secteur précis, le type de logement, sa capacité et les périodes où vous souhaitez le louer. L’audit gratuit peut se faire sans annonce existante. Il permet d’échanger sur les préparatifs et les conditions d’une gestion possible, sans prévision de revenus.",
        },
        {
          question: "Comment est établi le tarif ?",
          answer:
            "La commission est de 20 % TTC sur le montant des nuitées avant déduction des frais de plateforme, hors ménage, linge et taxe de séjour. Les prestations facturées séparément et les modalités du contrat sont précisées dans la proposition avant le démarrage.",
        },
        {
          question:
            "Puis-je vous confier uniquement le ménage, l’accueil ou l’annonce ?",
          answer:
            "Pour vos locations, l’annonce, l’accueil et les rotations font partie de la gestion complète. Pour une résidence secondaire à usage personnel, Inastia propose aussi une offre d’intendance avec visites régulières et prestations complémentaires. Nous ne proposons pas de ménage ou de gestion d’annonce isolés en dehors de ces offres. Les prestations et leurs coûts sont précisés dans la proposition.",
        },
      ],
    },
    {
      slug: "conciergerie-location-saisonniere-solenzara",
      kind: "location",
      title: "Conciergerie à Solenzara et Sari-Solenzara | Inastia",
      description:
        "Conciergerie à Solenzara et Sari-Solenzara : gestion de votre location saisonnière, annonces, voyageurs et rotations. Secteur et accès étudiés avec vous.",
      eyebrow: "Solenzara · Sari-Solenzara",
      heading: "À Solenzara, déléguez toute votre location saisonnière.",
      intro:
        "Propriétaire d’une maison ou d’une villa à Solenzara ? Notre gestion complète réunit la création et la diffusion des annonces, les prix et le calendrier, les réservations, les échanges voyageurs et la coordination sur place. Vous gardez un lien direct avec notre équipe pour les décisions concernant votre bien.",
      image: "villa_lova",
      imageAlt: "Cala Lova, à Cala d’Oro, Solenzara",
      sections: [
        {
          title: "Solenzara, Cala d’Oro : partir de l’adresse exacte",
          text: "La photo de cette page présente Cala Lova, une maison de notre portfolio à Cala d’Oro, Solenzara. Pour votre propre logement à Solenzara ou sur la commune de Sari-Solenzara, précisez le lieu-dit, les conditions d’accès et la remise des clés. Nous confirmons le secteur couvert et les passages possibles à partir de ces informations, avant de convenir de la gestion.",
        },
        {
          title: "Organiser les rotations",
          text: "Quand un départ précède une arrivée, le ménage et le linge doivent suivre le même planning. Les contrôles et les photos documentent la préparation. Les besoins de maintenance vous sont signalés.",
          items: [
            "Ménage et préparation du linge",
            "Organisation de l’accueil",
            "Remontée des anomalies",
          ],
        },
        {
          title: "Prendre le relais au bon moment",
          text: "Première mise en location ou annonce déjà active : nous partons de votre situation pour préparer la gestion complète. Nous relions le suivi de l’annonce, le guide voyageur et la coordination des séjours. La proposition précise les tâches confiées et les frais avant le démarrage.",
        },
      ],
      faq: [
        {
          question: "Toute la commune de Sari-Solenzara est-elle couverte ?",
          answer:
            "La commune seule ne permet pas de confirmer une prise en charge. Indiquez l’adresse ou le lieu-dit et les contraintes d’accès : nous vérifions avec vous l’organisation des arrivées, du ménage et des passages prévus pour ce logement.",
        },
        {
          question: "Pouvez-vous préparer une première mise en location ?",
          answer:
            "Oui. Le premier audit gratuit permet de faire le point sur votre logement. La préparation de l’annonce, du calendrier et des règles de séjour peut ensuite être organisée dans le cadre de la gestion complète, selon les prestations convenues.",
        },
        {
          question: "Qui suit les petits travaux ?",
          answer:
            "Nous signalons les besoins de maintenance et coordonnons les interventions que vous autorisez. Leur coût est précisé séparément de la commission de gestion.",
        },
        {
          question:
            "Comment les rotations s’intègrent-elles à la gestion complète ?",
          answer:
            "Nous les coordonnons avec les réservations et les arrivées dans le cadre de la gestion complète. Les passages, le ménage, le linge et les consommables sont précisés dans la proposition, avec leurs coûts.",
        },
        {
          question:
            "Puis-je vous confier uniquement le ménage, l’accueil ou l’annonce ?",
          answer:
            "Pour vos locations, l’annonce, l’accueil et les rotations font partie de la gestion complète. Pour une résidence secondaire à usage personnel, Inastia propose aussi une offre d’intendance avec visites régulières et prestations complémentaires. Nous ne proposons pas de ménage ou de gestion d’annonce isolés en dehors de ces offres. Les prestations et leurs coûts sont précisés dans la proposition.",
        },
      ],
    },
    {
      slug: "conciergerie-airbnb-zonza-pinarello",
      kind: "location",
      title: "Conciergerie Pinarello et Sainte-Lucie de Porto-Vecchio | Inastia",
      description:
        "Gestion de location à Pinarello et Sainte-Lucie-de-Porto-Vecchio, sur le littoral de Zonza : annonces, voyageurs et suivi du logement. Secteur à confirmer.",
      eyebrow: "Pinarello · Sainte-Lucie-de-Porto-Vecchio · Zonza",
      heading: "Votre maison à Pinarello. Notre équipe pour la location.",
      intro:
        "Vous souhaitez louer votre maison tout en gardant des moments pour votre famille ? Nous suivons l’annonce, les réservations, les voyageurs et la préparation du logement dans le cadre de la gestion complète. Vos périodes personnelles s’organisent selon le calendrier et les modalités convenus.",
      image: "casa_verde",
      imageAlt: "Casa Verde, à Pinarello, Zonza",
      sections: [
        {
          title: "Préciser où se trouve votre maison",
          text: "La commune de Zonza comprend le village en montagne et un secteur littoral autour de Sainte-Lucie-de-Porto-Vecchio et Pinarello. Pour votre demande, précisez le secteur, l’adresse et les conditions d’accès à la maison. Ces informations nous permettent de confirmer la prise en charge et d’organiser les passages prévus. Le nom de la commune seul ne suffit pas.",
        },
        {
          title: "Une préparation à sa mesure",
          text: "Le nombre de chambres, la capacité d’accueil et les extérieurs donnent le cadre. Nous organisons le ménage, le linge et les contrôles photo selon votre logement et les prestations convenues.",
        },
        {
          title: "Des voyageurs qui ont leurs repères",
          text: "Avant l’arrivée, les consignes d’accès et le guide voyageur donnent les informations utiles. Pendant le séjour, notre équipe répond aux questions des voyageurs sur le logement et leur séjour. L’accueil se construit aussi dans ces échanges.",
          items: [
            "Organisation des clés et de l’arrivée",
            "Guide voyageur",
            "Suivi des demandes pendant le séjour",
          ],
        },
        {
          title: "Une présence quand il le faut",
          text: "Le suivi de l’annonce, des prix et du calendrier est relié à la coordination sur place dans notre gestion complète. Clés, consommables ou petite réparation : les besoins, les prestations et leurs coûts sont définis ensemble, et les interventions qui demandent votre décision vous sont signalées.",
        },
      ],
      faq: [
        {
          question: "Pinarello, Pinarellu et le village de Zonza : quel secteur préciser ?",
          answer:
            "Pinarello, aussi appelé Pinarellu, est le village marin près de Sainte-Lucie-de-Porto-Vecchio. Le village de Zonza se trouve en montagne. Précisez le lieu-dit ou l’adresse du logement : notre présence sur le littoral ne signifie pas une couverture automatique de toute la commune.",
        },
        {
          question: "Accompagnez-vous les villas familiales ?",
          answer:
            "Oui. Nous prenons en compte la capacité, les chambres et les contraintes des extérieurs pour définir l’organisation adaptée.",
        },
        {
          question: "Que contient le guide voyageur ?",
          answer:
            "Il rassemble les informations utiles au séjour, les consignes du logement et des recommandations locales. Son contenu est adapté à votre maison.",
        },
        {
          question: "Puis-je garder des dates pour ma famille ?",
          answer:
            "Oui. Vos périodes personnelles sont définies et bloquées dans le calendrier en tenant compte des réservations déjà confirmées et des modalités convenues ensemble.",
        },
        {
          question:
            "Puis-je vous confier uniquement le ménage, l’accueil ou l’annonce ?",
          answer:
            "Pour vos locations, l’annonce, l’accueil et les rotations font partie de la gestion complète. Pour une résidence secondaire à usage personnel, Inastia propose aussi une offre d’intendance avec visites régulières et prestations complémentaires. Nous ne proposons pas de ménage ou de gestion d’annonce isolés en dehors de ces offres. Les prestations et leurs coûts sont précisés dans la proposition.",
        },
      ],
    },
    {
      slug: "conciergerie-airbnb-lecci-saint-cyprien",
      kind: "location",
      title: "Conciergerie Saint-Cyprien et Lecci, Corse | Inastia",
      description:
        "Votre location de courte durée à Lecci ou Saint-Cyprien, en Corse : annonces, réservations, accueil, ménage et linge. Gestion complète avec Inastia.",
      eyebrow: "Lecci · Saint-Cyprien · Corse-du-Sud",
      heading: "Votre conciergerie à Lecci et Saint-Cyprien, en Corse.",
      intro:
        "Préparer l’annonce, répondre aux voyageurs et organiser la maison entre deux séjours : nous réunissons ces tâches dans notre gestion complète à Lecci et Saint-Cyprien. Vous n’avez plus à en coordonner chaque étape. Les prestations et leurs coûts sont définis ensemble.",
      image: "villa_amichi",
      imageAlt: "Villa d’Amichi, une maison du portfolio Inastia à Pinarello",
      sections: [
        {
          title: "Saint-Cyprien, à Lecci : préciser le secteur de votre location",
          text: "Cette page concerne Saint-Cyprien, aussi appelé San Ciprianu, sur le littoral de Lecci près de Porto-Vecchio. Pour une maison ou un appartement dans ce secteur, indiquez le lieu-dit ou le nom de la résidence et ses accès. Nous vérifions la prise en charge du logement avant de définir les prestations.",
          items: [
            "Adresse ou résidence et capacité d’accueil",
            "Stationnement, clés et accès communs éventuels",
            "Dates de location et séjours que vous souhaitez conserver",
          ],
        },
        {
          title: "Une annonce qui dit l’essentiel",
          text: "À Saint-Cyprien, la situation par rapport à la plage doit être décrite à partir du logement et de son accès réel. Nous précisons les équipements, le stationnement et les espaces partagés lorsqu’il y en a. L’objectif : aider les voyageurs à choisir en connaissant les conditions du séjour, sans annoncer une distance ou un accès à pied non vérifiés.",
        },
        {
          title: "Un même suivi pour les prestations",
          text: "Arrivées, départs, ménage et linge sont coordonnés autour du calendrier. Vous disposez d’un interlocuteur pour les prestations convenues et les petites interventions à organiser.",
          items: [
            "Check-in et check-out",
            "Ménage et linge",
            "Signalement des besoins de maintenance",
          ],
        },
        {
          title: "Votre calendrier, vos choix",
          text: "Vos périodes personnelles sont définies et bloquées dans le calendrier en tenant compte des réservations déjà confirmées et des modalités convenues ensemble. Nous coordonnons les réservations et les séjours. Vous conservez les décisions qui vous reviennent concernant votre maison. Prestations, coûts et modalités sont précisés avant le démarrage.",
        },
      ],
      faq: [
        {
          question: "Votre conciergerie intervient-elle à Saint-Cyprien en Corse ?",
          answer:
            "Nous étudions les locations de courte durée à Saint-Cyprien, sur la commune de Lecci en Corse-du-Sud. Précisez la résidence ou le lieu-dit en plus de la commune. L’adresse et les conditions d’accès permettent de confirmer la prise en charge de votre logement.",
        },
        {
          question: "Pouvez-vous reprendre une annonce déjà active à Lecci ?",
          answer:
            "Oui, après examen des réservations, du calendrier, des accès aux annonces et de l’organisation actuelle. Nous préparons la remise des clés et la date de relais avec vous. Le transfert des comptes et des avis dépend des plateformes et n’est pas automatique.",
        },
        {
          question: "Peut-on commencer par un audit avant la saison ?",
          answer:
            "Oui, même sans annonce existante. La commune, le quartier ou la résidence, le type de logement et sa capacité nous donnent une première base pour échanger sur les préparatifs et une gestion possible.",
        },
        {
          question: "L’accueil peut-il être autonome ?",
          answer:
            "Oui. L’accueil personnalisé ou autonome est défini selon le logement et son organisation. Nous préparons les consignes nécessaires aux voyageurs.",
        },
        {
          question: "Que gardez-vous en main avec la gestion complète ?",
          answer:
            "Vous gardez vos séjours personnels et les décisions qui vous reviennent. Nous suivons l’annonce, les réservations et la coordination locale dans le périmètre convenu. Les prestations, le linge et les frais sont détaillés dans la proposition.",
        },
        {
          question:
            "Puis-je vous confier uniquement le ménage, l’accueil ou l’annonce ?",
          answer:
            "Pour vos locations, l’annonce, l’accueil et les rotations font partie de la gestion complète. Pour une résidence secondaire à usage personnel, Inastia propose aussi une offre d’intendance avec visites régulières et prestations complémentaires. Nous ne proposons pas de ménage ou de gestion d’annonce isolés en dehors de ces offres. Les prestations et leurs coûts sont précisés dans la proposition.",
        },
      ],
    },
    {
      slug: "conciergerie-ghisonaccia",
      kind: "location",
      title: "Conciergerie Ghisonaccia : gestion saisonnière | Inastia",
      description:
        "Gestion complète de location à Ghisonaccia, Ventiseri et Prunelli-di-Fiumorbo : annonce, voyageurs et suivi local avec Inastia.",
      eyebrow: "Ghisonaccia · Ventiseri · Prunelli-di-Fiumorbo",
      heading: "Un relais près de Ghisonaccia pour votre location.",
      intro:
        "Depuis Travo, à Ventiseri, notre équipe familiale suit les locations autour de Ghisonaccia et de Prunelli-di-Fiumorbo. Notre gestion complète relie l’annonce, les réservations et la coordination locale. Vous gardez un lien direct avec nous pour les informations et les décisions concernant votre maison.",
      image: "villa_lova",
      imageAlt: "Cala Lova, une maison du portfolio Inastia à Solenzara",
      sections: [
        {
          title: "Depuis Travo : préciser votre secteur autour de Ghisonaccia",
          text: "Notre équipe est basée à Travo, sur la commune de Ventiseri. Pour une demande à Ghisonaccia, Ventiseri ou Prunelli-di-Fiumorbo, indiquez aussi le quartier ou le lieu-dit et les accès. Nous vérifions la possibilité d’organiser les arrivées, les rotations et les passages pour votre logement, puis précisons les modalités retenues dans la proposition.",
        },
        {
          title: "Faire progresser votre annonce",
          text: "Une annonce existante mérite parfois un nouveau regard. Texte, prix, calendrier : l’audit identifie les priorités. Si vous débutez, nous préparons avec vous les bases de la mise en location.",
          items: [
            "Création ou optimisation d’annonce",
            "Suivi du calendrier",
            "Ajustements selon la saison",
          ],
        },
        {
          title: "Garder un lien avec le terrain",
          text: "Nous organisons le ménage, le linge et les consommables entre les séjours. Nous vous signalons les imprévus et les interventions à décider, puis coordonnons celles que vous autorisez.",
        },
      ],
      faq: [
        {
          question: "Où êtes-vous installés ?",
          answer:
            "Inastia est située à Travo, sur la commune de Ventiseri. Nous accompagnons notamment les biens à Ghisonaccia, Ventiseri et Prunelli-di-Fiumorbo.",
        },
        {
          question: "Travaillez-vous avec Airbnb, Booking et Abritel ?",
          answer:
            "Nous créons ou améliorons vos annonces sur Airbnb, Booking et Abritel, puis suivons leur mise à jour et les réservations. Cette diffusion fait partie de la gestion complète. Inastia n’est pas affiliée à ces plateformes.",
        },
        {
          question: "Quels renseignements envoyer pour commencer ?",
          answer:
            "Indiquez la commune, le type de bien, la capacité d’accueil et votre situation actuelle : première location, annonce existante ou besoin de relais sur place.",
        },
        {
          question:
            "Puis-je vous confier uniquement le ménage, l’accueil ou l’annonce ?",
          answer:
            "Pour vos locations, l’annonce, l’accueil et les rotations font partie de la gestion complète. Pour une résidence secondaire à usage personnel, Inastia propose aussi une offre d’intendance avec visites régulières et prestations complémentaires. Nous ne proposons pas de ménage ou de gestion d’annonce isolés en dehors de ces offres. Les prestations et leurs coûts sont précisés dans la proposition.",
        },
      ],
    },
    {
      slug: "gestion-airbnb-corse-du-sud",
      kind: "service",
      title: "Gestion complète de location saisonnière en Corse | Inastia",
      description:
        "Gestion de votre location en Corse de A à Z : annonces, réservations, ménage, linge, clés, assistance voyageurs 24 h/24 et 7 j/7, cautions et dommages.",
      eyebrow: "Gestion complète",
      heading: "Votre location gérée à 100 %, de A à Z.",
      intro:
        "De la création des annonces au suivi des dommages, notre équipe familiale prend en charge toutes les étapes de votre location en Corse. Réservations, prix, ménage, linge, clés et assistance voyageurs 24 h/24 et 7 j/7 : vous déléguez la gestion de A à Z. Vous gardez vos séjours personnels, encaissez directement les loyers et validez les dépenses supplémentaires.",
      image: "villa_amichi",
      imageAlt: "Villa d’Amichi, à Pinarello, Zonza",
      sections: [
        {
          title: "Annonces et diffusion",
          summary: "Photos, annonces et diffusion sur Airbnb, Booking et Abritel.",
          text: "Nous organisons les photos et la mise en valeur de votre logement, rédigeons son descriptif et renseignons les équipements, les règles de séjour et les informations pratiques. Nous créons ou améliorons vos annonces sur Airbnb, Booking et Abritel, puis les mettons à jour. Vous nous confiez la présentation et la diffusion de votre location de A à Z.",
          items: [
            "Photos et mise en valeur du logement",
            "Rédaction et mise à jour des annonces",
            "Diffusion sur Airbnb, Booking et Abritel",
          ],
        },
        {
          title: "Réservations et voyageurs",
          summary: "Demandes et échanges suivis avant, pendant et après le séjour.",
          text: "Nous traitons les demandes de réservation, examinons les informations de profil et les avis disponibles, et expliquons les règles de la maison. Nous répondons aux voyageurs avant, pendant et après leur séjour, préparons les informations utiles et suivons leurs avis après le départ. Vous déléguez les échanges et le suivi des réservations à notre équipe.",
          items: [
            "Suivi des demandes, profils et avis disponibles",
            "Règles du logement expliquées aux voyageurs",
            "Messages avant, pendant et après le séjour",
          ],
        },
        {
          title: "Ménage, linge et consommables",
          summary: "Nous coordonnons les rotations. Le ménage, le linge et les consommables sont facturés séparément aux voyageurs.",
          text: "Nous prenons en charge le ménage entre les séjours, la fourniture du linge et le réassort des consommables. Nous organisons chaque passage autour du calendrier des arrivées, puis vérifions la préparation avec une checklist et des photos de fin d’intervention. La coordination fait partie de la gestion. Le ménage, le linge et les consommables sont facturés séparément aux voyageurs selon le devis.",
          items: [
            "Ménage entre les séjours et fourniture du linge",
            "Réassort des consommables",
            "Vérification de la préparation, checklist et photos",
          ],
        },
        {
          title: "Tarification et calendrier",
          summary: "Des prix ajustés au marché et vos périodes personnelles intégrées au calendrier.",
          text: "Nous analysons le marché local, la saison et la demande pour ajuster les prix de vos nuitées et favoriser les réservations. Nous tenons à jour les disponibilités et organisons le calendrier. Vous choisissez vos séjours personnels. Nous bloquons ces dates en tenant compte des réservations déjà confirmées.",
          items: [
            "Prix ajustés selon la saison, la demande et le marché",
            "Suivi des disponibilités et des réservations",
            "Vos périodes personnelles intégrées au calendrier",
          ],
        },
        {
          title: "Arrivées, départs et clés",
          summary: "Consignes, accueil et clés organisés, puis contrôle du logement après le départ.",
          text: "Nous préparons les consignes d’accès et le guide du logement, organisons l’accueil et gérons la remise des clés. L’arrivée est personnalisée ou autonome selon la maison et ses accès. Au départ, nous récupérons les clés ou vérifions leur restitution, contrôlons le logement et signalons les anomalies. Vous n’avez pas à organiser chaque arrivée et chaque départ.",
          items: [
            "Consignes d’accès et guide voyageur",
            "Accueil et remise des clés adaptés à la maison",
            "Restitution des clés et contrôle après le départ",
          ],
        },
        {
          title: "Assistance et maintenance",
          summary: "Assistance voyageurs 24 h/24, 7 j/7. Les réparations et les achats nécessitent votre accord.",
          text: "Notre équipe est joignable par les voyageurs 24 h/24 et 7 j/7. Nous évaluons le problème avec eux, apportons les premières indications et organisons les intervenants nécessaires. Vous êtes informé des anomalies et validez les réparations et achats à votre charge. L’assistance est continue. Le délai d’une intervention sur place dépend du problème, des accès et de la disponibilité de l’intervenant.",
          items: [
            "Une équipe joignable 24 h/24 et 7 j/7",
            "Évaluation du problème et organisation des intervenants",
            "Réparations et achats soumis à votre accord",
          ],
        },
        {
          title: "Cautions et dommages",
          summary: "Constats et démarches suivis, selon les conditions du dépôt ou de la couverture applicable.",
          text: "Nous suivons le dispositif de dépôt de garantie prévu par la plateforme ou le canal de réservation utilisé. En cas de dommage constaté, nous réunissons les constats, photos et justificatifs, puis suivons les démarches auprès de la plateforme et des assureurs concernés. Vous êtes informé de l’avancement et des décisions à prendre. Le traitement et l’indemnisation dépendent des conditions du dépôt ou de la couverture applicable.",
          items: [
            "Suivi du dépôt de garantie selon le canal de réservation",
            "Constats, photos et justificatifs des dommages",
            "Démarches auprès des plateformes et assureurs concernés",
          ],
        },
      ],
      faq: [
        {
          question: "Que signifie une gestion à 100 % ?",
          answer:
            "Nous prenons en charge toutes les étapes : annonces, réservations, voyageurs, ménage et linge, prix et calendrier, clés, assistance 24 h/24 et 7 j/7, puis suivi des cautions et dommages. La commission reste de 20 % TTC des nuitées avant frais de plateforme. Le ménage, le linge et les consommables sont facturés séparément aux voyageurs. Les réparations et achats supplémentaires restent à votre charge après accord. Gestion complète ne signifie donc pas tous frais compris.",
        },
        {
          question: "Quels logements pouvez-vous prendre en charge ?",
          answer:
            "Nous étudions les logements sur la côte orientale de la Corse, de Ghisonaccia à Porto-Vecchio. L’adresse précise, les accès, le type de bien et sa capacité permettent de vérifier l’organisation des arrivées et des passages. Le nom de la commune seul ne confirme pas la prise en charge.",
        },
        {
          question: "Comment serai-je informé du suivi de ma maison ?",
          answer:
            "Vous échangez directement avec notre équipe. Nous vous signalons les anomalies et les interventions qui demandent votre décision. Les factures mensuelles détaillent les revenus locatifs, notre commission et les frais convenus.",
        },
        {
          question: "Que se passe-t-il en cas de problème pendant un séjour ?",
          answer:
            "Notre équipe est joignable par les voyageurs 24 h/24 et 7 j/7. Nous évaluons le problème, donnons les premières indications et organisons les intervenants nécessaires. Vous validez les réparations et achats à votre charge. La disponibilité de l’assistance est continue. Une intervention sur place est organisée selon le problème, les accès et la disponibilité de l’intervenant.",
        },
        {
          question: "Pouvez-vous reprendre une location déjà en cours ?",
          answer:
            "Oui, nous pouvons préparer la reprise d’une location existante. Nous examinons avec vous les réservations confirmées, l’annonce, les accès aux comptes et au logement, ainsi que la date de relais. Nous précisons ainsi les tâches à reprendre et les modalités du relais avant de commencer.",
        },
        {
          question: "Quelle est la durée de l’engagement et comment y mettre fin ?",
          answer:
            "La durée est précisée dans votre contrat. Les CGV prévoient une reconduction tacite, sauf dénonciation par lettre recommandée avec accusé de réception deux mois avant l’échéance. Elles prévoient aussi que les réservations déjà confirmées soient honorées jusqu’à leur terme et que les commissions correspondantes restent dues. Vous examinez ces conditions avant de vous engager.",
        },
        {
          question: "Puis-je continuer à occuper mon logement ?",
          answer:
            "Oui. Vos périodes personnelles sont définies et bloquées dans le calendrier en tenant compte des réservations déjà confirmées et des modalités convenues ensemble.",
        },
        {
          question: "La gestion complète a-t-elle un tarif unique ?",
          answer:
            "Oui. La commission est de 20 % TTC sur le montant des nuitées avant déduction des frais de plateforme, hors ménage, linge et taxe de séjour. Les frais séparés et les conditions propres à votre bien sont détaillés dans la proposition.",
        },
        {
          question: "Le ménage, le linge et les consommables sont-ils inclus ?",
          answer:
            "La coordination du ménage et du linge est incluse dans la commission. Les prestations de ménage, le linge et les consommables sont facturés séparément selon le devis et payés par le locataire. La proposition précise les prestations et leurs coûts pour votre logement.",
        },
        {
          question:
            "Puis-je vous confier uniquement le ménage, l’accueil ou l’annonce ?",
          answer:
            "Pour vos locations, l’annonce, l’accueil et les rotations font partie de la gestion complète. Pour une résidence secondaire à usage personnel, Inastia propose aussi une offre d’intendance avec visites régulières et prestations complémentaires. Nous ne proposons pas de ménage ou de gestion d’annonce isolés en dehors de ces offres. Les prestations et leurs coûts sont précisés dans la proposition.",
        },
      ],
    },
    {
      slug: "about",
      kind: "about",
      title: "À propos d’Inastia : conciergerie familiale en Corse",
      description:
        "Découvrez Inastia, une entreprise familiale de conciergerie sur la côte orientale de la Corse. Un lien direct avec les propriétaires, une attention au séjour.",
      eyebrow: "L’esprit Inastia",
      heading: "Des propriétaires à vos côtés pour gérer votre location.",
      intro:
        "Confier les clés de sa maison, c’est aussi confier son quotidien de location. Propriétaires nous-mêmes, nous avons créé Inastia pour accompagner les propriétaires en Corse. Vous échangez directement avec notre équipe familiale pour organiser la gestion complète et les points qui demandent votre décision.",
      image: "casa_verde",
      imageAlt: "Casa Verde, une maison accompagnée par Inastia à Pinarello",
      sections: [
        {
          title: "Notre équipe suit l’annonce et les réservations",
          text: "Notre équipe prépare ou améliore votre annonce, suit les réservations et ajuste les prix selon la saison. Nous relions le calendrier aux arrivées et aux prestations sur place. Vos périodes personnelles sont intégrées en tenant compte des réservations confirmées : vous déléguez le suivi sans renoncer à vos propres séjours.",
        },
        {
          title: "Notre équipe coordonne les voyageurs et la maison",
          text: "Nous préparons les consignes, organisons l’accueil et répondons aux voyageurs 24 h/24 et 7 j/7. Entre les séjours, nous prenons en charge le ménage, la fourniture du linge et les consommables, puis vérifions la préparation avec une checklist et des photos. Nous suivons aussi les besoins de maintenance et les démarches liées aux dommages. Vous validez les réparations et achats supplémentaires à votre charge.",
        },
        {
          title: "Vous échangez directement avec notre équipe",
          text: "Basés à Travo, nous restons votre lien avec le suivi de la maison. Vous échangez directement avec notre équipe et décidez des interventions supplémentaires. Vous encaissez les loyers sur votre compte. Nos factures mensuelles distinguent les honoraires et les frais convenus. Avant le démarrage, vous examinez les prestations, les coûts et les conditions dans la proposition.",
        },
      ],
      faq: [
        {
          question: "Où se situe Inastia ?",
          answer:
            "Notre entreprise est installée à Travo, sur la commune de Ventiseri. Notre secteur s’étend sur la côte orientale de la Corse, de Ghisonaccia à Porto-Vecchio.",
        },
        {
          question: "Comment se passe un premier échange ?",
          answer:
            "Après votre demande d’audit gratuit, nous vous rappelons sous 24 h, selon vos disponibilités. Nous parlons de votre logement, de son emplacement et de votre organisation actuelle pour préparer la gestion complète. L’audit reste qualitatif, sans prévision de revenus.",
        },
        {
          question: "Faut-il déjà louer son bien pour vous contacter ?",
          answer:
            "Non. Le premier audit gratuit est possible même sans annonce existante. La préparation de la première mise en location peut ensuite s’inscrire dans la gestion complète, selon le périmètre convenu.",
        },
        {
          question:
            "Puis-je vous confier uniquement le ménage, l’accueil ou l’annonce ?",
          answer:
            "Pour vos locations, l’annonce, l’accueil et les rotations font partie de la gestion complète. Pour une résidence secondaire à usage personnel, Inastia propose aussi une offre d’intendance avec visites régulières et prestations complémentaires. Nous ne proposons pas de ménage ou de gestion d’annonce isolés en dehors de ces offres. Les prestations et leurs coûts sont précisés dans la proposition.",
        },
      ],
    },
    {
      slug: "audit-gratuit-potentiel-locatif",
      kind: "audit",
      title: "Audit gratuit de votre location en Corse | Inastia",
      description:
        "Un premier audit gratuit pour préparer la gestion complète de votre location en Corse. Rappel sous 24 h selon vos disponibilités, sans prévision de revenus.",
      eyebrow: "Audit gratuit",
      heading: "Identifiez les priorités avant de déléguer votre location.",
      intro:
        "Vous préparez une première location ou souhaitez passer le relais ? L’audit gratuit vous aide à identifier les points à préparer, les informations manquantes et les prochaines étapes possibles. Nous vous rappelons sous 24 h, selon vos disponibilités, pour commencer l’échange sur votre logement. L’analyse est qualitative, sans prévision de revenus.",
      image: "villa_amichi",
      imageAlt: "Villa d’Amichi, à Pinarello, Zonza",
      sections: [
        {
          title: "1. Présentez votre bien et votre projet",
          text: "Indiquez la commune, le type de logement et votre situation : première mise en location ou annonce déjà publiée. La capacité d’accueil et le lien de l’annonce, s’il existe, complètent cette première base. Précisez aussi vos disponibilités pour le rappel. L’adresse du bien permet de confirmer les prestations possibles dans notre secteur, de Ghisonaccia à Porto-Vecchio.",
        },
        {
          title: "2. Identifiez les points à préparer",
          text: "Le premier échange porte sur votre organisation et ce que vous souhaitez déléguer. Nous examinons les informations du logement et, si elle existe, votre annonce : présentation, équipements, prix et avis. Nous faisons le point avec vous sur les priorités, les informations à compléter et les conditions d’une éventuelle prise en charge. Le délai de 24 h concerne le rappel, pas la réalisation complète de l’audit.",
          items: [
            "Les priorités pour l’annonce et l’organisation des séjours",
            "Les informations du logement à compléter",
            "Les prochaines étapes et les conditions de prise en charge",
          ],
        },
        {
          title: "3. Examinez la suite avant de décider",
          text: "L’audit vous aide à décider si vous souhaitez poursuivre vers la gestion complète. Dans ce cas, une proposition distincte précise les prestations, la commission, les frais et les conditions. Vous l’examinez avant de vous engager. L’audit reste gratuit et qualitatif. Il ne garantit ni revenus ni résultats locatifs.",
        },
      ],
      faq: [
        {
          question: "Qu’est-ce que l’audit m’aide à décider ?",
          answer:
            "Nous faisons le point sur les priorités de votre annonce et de vos séjours, les informations à compléter et les conditions d’une éventuelle prise en charge. Vous pouvez ensuite décider de poursuivre ou non vers une proposition de gestion. Cette première analyse est qualitative, sans estimation de revenus.",
        },
        {
          question: "L’audit est-il payant ?",
          answer:
            "Non, ce premier audit qualitatif est gratuit. Si vous souhaitez ensuite nous confier la gestion complète, les prestations et les conditions sont présentées dans une proposition distincte.",
        },
        {
          question: "L’audit est-il terminé sous 24 h ?",
          answer:
            "Le délai de 24 h concerne notre rappel, selon vos disponibilités. Il sert à commencer l’échange et à préciser votre situation. Il ne s’agit pas d’un engagement de réaliser l’audit complet dans ce délai.",
        },
        {
          question: "Donnez-vous un montant de revenus garanti ?",
          answer:
            "Non. L’audit est une première analyse qualitative des points à travailler. Les résultats d’une location dépendent notamment du bien, des disponibilités et de la demande.",
        },
        {
          question:
            "Mon logement n’a pas encore d’annonce. Puis-je demander un audit ?",
          answer:
            "Oui. La localisation, le type de bien, sa capacité et votre projet nous permettent de commencer l’échange et d’identifier les étapes de préparation.",
        },
        {
          question:
            "Puis-je vous confier uniquement le ménage, l’accueil ou l’annonce ?",
          answer:
            "Pour vos locations, l’annonce, l’accueil et les rotations font partie de la gestion complète. Pour une résidence secondaire à usage personnel, Inastia propose aussi une offre d’intendance avec visites régulières et prestations complémentaires. Nous ne proposons pas de ménage ou de gestion d’annonce isolés en dehors de ces offres. Les prestations et leurs coûts sont précisés dans la proposition.",
        },
      ],
    },
  ],
  en: [
    {
      slug: "conciergerie-airbnb-porto-vecchio",
      kind: "location",
      title: "Porto-Vecchio: full holiday rental management | Inastia",
      description:
        "Own a home in Porto-Vecchio? Full holiday rental management: listings, guests, cleaning and linen. Plan your first rental or a management handover.",
      eyebrow: "Porto-Vecchio",
      heading: "Holiday rental management for your Porto-Vecchio home.",
      intro:
        "Listings, bookings, guest messages and property visits need regular attention, even when you are away. Our family team provides full management in Porto-Vecchio. You choose your own stays and approve additional work. We coordinate the day-to-day tasks.",
      image: "villa_amichi",
      imageAlt: "Villa d’Amichi, an Inastia portfolio home in Pinarello",
      sections: [
        {
          title: "Porto-Vecchio: identify your property and its access",
          text: "When discussing your Porto-Vecchio rental, tell us the neighbourhood or locality as well as the municipality. Residence access, parking, any stairs and key arrangements help us organise arrivals and team visits. For a property in the surrounding area, we confirm management availability using its address.",
          items: [
            "Neighbourhood, locality or property address",
            "Access, parking and residence instructions where applicable",
            "Guest capacity, confirmed bookings and your own stays",
          ],
        },
        {
          title: "Prepare before the season",
          text: "We review your listing, prices and availability before the first bookings. You set aside your own stays. We organise the services your property needs.",
          items: [
            "Listing presentation",
            "Pricing and availability",
            "Coordination of on-site services",
          ],
        },
        {
          title: "A local hand between stays",
          text: "From keys to clean linen, each changeover takes coordination. We organise arrivals, cleaning and checks of the home’s preparation. Photographs after each visit document that preparation. We report any issues to you.",
          items: [
            "Arrival and departure coordination",
            "Cleaning checks",
            "Follow-up on minor maintenance",
          ],
        },
        {
          title: "The updates you need",
          text: "We handle guest conversations and bring matters that need your attention to you. You keep sight of the calendar and property visits without coordinating every visit yourself.",
        },
      ],
      faq: [
        {
          question: "Do you cover the area around Porto-Vecchio?",
          answer:
            "We consider properties in Porto-Vecchio and the surrounding area. The exact address and access requirements help us confirm which services we can provide.",
        },
        {
          question: "Can you take over an existing rental?",
          answer:
            "Yes. We review confirmed bookings, listings, account access and keys to agree a handover date. Accounts, reviews and bookings are not transferred automatically: we check the options for your situation and the platforms involved.",
        },
        {
          question: "How do I prepare a first rental in Porto-Vecchio?",
          answer:
            "Tell us the exact area, property type, guest capacity and when you would like to rent. The free review is available even without an existing listing. It helps us discuss preparations and possible management, without forecasting rental income.",
        },
        {
          question: "How is the price calculated?",
          answer:
            "Our commission is 20% including VAT of the accommodation amount before platform fees, excluding cleaning, linen and tourist tax. Services charged separately and the contract terms are set out in the proposal before management begins.",
        },
        {
          question:
            "Can I book cleaning, guest arrivals or listing support on their own?",
          answer:
            "For rentals, listing support, guest arrivals and changeovers are part of full management. For a second home used for your own stays, Inastia also offers regular home-care visits and additional services. We do not provide standalone cleaning or listing management outside these services. Services and costs are set out in the proposal.",
        },
      ],
    },
    {
      slug: "conciergerie-location-saisonniere-solenzara",
      kind: "location",
      title: "Holiday rental management in Solenzara | Inastia",
      description:
        "Holiday rental management in Solenzara and Sari-Solenzara: listings, guests and changeovers. We review the exact area and property access with you.",
      eyebrow: "Solenzara · Sari-Solenzara",
      heading: "Delegate your entire Solenzara holiday rental.",
      intro:
        "Own a house or villa in Solenzara? Our full management brings together listing creation and distribution, pricing and calendar management, bookings, guest communication and local coordination. You keep a direct link with our team for decisions about your property.",
      image: "villa_lova",
      imageAlt: "Cala Lova in Cala d’Oro, Solenzara",
      sections: [
        {
          title: "Solenzara and Cala d’Oro: start with the exact address",
          text: "The photograph on this page shows Cala Lova, a portfolio home in Cala d’Oro, Solenzara. For your own property in Solenzara or the municipality of Sari-Solenzara, specify the locality, access arrangements and key handover. We use these details to confirm coverage and possible visits before agreeing management.",
        },
        {
          title: "Coordinate each changeover",
          text: "When one stay follows another, cleaning and linen need a shared plan. Checks and photographs document the preparations, and maintenance needs are reported to you.",
          items: [
            "Cleaning and linen preparation",
            "Guest arrival arrangements",
            "Reporting issues found on site",
          ],
        },
        {
          title: "Step in when you need us",
          text: "Whether you are launching a rental or already taking bookings, we start with your current arrangements to prepare full management. We connect listing management, the guest guide and stay coordination. The proposal sets out the tasks and costs before work begins.",
        },
      ],
      faq: [
        {
          question: "Do you cover the whole municipality of Sari-Solenzara?",
          answer:
            "The municipality name alone is not enough to confirm management availability. Share the address or locality and access requirements: together, we check how arrivals, cleaning and planned visits can be organised for that property.",
        },
        {
          question: "Can you help with a first rental launch?",
          answer:
            "Yes. The free initial review helps us understand your home. Preparing the listing, calendar and house rules can then be arranged as part of full management, within the agreed services.",
        },
        {
          question: "Who follows up on minor maintenance?",
          answer:
            "We report maintenance needs and coordinate the work you approve. Its cost is specified separately from the management commission.",
        },
        {
          question: "How do changeovers fit into full management?",
          answer:
            "We coordinate them with bookings and arrivals as part of full management. Visits, cleaning, linen and supplies are specified in the proposal, including their costs.",
        },
        {
          question:
            "Can I book cleaning, guest arrivals or listing support on their own?",
          answer:
            "For rentals, listing support, guest arrivals and changeovers are part of full management. For a second home used for your own stays, Inastia also offers regular home-care visits and additional services. We do not provide standalone cleaning or listing management outside these services. Services and costs are set out in the proposal.",
        },
      ],
    },
    {
      slug: "conciergerie-airbnb-zonza-pinarello",
      kind: "location",
      title: "Pinarello & Sainte-Lucie holiday rental management | Inastia",
      description:
        "Rental management in Pinarello and Sainte-Lucie-de-Porto-Vecchio, on Zonza’s coast: listings, guests and property care. Exact coverage confirmed with you.",
      eyebrow: "Pinarello · Sainte-Lucie-de-Porto-Vecchio · Zonza",
      heading: "Your Pinarello home. Our team for the rental.",
      intro:
        "Want to rent out your home while keeping time there with your family? We manage the listing, bookings, guest communication and property preparation as part of full management. Your personal stays are arranged within the agreed calendar and terms.",
      image: "casa_verde",
      imageAlt: "Casa Verde in Pinarello, Zonza",
      sections: [
        {
          title: "Tell us exactly where your home is",
          text: "The municipality of Zonza includes the mountain village and a coastal area around Sainte-Lucie-de-Porto-Vecchio and Pinarello. In your enquiry, specify the area, address and access arrangements for your home. These details let us confirm whether we can take on management and organise the agreed visits. The municipality name alone is not enough.",
        },
        {
          title: "Preparation that fits your home",
          text: "Bedrooms, guest capacity and outdoor spaces set the scope. We organise cleaning, linen and photographic checks around your property and the services agreed.",
        },
        {
          title: "Help guests find their bearings",
          text: "Access instructions and the guest guide share useful details before arrival. During the stay, our team answers guests’ questions about the property and their visit. A welcome takes shape in these conversations too.",
          items: [
            "Keys and arrival arrangements",
            "A guest guide",
            "Support with requests during the stay",
          ],
        },
        {
          title: "Someone on the ground",
          text: "Our full management connects listing, pricing and calendar management with local coordination. Keys, supplies or a minor repair: needs, services and costs are agreed with you, and work requiring your decision is brought to your attention.",
        },
      ],
      faq: [
        {
          question: "Pinarello, Pinarellu and Zonza village: which area should I specify?",
          answer:
            "Pinarello, also called Pinarellu, is the seaside village near Sainte-Lucie-de-Porto-Vecchio. Zonza village is in the mountains. Share the locality or property address: our coastal presence does not automatically mean coverage throughout the municipality.",
        },
        {
          question: "Do you look after family villas?",
          answer:
            "Yes. We consider guest capacity, bedrooms and outdoor requirements to agree suitable arrangements for the property.",
        },
        {
          question: "What goes into the guest guide?",
          answer:
            "It brings together useful information for the stay, house instructions and local recommendations. The content is tailored to your home.",
        },
        {
          question: "Can I keep dates for my family?",
          answer:
            "Yes. Your personal stays are agreed and blocked in the calendar, taking account of confirmed bookings and the arrangements agreed together.",
        },
        {
          question:
            "Can I book cleaning, guest arrivals or listing support on their own?",
          answer:
            "For rentals, listing support, guest arrivals and changeovers are part of full management. For a second home used for your own stays, Inastia also offers regular home-care visits and additional services. We do not provide standalone cleaning or listing management outside these services. Services and costs are set out in the proposal.",
        },
      ],
    },
    {
      slug: "conciergerie-airbnb-lecci-saint-cyprien",
      kind: "location",
      title: "Saint-Cyprien & Lecci, Corsica: rental management | Inastia",
      description:
        "Your short-term rental in Lecci or Saint-Cyprien, Corsica: listings, bookings, guest arrivals, cleaning and linen. Full management with Inastia.",
      eyebrow: "Lecci · Saint-Cyprien · Southern Corsica",
      heading: "Rental management in Lecci and Saint-Cyprien, Corsica.",
      intro:
        "Preparing the listing, responding to guests and arranging the home between stays: we bring these tasks together in full management in Lecci and Saint-Cyprien. You no longer have to coordinate each step. We agree the services and costs together.",
      image: "villa_amichi",
      imageAlt: "Villa d’Amichi, an Inastia portfolio home in Pinarello",
      sections: [
        {
          title: "Saint-Cyprien in Lecci: locate your rental precisely",
          text: "This page covers Saint-Cyprien, also called San Ciprianu, on the coast of Lecci near Porto-Vecchio. For a house or apartment in this area, share the locality or residence name and access arrangements. We check management availability for the property before agreeing the services.",
          items: [
            "Address or residence and guest capacity",
            "Parking, keys and any shared access",
            "Rental dates and stays you want to keep for yourself",
          ],
        },
        {
          title: "A listing that makes things clear",
          text: "In Saint-Cyprien, the location in relation to the beach should reflect the property and its actual access. We describe amenities, parking and any shared spaces. The aim is to help guests understand the stay before booking, using verified details about distances and walking access.",
        },
        {
          title: "Services coordinated together",
          text: "Arrivals, departures, cleaning and linen are planned around the calendar. You have a contact for the agreed services and minor interventions that need arranging.",
          items: [
            "Check-in and check-out",
            "Cleaning and linen",
            "Maintenance needs reported",
          ],
        },
        {
          title: "Your calendar, your choices",
          text: "Your personal stays are agreed and blocked in the calendar, taking account of confirmed bookings and the arrangements agreed together. We coordinate bookings and stays. You keep the decisions that remain yours about the home. Services, costs and terms are specified before management begins.",
        },
      ],
      faq: [
        {
          question: "Do you manage rentals in Saint-Cyprien, Corsica?",
          answer:
            "We consider short-term rentals in Saint-Cyprien, within the municipality of Lecci in Southern Corsica. Share the residence or locality as well as the municipality. The exact address and access arrangements let us confirm whether we can manage your property.",
        },
        {
          question: "Can you take over an active listing in Lecci?",
          answer:
            "Yes, after reviewing bookings, the calendar, listing access and current arrangements. We prepare key handover and a start date with you. Account and review transfers depend on the platforms and are not automatic.",
        },
        {
          question: "Can we start with a review before the season?",
          answer:
            "Yes, even without an existing listing. The municipality, neighbourhood or residence, property type and guest capacity give us a starting point to discuss preparations and possible management.",
        },
        {
          question: "Is self check-in possible?",
          answer:
            "Yes. Personal or self check-in is agreed according to the property and its arrangements. We prepare the instructions guests will need.",
        },
        {
          question: "What stays in your hands with full management?",
          answer:
            "You keep your personal stays and the decisions that remain yours. We manage the listing, bookings and local coordination within the agreed scope. Services, linen and costs are detailed in the proposal.",
        },
        {
          question:
            "Can I book cleaning, guest arrivals or listing support on their own?",
          answer:
            "For rentals, listing support, guest arrivals and changeovers are part of full management. For a second home used for your own stays, Inastia also offers regular home-care visits and additional services. We do not provide standalone cleaning or listing management outside these services. Services and costs are set out in the proposal.",
        },
      ],
    },
    {
      slug: "conciergerie-ghisonaccia",
      kind: "location",
      title: "Ghisonaccia: holiday rental management | Inastia",
      description:
        "Full rental management in Ghisonaccia, Ventiseri and Prunelli-di-Fiumorbo: listings, guests and local coordination with Inastia.",
      eyebrow: "Ghisonaccia · Ventiseri · Prunelli-di-Fiumorbo",
      heading: "Local support for your rental near Ghisonaccia.",
      intro:
        "Based in Travo, Ventiseri, our family team looks after rentals around Ghisonaccia and Prunelli-di-Fiumorbo. Full management connects your listing, bookings and local coordination. You keep a direct link with us for updates and decisions about your home.",
      image: "villa_lova",
      imageAlt: "Cala Lova, an Inastia portfolio home in Solenzara",
      sections: [
        {
          title: "Based in Travo: identify your area around Ghisonaccia",
          text: "Our team is based in Travo, in the municipality of Ventiseri. For a property in Ghisonaccia, Ventiseri or Prunelli-di-Fiumorbo, also tell us the neighbourhood or locality and access arrangements. We check how arrivals, changeovers and property visits can be organised, then specify the agreed arrangements in the proposal.",
        },
        {
          title: "Give your listing a fresh perspective",
          text: "An existing listing can benefit from another look. Copy, prices and availability: the review identifies priorities. If you are starting out, we help prepare the foundations for your first rental.",
          items: [
            "Listing creation or improvement",
            "Calendar management",
            "Seasonal adjustments",
          ],
        },
        {
          title: "Keep a link to the property",
          text: "We arrange cleaning, linen and supplies between stays. We report unexpected issues and work that needs a decision, then coordinate the work you approve.",
        },
      ],
      faq: [
        {
          question: "Where are you based?",
          answer:
            "Inastia is based in Travo, in the municipality of Ventiseri. Our coverage includes Ghisonaccia, Ventiseri and Prunelli-di-Fiumorbo.",
        },
        {
          question: "Do you work with Airbnb, Booking and Abritel?",
          answer:
            "We create or improve your listings on Airbnb, Booking and Abritel, then keep them up to date and follow bookings. Distribution is part of full management. Inastia is not affiliated with these platforms.",
        },
        {
          question: "What should I send to get started?",
          answer:
            "Share the municipality, property type, guest capacity and your current situation: a first rental, an existing listing or a need for practical help on site.",
        },
        {
          question:
            "Can I book cleaning, guest arrivals or listing support on their own?",
          answer:
            "For rentals, listing support, guest arrivals and changeovers are part of full management. For a second home used for your own stays, Inastia also offers regular home-care visits and additional services. We do not provide standalone cleaning or listing management outside these services. Services and costs are set out in the proposal.",
        },
      ],
    },
    {
      slug: "gestion-airbnb-corse-du-sud",
      kind: "service",
      title: "Full holiday rental management in Corsica | Inastia",
      description:
        "Rental management in Corsica from start to finish: listings, bookings, cleaning, linen, keys, 24/7 guest assistance, deposits and damage follow-up.",
      eyebrow: "Full rental management",
      heading: "100% rental management, from start to finish.",
      intro:
        "From creating listings to following up on damage, our family team handles every stage of your Corsican rental. Bookings, pricing, cleaning, linen, keys and 24/7 guest assistance: you hand over management from start to finish. You keep your own stays, receive rental payments directly and approve additional spending.",
      image: "villa_amichi",
      imageAlt: "Villa d’Amichi in Pinarello, Zonza",
      sections: [
        {
          title: "Listings and distribution",
          summary: "Photographs, listings and distribution on Airbnb, Booking and Abritel.",
          text: "We arrange photographs and presentation of your home, write its description and add amenities, house rules and practical information. We create or improve your listings on Airbnb, Booking and Abritel, then keep them up to date. You hand over your rental’s presentation and distribution from start to finish.",
          items: [
            "Property photographs and presentation",
            "Listing copy and updates",
            "Distribution on Airbnb, Booking and Abritel",
          ],
        },
        {
          title: "Bookings and guests",
          summary: "Enquiries and guest messages handled before, during and after each stay.",
          text: "We handle booking enquiries, review available profile information and guest reviews, and explain the house rules. We answer guests before, during and after their stay, prepare useful information and follow up on their reviews after departure. Our team handles the conversations and booking follow-up for you.",
          items: [
            "Booking enquiries, available profiles and reviews",
            "House rules explained to guests",
            "Messages before, during and after each stay",
          ],
        },
        {
          title: "Cleaning, linen and supplies",
          summary: "We coordinate changeovers. Cleaning, linen and supplies are charged separately to guests.",
          text: "We take care of cleaning between stays, supplying linen and replenishing consumables. We schedule each visit around arrivals, then check preparation using a checklist and photographs at the end of the visit. Coordination is part of management. Cleaning, linen and supplies are charged separately to guests as quoted.",
          items: [
            "Cleaning between stays and linen provision",
            "Replenishing guest supplies",
            "Preparation checks, checklists and photographs",
          ],
        },
        {
          title: "Pricing and calendar",
          summary: "Rates adjusted to the market, with your own stays included in the calendar.",
          text: "We analyse the local market, season and demand to adjust your nightly prices and encourage bookings. We keep availability up to date and organise the calendar. You choose your own stays. We block those dates while taking confirmed bookings into account.",
          items: [
            "Rates adjusted for the season, demand and local market",
            "Availability and booking management",
            "Your own stays included in the calendar",
          ],
        },
        {
          title: "Arrivals, departures and keys",
          summary: "Access, arrivals and keys organised, followed by checks after departure.",
          text: "We prepare access instructions and the property guide, organise arrivals and handle key handovers. Check-in is personal or self-service depending on the home and its access. After departure, we collect the keys or check their return, inspect the property and report any issues. You no longer have to organise every arrival and departure.",
          items: [
            "Access instructions and a guest guide",
            "Arrival and key handover arrangements suited to the home",
            "Key returns and checks after departure",
          ],
        },
        {
          title: "Assistance and maintenance",
          summary: "24/7 guest assistance. Repairs and purchases require your approval.",
          text: "Our team can be reached by guests 24 hours a day, 7 days a week. We assess the problem with them, provide initial guidance and arrange the people needed to address it. We report issues to you, and you approve repairs and purchases at your expense. Assistance is available around the clock. The timing of an on-site visit depends on the problem, access and the contractor’s availability.",
          items: [
            "A team guests can reach 24 hours a day, 7 days a week",
            "Problem assessment and contractor arrangements",
            "Repairs and purchases submitted for your approval",
          ],
        },
        {
          title: "Deposits and damage",
          summary: "Evidence and claims followed up under the terms of the deposit or applicable cover.",
          text: "We follow the security deposit arrangements provided by the platform or booking channel used. If damage is found, we gather records, photographs and supporting documents, then follow up with the platform and relevant insurers. We keep you informed of progress and the decisions needed. Processing and compensation depend on the terms of the deposit or applicable cover.",
          items: [
            "Deposit follow-up through the relevant booking channel",
            "Damage records, photographs and supporting documents",
            "Follow-up with platforms and relevant insurers",
          ],
        },
      ],
      faq: [
        {
          question: "What does 100% management mean?",
          answer:
            "We handle every stage: listings, bookings, guests, cleaning and linen, pricing and availability, keys, 24/7 assistance, and deposit and damage follow-up. The commission remains 20% including VAT of accommodation before platform fees. Cleaning, linen and supplies are charged separately to guests. Additional repairs and purchases remain at your expense after approval. Full management therefore does not mean every cost is included.",
        },
        {
          question: "Which properties can you manage?",
          answer:
            "We consider homes on Corsica’s east coast, from Ghisonaccia to Porto-Vecchio. The exact address, access, property type and guest capacity help us assess arrival and visit arrangements. The municipality name alone does not confirm that we can manage a property.",
        },
        {
          question: "How will I hear about my property?",
          answer:
            "You speak directly with our team. We report issues and work that needs your decision. Monthly invoices detail rental income, our commission and agreed costs.",
        },
        {
          question: "What happens if there is a problem during a stay?",
          answer:
            "Our team can be reached by guests 24 hours a day, 7 days a week. We assess the problem, provide initial guidance and arrange the people needed to address it. You approve repairs and purchases at your expense. Assistance is available around the clock. On-site work is arranged according to the problem, access and the contractor’s availability.",
        },
        {
          question: "Can you take over an existing rental?",
          answer:
            "Yes, we can prepare to take over an existing rental. Together, we review confirmed bookings, the listing, account and property access, and the handover date. This defines the tasks to take over and the handover arrangements before work begins.",
        },
        {
          question: "How long is the agreement, and how can it end?",
          answer:
            "The duration is specified in your contract. The terms provide for automatic renewal unless either party gives notice by registered letter with acknowledgement of receipt two months before the end date. They also provide for confirmed bookings to be honoured through completion and the related commissions to remain payable. You review these conditions before committing.",
        },
        {
          question: "Can I still stay in my home?",
          answer:
            "Yes. Your personal stays are agreed and blocked in the calendar, taking account of confirmed bookings and the arrangements agreed together.",
        },
        {
          question: "Is there one fixed management rate?",
          answer:
            "Yes. Our commission is 20% including VAT of the accommodation amount before platform fees, excluding cleaning, linen and tourist tax. Separate costs and the terms for your property are detailed in the proposal.",
        },
        {
          question: "Are cleaning, linen and supplies included?",
          answer:
            "Cleaning and linen coordination is included in the commission. Cleaning services, linen and supplies are charged separately as quoted and paid by the guest. The proposal specifies the services and their costs for your property.",
        },
        {
          question:
            "Can I book cleaning, guest arrivals or listing support on their own?",
          answer:
            "For rentals, listing support, guest arrivals and changeovers are part of full management. For a second home used for your own stays, Inastia also offers regular home-care visits and additional services. We do not provide standalone cleaning or listing management outside these services. Services and costs are set out in the proposal.",
        },
      ],
    },
    {
      slug: "about",
      kind: "about",
      title: "About Inastia: family-run rental management in Corsica",
      description:
        "Meet Inastia, a family-run concierge on Corsica’s east coast. Direct relationships with owners and thoughtful attention to every stay.",
      eyebrow: "The Inastia approach",
      heading: "Fellow owners, here to manage your rental.",
      intro:
        "Handing over your keys also means handing over the day-to-day work of a rental. As owners ourselves, we created Inastia to support homeowners in Corsica. You speak directly with our family team about full management and the matters that need your decision.",
      image: "casa_verde",
      imageAlt: "Casa Verde, a home supported by Inastia in Pinarello",
      sections: [
        {
          title: "Our team manages the listing and bookings",
          text: "Our team prepares or improves your listing, follows bookings and adjusts prices for the season. We connect the calendar with arrivals and local services. Your own stays are included, taking confirmed bookings into account: you hand over the day-to-day work while keeping time in your home.",
        },
        {
          title: "Our team coordinates guests and property care",
          text: "We prepare instructions, organise arrivals and answer guests 24 hours a day, 7 days a week. Between stays, we take care of cleaning, linen provision and supplies, then check preparation using a checklist and photographs. We also follow up on maintenance needs and damage claims. You approve additional repairs and purchases at your expense.",
        },
        {
          title: "You speak directly with our team",
          text: "Based in Travo, we keep you connected to the care of your home. You speak directly with our team and decide on additional work. Rental payments go to your account. Our monthly invoices distinguish our fees from agreed costs. Before work begins, you review the services, costs and terms in the proposal.",
        },
      ],
      faq: [
        {
          question: "Where is Inastia based?",
          answer:
            "We are based in Travo, in the municipality of Ventiseri. Our area extends along Corsica’s east coast, from Ghisonaccia to Porto-Vecchio.",
        },
        {
          question: "What happens in a first conversation?",
          answer:
            "After your free review request, we call you back within 24 hours, taking your availability into account. We discuss your property, its location and your current arrangements to prepare for full management. The review is qualitative, without a rental income forecast.",
        },
        {
          question: "Do I need to be renting already?",
          answer:
            "No. The free initial review is available even without an existing listing. Preparing a first rental can then form part of full management, within the agreed scope.",
        },
        {
          question:
            "Can I book cleaning, guest arrivals or listing support on their own?",
          answer:
            "For rentals, listing support, guest arrivals and changeovers are part of full management. For a second home used for your own stays, Inastia also offers regular home-care visits and additional services. We do not provide standalone cleaning or listing management outside these services. Services and costs are set out in the proposal.",
        },
      ],
    },
    {
      slug: "audit-gratuit-potentiel-locatif",
      kind: "audit",
      title: "Free holiday rental review in Corsica | Inastia",
      description:
        "A free review to prepare full management of your Corsican rental. We call back within 24 hours at a time that suits you. The review excludes income forecasts.",
      eyebrow: "Free rental review",
      heading: "Identify what to prepare before handing over your rental.",
      intro:
        "Preparing your first rental or ready to hand over an existing one? The free review helps identify what needs preparation, missing information and possible next steps. We call you back within 24 hours, taking your availability into account, to begin discussing your home. The review is qualitative, without an income forecast.",
      image: "villa_amichi",
      imageAlt: "Villa d’Amichi in Pinarello, Zonza",
      sections: [
        {
          title: "1. Tell us about your home and plans",
          text: "Share the town, property type and your situation: a first rental or an existing listing. Guest capacity and a listing link, if available, add useful context. Let us know when you are available for a call. The property’s address helps us confirm the services possible within our area, from Ghisonaccia to Porto-Vecchio.",
        },
        {
          title: "2. Identify what needs preparation",
          text: "The first conversation covers your current arrangements and what you want to hand over. We examine the property information and, if you have one, your listing: presentation, amenities, pricing and reviews. Together, we consider priorities, information to complete and the conditions for possible management. The 24-hour commitment applies to the call back, not completion of the review.",
          items: [
            "Priorities for the listing and stay arrangements",
            "Property information to complete",
            "Next steps and conditions for taking on management",
          ],
        },
        {
          title: "3. Consider the next steps before deciding",
          text: "The review helps you decide whether to move towards full management. If you do, a separate proposal sets out services, commission, costs and terms. You consider it before committing. The review remains free and qualitative. It guarantees neither income nor rental results.",
        },
      ],
      faq: [
        {
          question: "What does the review help me decide?",
          answer:
            "Together, we consider priorities for your listing and stays, information to complete and the conditions for possible management. You can then decide whether to move on to a management proposal. This initial review is qualitative, without an income estimate.",
        },
        {
          question: "Is there a fee for the review?",
          answer:
            "No, this initial qualitative review is free. If you then wish to arrange full management, the services and terms are set out in a separate proposal.",
        },
        {
          question: "Is the review completed within 24 hours?",
          answer:
            "The 24-hour commitment is for our call back, taking your availability into account. It begins the conversation and helps clarify your situation. It is not a commitment to complete the whole review within that time.",
        },
        {
          question: "Do you guarantee an income figure?",
          answer:
            "No. The review is an initial qualitative assessment of areas to work on. Rental results depend on factors including the property, availability and demand.",
        },
        {
          question: "Can I request a review before I have a listing?",
          answer:
            "Yes. The location, property type, capacity and your plans give us a starting point for the conversation and the preparation needed.",
        },
        {
          question:
            "Can I book cleaning, guest arrivals or listing support on their own?",
          answer:
            "For rentals, listing support, guest arrivals and changeovers are part of full management. For a second home used for your own stays, Inastia also offers regular home-care visits and additional services. We do not provide standalone cleaning or listing management outside these services. Services and costs are set out in the proposal.",
        },
      ],
    },
  ],
};
