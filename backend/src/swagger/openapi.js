//http://localhost:5000/swagger
// docker compose up --build
const json = (ref) => ({ 'application/json': { schema: { $ref: ref } } });

const corps = (ref) => ({ required: true, content: json(ref) });

const idParam = (nom) => ({
  name: 'id',
  in: 'path',
  required: true,
  description: `Identifiant numérique ${nom}`,
  schema: { type: 'integer', example: 1 },
});

const securise = [{ bearerAuth: [] }];

const reponse400 = {
  description: 'Données invalides (la liste des erreurs est retournée)',
  content: json('#/components/schemas/ErreursValidation'),
};

const reponse400Metier = (description) => ({
  description,
  content: {
    'application/json': {
      schema: {
        oneOf: [
          { $ref: '#/components/schemas/ErreursValidation' },
          { $ref: '#/components/schemas/Erreur' },
        ],
      },
    },
  },
});

const erreur = (description) => ({
  description,
  content: json('#/components/schemas/Erreur'),
});

const reponse401 = erreur('Token absent, invalide ou expiré');

const proprietesTrajetInput = {
  depart: { type: 'string', example: 'FST' },
  arrivee: {
    type: 'string',
    example: 'Ariana',
    description: 'Doit être différente de depart',
  },
  dateDepart: {
    type: 'string',
    format: 'date-time',
    example: '2026-12-15T08:00:00',
  },
  places: { type: 'integer', minimum: 1, maximum: 8, example: 3 },
  prix: { type: 'number', minimum: 0, example: 3, description: 'Prix par place en dinars' },
};

const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'API Covoiturage Universitaire',
    version: '1.0.0',
    description:
      "API REST de covoiturage entre étudiants : trajets proposés par des conducteurs et réservations faites par des passagers.\n\n" +
      '**Authentification** : appelez `POST /api/auth/login` (ex. `sarra@univ.tn` / `sarra123`, ou `admin@univ.tn` / `admin123`), ' +
      'copiez le `token` puis cliquez sur **Authorize**.',
  },
  servers: [{ url: 'http://localhost:5000', description: 'Serveur local / Docker' }],
  tags: [
    { name: 'Authentification', description: 'Connexion, inscription et profil' },
    { name: 'Trajets', description: 'Gestion des trajets proposés' },
    { name: 'Réservations', description: 'Gestion des réservations de places' },
    { name: 'Santé', description: "État de l'API" },
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['Santé'],
        summary: "Vérifier l'état de l'API",
        description: "Retourne `{ status: 'ok' }` si l'API répond.",
        responses: {
          200: {
            description: 'API opérationnelle',
            content: {
              'application/json': {
                schema: { type: 'object', properties: { status: { type: 'string', example: 'ok' } } },
              },
            },
          },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Authentification'],
        summary: 'Se connecter',
        description: 'Vérifie les identifiants et retourne un token JWT valable 2 heures.',
        requestBody: corps('#/components/schemas/LoginInput'),
        responses: {
          200: { description: 'Connexion réussie', content: json('#/components/schemas/AuthReponse') },
          400: reponse400,
          401: erreur('Email ou mot de passe incorrect'),
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Authentification'],
        summary: 'Créer un compte étudiant',
        description:
          "Crée un compte avec le rôle `etudiant` et retourne directement un token. Le téléphone doit contenir exactement 8 chiffres.",
        requestBody: corps('#/components/schemas/RegisterInput'),
        responses: {
          201: { description: 'Compte créé', content: json('#/components/schemas/AuthReponse') },
          400: reponse400,
          409: erreur('Un compte existe déjà avec cet email'),
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Authentification'],
        summary: "Profil de l'utilisateur connecté",
        description: "Retourne l'utilisateur correspondant au token.",
        security: securise,
        responses: {
          200: { description: 'Utilisateur connecté', content: json('#/components/schemas/Utilisateur') },
          401: reponse401,
        },
      },
    },
    '/api/trajets': {
      get: {
        tags: ['Trajets'],
        summary: 'Lister les trajets',
        description:
          'Retourne la liste de tous les trajets (public), avec le nombre de places restantes. Filtrage optionnel par ville. ' +
          'Avec un token valide, chaque trajet contient aussi le téléphone du conducteur.',
        security: [{}, { bearerAuth: [] }],
        parameters: [
          {
            name: 'depart',
            in: 'query',
            required: false,
            description: 'Filtre (contient, insensible à la casse) sur la ville de départ',
            schema: { type: 'string', example: 'FST' },
          },
          {
            name: 'arrivee',
            in: 'query',
            required: false,
            description: "Filtre (contient, insensible à la casse) sur la ville d'arrivée",
            schema: { type: 'string', example: 'Ariana' },
          },
        ],
        responses: {
          200: {
            description: 'Liste des trajets',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Trajet' } },
              },
            },
          },
        },
      },
      post: {
        tags: ['Trajets'],
        summary: 'Proposer un trajet',
        description:
          "Crée un nouveau trajet. L'utilisateur connecté devient le conducteur. Tous les champs sont obligatoires.",
        security: securise,
        requestBody: corps('#/components/schemas/TrajetInput'),
        responses: {
          201: { description: 'Trajet créé', content: json('#/components/schemas/Trajet') },
          400: reponse400,
          401: reponse401,
        },
      },
    },
    '/api/trajets/{id}': {
      get: {
        tags: ['Trajets'],
        summary: 'Obtenir un trajet',
        description:
          'Retourne un trajet à partir de son identifiant (public). Avec un token valide, le téléphone du conducteur est inclus.',
        security: [{}, { bearerAuth: [] }],
        parameters: [idParam('du trajet')],
        responses: {
          200: { description: 'Le trajet demandé', content: json('#/components/schemas/Trajet') },
          404: erreur('Trajet introuvable'),
        },
      },
      put: {
        tags: ['Trajets'],
        summary: 'Modifier un trajet',
        description:
          'Remplace les informations du trajet. Réservé au conducteur du trajet ou à un administrateur. ' +
          'Le nombre de places ne peut pas descendre sous le nombre de places déjà réservées.',
        security: securise,
        parameters: [idParam('du trajet')],
        requestBody: corps('#/components/schemas/TrajetInput'),
        responses: {
          200: { description: 'Trajet modifié', content: json('#/components/schemas/Trajet') },
          400: reponse400Metier('Données invalides ou places insuffisantes par rapport aux réservations'),
          401: reponse401,
          403: erreur("L'utilisateur n'est ni le conducteur ni un administrateur"),
          404: erreur('Trajet introuvable'),
        },
      },
      delete: {
        tags: ['Trajets'],
        summary: 'Supprimer un trajet',
        description:
          'Supprime définitivement un trajet et toutes ses réservations. Réservé au conducteur ou à un administrateur.',
        security: securise,
        parameters: [idParam('du trajet')],
        responses: {
          204: { description: 'Trajet supprimé (aucun contenu retourné)' },
          401: reponse401,
          403: erreur("L'utilisateur n'est ni le conducteur ni un administrateur"),
          404: erreur('Trajet introuvable'),
        },
      },
    },
    '/api/reservations': {
      get: {
        tags: ['Réservations'],
        summary: 'Lister les réservations',
        description:
          'Un administrateur voit toutes les réservations ; un étudiant voit ses réservations et celles faites sur ses trajets.',
        security: securise,
        parameters: [
          {
            name: 'trajetId',
            in: 'query',
            required: false,
            description: 'Ne retourner que les réservations de ce trajet',
            schema: { type: 'integer', example: 1 },
          },
        ],
        responses: {
          200: {
            description: 'Liste des réservations',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Reservation' } },
              },
            },
          },
          401: reponse401,
        },
      },
      post: {
        tags: ['Réservations'],
        summary: 'Réserver des places',
        description:
          "Réserve des places sur un trajet pour l'utilisateur connecté. Le trajet doit exister, avoir assez de places et ne pas appartenir à l'utilisateur. La date de réservation est ajoutée automatiquement.",
        security: securise,
        requestBody: corps('#/components/schemas/ReservationInput'),
        responses: {
          201: { description: 'Réservation créée', content: json('#/components/schemas/Reservation') },
          400: reponse400Metier('Données invalides, places insuffisantes ou trajet de l’utilisateur'),
          401: reponse401,
          404: erreur('Le trajet indiqué est introuvable'),
        },
      },
    },
    '/api/reservations/{id}': {
      get: {
        tags: ['Réservations'],
        summary: 'Obtenir une réservation',
        description:
          'Retourne une réservation. Accessible au passager, au conducteur du trajet et aux administrateurs.',
        security: securise,
        parameters: [idParam('de la réservation')],
        responses: {
          200: { description: 'La réservation demandée', content: json('#/components/schemas/Reservation') },
          401: reponse401,
          403: erreur('Accès refusé'),
          404: erreur('Réservation introuvable'),
        },
      },
      put: {
        tags: ['Réservations'],
        summary: 'Modifier une réservation',
        description:
          'Modifie le trajet et/ou le nombre de places. Réservé au passager ou à un administrateur.',
        security: securise,
        parameters: [idParam('de la réservation')],
        requestBody: corps('#/components/schemas/ReservationInput'),
        responses: {
          200: { description: 'Réservation modifiée', content: json('#/components/schemas/Reservation') },
          400: reponse400Metier('Données invalides ou places insuffisantes'),
          401: reponse401,
          403: erreur("L'utilisateur n'est ni le passager ni un administrateur"),
          404: erreur('Réservation ou trajet introuvable'),
        },
      },
      delete: {
        tags: ['Réservations'],
        summary: 'Annuler une réservation',
        description: 'Annule et supprime une réservation. Réservé au passager ou à un administrateur.',
        security: securise,
        parameters: [idParam('de la réservation')],
        responses: {
          204: { description: 'Réservation supprimée (aucun contenu retourné)' },
          401: reponse401,
          403: erreur("L'utilisateur n'est ni le passager ni un administrateur"),
          404: erreur('Réservation introuvable'),
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      Utilisateur: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 2 },
          nom: { type: 'string', example: 'Sarra' },
          email: { type: 'string', format: 'email', example: 'sarra@univ.tn' },
          telephone: { type: 'string', pattern: '^[0-9]{8}$', example: '22123456', description: 'Exactement 8 chiffres' },
          role: { type: 'string', enum: ['etudiant', 'admin'], example: 'etudiant' },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'motDePasse'],
        properties: {
          email: { type: 'string', format: 'email', example: 'sarra@univ.tn' },
          motDePasse: { type: 'string', example: 'sarra123' },
        },
      },
      RegisterInput: {
        type: 'object',
        required: ['nom', 'email', 'telephone', 'motDePasse'],
        properties: {
          nom: { type: 'string', minLength: 2, example: 'Ines' },
          email: { type: 'string', format: 'email', example: 'ines@univ.tn' },
          telephone: { type: 'string', pattern: '^[0-9]{8}$', example: '50123456', description: 'Exactement 8 chiffres' },
          motDePasse: { type: 'string', minLength: 6, example: 'ines123' },
        },
      },
      AuthReponse: {
        type: 'object',
        properties: {
          token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
          user: { $ref: '#/components/schemas/Utilisateur' },
        },
      },
      Trajet: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          ...proprietesTrajetInput,
          conducteur: { type: 'string', example: 'Sarra' },
          conducteurId: { type: 'integer', example: 2 },
          placesRestantes: { type: 'integer', example: 2, description: 'Calculé à partir des réservations' },
          conducteurTelephone: {
            type: 'string',
            nullable: true,
            example: '22123456',
            description: 'Téléphone du conducteur. Présent uniquement si la requête porte un token valide.',
          },
        },
      },
      TrajetInput: {
        type: 'object',
        required: ['depart', 'arrivee', 'dateDepart', 'places', 'prix'],
        properties: proprietesTrajetInput,
      },
      Reservation: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          trajetId: { type: 'integer', example: 1 },
          passager: { type: 'string', example: 'Mehdi' },
          passagerId: { type: 'integer', example: 5 },
          nombrePlaces: { type: 'integer', minimum: 1, example: 1 },
          passagerTelephone: {
            type: 'string',
            nullable: true,
            example: '29876543',
            description: 'Téléphone du passager (visible par le conducteur)',
          },
          conducteurTelephone: {
            type: 'string',
            nullable: true,
            example: '22123456',
            description: 'Téléphone du conducteur (visible par le passager)',
          },
          dateReservation: {
            type: 'string',
            format: 'date-time',
            example: '2026-12-01T10:00:00.000Z',
          },
        },
      },
      ReservationInput: {
        type: 'object',
        required: ['trajetId', 'nombrePlaces'],
        properties: {
          trajetId: { type: 'integer', example: 1 },
          nombrePlaces: { type: 'integer', minimum: 1, example: 1 },
        },
      },
      Erreur: {
        type: 'object',
        properties: {
          message: { type: 'string', example: 'Trajet introuvable' },
        },
      },
      ErreursValidation: {
        type: 'object',
        properties: {
          erreurs: {
            type: 'array',
            items: { type: 'string' },
            example: ['depart est requis', 'prix doit être un nombre positif'],
          },
        },
      },
    },
  },
};

export default openapi;
