# 🚗 COV'UNI — Covoiturage universitaire

Application web de **covoiturage entre étudiants** : un étudiant propose un trajet (départ, arrivée, date, places, prix), les autres réservent des places.

- **Frontend** : Angular 22 (composants standalone, Signals, formulaires réactifs, routage, guards, interceptors)
- **Backend** : API REST Node.js / Express 5, documentée avec **OpenAPI 3 / Swagger UI**
- **Déploiement** : Docker (build multi-étapes Node → Nginx) + `docker compose`

---

## 🚀 Lancement rapide (Docker)

### Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (ou Docker Engine + Docker Compose v2) **démarré**
- Ports **4200** et **5000** libres

### Commande

```bash
cp .env.example .env        # optionnel : personnaliser JWT_SECRET, ports…
docker compose up --build
```

### URL d'accès

| Service                 | URL                                                            |
| ----------------------- | -------------------------------------------------------------- |
| Application Angular     | http://localhost:4200                                          |
| Swagger UI              | http://localhost:5000/swagger (alias : http://localhost:5000/api-docs) |
| Spécification OpenAPI   | http://localhost:5000/swagger.json                             |
| API REST                | http://localhost:5000/api                                      |

Arrêt : `docker compose down`

### Comptes de démonstration

| Rôle        | Email             | Mot de passe | Téléphone  |
| ----------- | ----------------- | ------------ | ---------- |
| Admin       | `admin@univ.tn`   | `admin123`   | 71 000 000 |
| Conductrice | `sarra@univ.tn`   | `sarra123`   | 22 123 456 |
| Passager    | `mehdi@univ.tn`   | `mehdi123`   | 29 876 543 |
| Conducteur  | `ahmed@univ.tn`   | `ahmed123`   | 98 765 432 |
| Conductrice | `yasmine@univ.tn` | `yasmine123` | 55 443 322 |

Le numéro de téléphone (8 chiffres) est demandé à l'inscription. Dans une réservation, le passager voit le numéro du conducteur et le conducteur voit celui du passager.

> Les données sont stockées **en mémoire** dans l'API : elles sont réinitialisées à chaque redémarrage du conteneur.

---

## 💻 Lancement sans Docker (développement)

Prérequis : Node.js 22+ et npm 10+.

```bash
# Terminal 1 — API (http://localhost:5000)
cd backend
cp .env.example .env
npm install
npm run dev

# Terminal 2 — Angular (http://localhost:4200, /api relayé vers :5000 par proxy.conf.json)
cd frontend
npm install
npm start
```

Tests unitaires du frontend :

```bash
cd frontend
npm run test:ci      # exécution unique (Vitest)
npm test             # mode watch
```

---

## 📸 Swagger UI

![Swagger UI](docs/captures/swagger-ui.png)

## 📸 Application

![Liste des trajets](docs/captures/liste-trajets.png)

---

## 📚 API REST

Deux entités avec **CRUD complet** + authentification. Chaque endpoint est documenté dans Swagger (description, paramètres, corps de requête, codes de réponse).

| Méthode | Endpoint                  | Auth            | Description                                   |
| ------- | ------------------------- | --------------- | --------------------------------------------- |
| POST    | `/api/auth/register`      | —               | Créer un compte étudiant                      |
| POST    | `/api/auth/login`         | —               | Se connecter (retourne un JWT)                |
| GET     | `/api/auth/me`            | JWT             | Profil de l'utilisateur connecté              |
| GET     | `/api/trajets`            | —               | Lister les trajets (`?depart=&arrivee=`)      |
| GET     | `/api/trajets/{id}`       | —               | Obtenir un trajet                             |
| POST    | `/api/trajets`            | JWT             | Proposer un trajet                            |
| PUT     | `/api/trajets/{id}`       | JWT (conducteur / admin) | Modifier un trajet                   |
| DELETE  | `/api/trajets/{id}`       | JWT (conducteur / admin) | Supprimer un trajet (+ ses réservations) |
| GET     | `/api/reservations`       | JWT             | Lister les réservations (`?trajetId=`)        |
| GET     | `/api/reservations/{id}`  | JWT             | Obtenir une réservation                       |
| POST    | `/api/reservations`       | JWT             | Réserver des places                           |
| PUT     | `/api/reservations/{id}`  | JWT (passager / admin) | Modifier une réservation               |
| DELETE  | `/api/reservations/{id}`  | JWT (passager / admin) | Annuler une réservation                |
| GET     | `/api/health`             | —               | État de l'API                                 |

Règles métier : impossible de réserver plus que les places restantes, ni son propre trajet ; un conducteur ne peut pas réduire les places sous le nombre déjà réservé ; la date de départ doit être dans le futur ; départ ≠ arrivée.

---

## 🅰️ Principes Angular mis en œuvre

| Exigence | Où dans le code |
| -------- | --------------- |
| **Composants réutilisables + @Input / @Output** | [`TrajetCard`](frontend/src/app/components/trajet-card/trajet-card.ts) (`@Input`/`@Output` + `EventEmitter`), [`ReservationItem`](frontend/src/app/components/reservation-item/reservation-item.ts) (`input()` / `output()`), [`TrajetFiltres`](frontend/src/app/components/trajet-filtres/trajet-filtres.ts) (`model()`, liaison bidirectionnelle), [`FieldError`](frontend/src/app/components/field-error/field-error.ts), [`Navbar`](frontend/src/app/components/navbar/navbar.ts), [`Toasts`](frontend/src/app/components/toasts/toasts.ts) |
| **Directives structurelles** | `@if`, `@else if`, `@for … track`, `@empty` dans tous les templates |
| **Directive d'attribut personnalisée** | [`StatutPlaces`](frontend/src/app/directives/statut-places.ts) (`[appStatutPlaces]` : badge vert / orange / rouge) |
| **Pipes personnalisés** | [`prix`](frontend/src/app/pipes/prix-pipe.ts), [`dateRelative`](frontend/src/app/pipes/date-relative-pipe.ts), [`places`](frontend/src/app/pipes/places-pipe.ts) (+ pipe natif `date` en locale `fr-FR`) |
| **Services + injection de dépendances** | [`TrajetService`](frontend/src/app/services/trajet.service.ts), [`ReservationService`](frontend/src/app/services/reservation.service.ts), [`AuthService`](frontend/src/app/services/auth.service.ts), [`NotificationService`](frontend/src/app/services/notification.service.ts) — tous injectés avec `inject()` |
| **Routage + paramètres de route** | [`app.routes.ts`](frontend/src/app/app.routes.ts) (lazy loading, `title`, `**`) ; `:id` lu via `ActivatedRoute.paramMap` dans [`TrajetDetail`](frontend/src/app/pages/trajet-detail/trajet-detail.ts) et via `withComponentInputBinding()` dans [`TrajetForm`](frontend/src/app/pages/trajet-form/trajet-form.ts) ; query param `returnUrl` |
| **Formulaires réactifs + validateurs personnalisés** | [`covoit-validators.ts`](frontend/src/app/validators/covoit-validators.ts) : `dateFutureValidator`, `villesDifferentesValidator` (groupe), `placesDisponiblesValidator` (limite dynamique), `motsDePasseIdentiquesValidator`, `emailUniversitaireValidator` |
| **HttpClient — CRUD complet** | Trajets et réservations : GET / POST / PUT / DELETE |
| **Gestion d'état avec Signals** | `signal`, `computed`, `asReadonly()` dans les services ; `computed` pour filtrer / trier / calculer les statistiques dans les pages ; `effect` dans `ReservationItem` |
| **Tests unitaires** | 11 fichiers, 37 tests (Vitest) : services (`TrajetService`, `AuthService`), composants (`TrajetCard`, `ReservationItem`, `App`), pipes, validateurs, guard, interceptor |
| **Bonus — Guards** | [`authGuard`](frontend/src/app/guards/auth.guard.ts) (authentification), [`roleGuard`](frontend/src/app/guards/role.guard.ts) (rôle `admin`), [`guestGuard`](frontend/src/app/guards/guest.guard.ts) |
| **Bonus — Interceptors** | [`authInterceptor`](frontend/src/app/interceptors/auth.interceptor.ts) (ajout du token Bearer), [`errorInterceptor`](frontend/src/app/interceptors/error.interceptor.ts) (gestion centralisée des erreurs, déconnexion sur 401) |

---

## 🗂️ Structure du dépôt

```
.
├── README.md
├── docker-compose.yml
├── .env.example
├── .dockerignore
├── frontend/                 Angular + Dockerfile (Node → Nginx) + nginx.conf
│   └── src/app/
│       ├── components/       composants réutilisables
│       ├── pages/            composants routés (liste, détail, formulaire, réservations, admin, login…)
│       ├── services/         accès API + état (Signals)
│       ├── guards/  interceptors/  pipes/  directives/  validators/  models/
├── backend/                  API Express + Dockerfile
│   └── src/
│       ├── routes/  controllers/  data/  middleware/
│       └── swagger/openapi.js
├── docs/                     architecture, captures d'écran
├── rapport/
└── presentation/
```

Voir aussi [docs/architecture.md](docs/architecture.md).

---

## 🌿 Organisation Git

- Une branche par fonctionnalité (`feature/backend-api`, `feature/auth`, `feature/liste-trajets`, `feature/reservations`, `feature/docker`…)
- Commits réguliers avec des messages clairs
- Intégration dans `main` via Pull Requests
- Aucun secret commité : `.env` est ignoré, seul `.env.example` est versionné
