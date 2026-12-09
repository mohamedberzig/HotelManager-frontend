# HotelManager – Frontend Angular (DS2)

Frontend Angular de l'application **HotelManager**, qui consomme l'API REST Spring Boot réalisée au DS1.

## 1. Contexte métier

HotelManager est une application de gestion hôtelière. Elle permet au personnel de l'hôtel de gérer :

| Entité | Rôle |
|---|---|
| **TypeChambre** | Catégories de chambres (Simple, Double, Suite…) et leur prix par nuit |
| **Chambre** | Chambres de l'hôtel : numéro, étage, statut (Disponible, Occupée, Maintenance), type |
| **Client** | Clients de l'hôtel |
| **Employe** | Employés qui enregistrent les réservations |
| **ServiceHotel** | Services supplémentaires facturés (petit-déjeuner, spa, parking…) |
| **Reservation** | Séjour d'un client dans une chambre, entre deux dates, avec un statut et des services |
| **Paiement** | Paiement d'une réservation (un seul paiement par réservation) |

Relations (identiques au backend) :
- Chambre → TypeChambre (ManyToOne)
- Reservation → Client, Employe, Chambre (ManyToOne) et → ServiceHotel (ManyToMany)
- Paiement → Reservation (OneToOne)

## 2. Lancer le projet

Prérequis : Node.js (version 20.19 ou plus récente, ou 22.12 ou plus récente), le backend HotelManager démarré et MySQL actif.

```bash
# 1. Backend (DS1) : lancer HotelManagerApplication dans Spring Tool Suite → http://localhost:8081
# 2. Frontend :
cd HotelManager-frontend
npm install
npm start            # = ng serve
```

Ouvrir ensuite **http://localhost:4200**.

## 3. Configuration de la connexion au backend

- Comme dans le chapitre 5, chaque service contient l'URL de son API, par exemple dans **`src/app/service/client.service.ts`** :
  ```ts
  private apiUrl = 'http://localhost:8081/api/clients';
  constructor(private http: HttpClient) {}
  ```
  Le port 8081 correspond à `server.port=8081` dans `application.properties` du backend (MySQL : port 3307).
- `HttpClient` est activé dans `src/app/app.config.ts` avec `provideHttpClient()`.
- Côté backend, la classe **`config/CorsConfig.java`** autorise les requêtes venant de `http://localhost:4200`.
  Sans elle, le navigateur bloque les appels (erreur CORS).
- La classe **`exception/GlobalExceptionHandler.java`** renvoie les erreurs au format
  `{ "status": 409, "message": "Email déjà utilisé" }`, affiché tel quel dans l'interface.

## 4. Routes Angular

| Route | Composant | Rôle |
|---|---|---|
| `/` | — | Redirection vers `/dashboard` |
| `/dashboard` | `Dashboard` | Tableau de bord (chiffres calculés à partir des données du backend) |
| `/clients` | `ClientList` | Liste |
| `/clients/new` | `ClientForm` | Ajout |
| `/clients/:id` | `ClientDetails` | Détails (+ réservations du client) |
| `/clients/:id/edit` | `ClientForm` | Modification |
| `/chambres` … | `ChambreList`, `ChambreForm`, `ChambreDetails` | Même principe (+ recherche des disponibilités) |
| `/types-chambres` … | `TypeChambreList`, `TypeChambreForm`, `TypeChambreDetails` | Même principe |
| `/employes` … | `EmployeList`, `EmployeForm`, `EmployeDetails` | Même principe |
| `/services` … | `ServiceHotelList`, `ServiceHotelForm`, `ServiceHotelDetails` | Même principe |
| `/reservations` … | `ReservationList`, `ReservationForm`, `ReservationDetails` | Même principe (+ filtre par statut) |
| `/paiements` … | `PaiementList`, `PaiementForm`, `PaiementDetails` | Même principe |
| `**` | `NotFound` | Page introuvable |

Chaque entité a 4 routes : `/entite`, `/entite/new`, `/entite/:id`, `/entite/:id/edit`.

## 5. Correspondance avec l'API REST (DS1)

| Service Angular | Endpoints utilisés |
|---|---|
| `ClientService` | `GET/POST /api/clients`, `GET/PUT/DELETE /api/clients/{id}` |
| `ChambreService` | `/api/chambres` (CRUD) + `GET /api/chambres/disponibles?dateDebut=&dateFin=` |
| `TypeChambreService` | `/api/types-chambres` (CRUD) |
| `EmployeService` | `/api/employes` (CRUD) |
| `ServiceHotelService` | `/api/services` (CRUD) |
| `ReservationService` | `/api/reservations` (CRUD) + `/client/{clientId}` + `/statut/{statut}` |
| `PaiementService` | `/api/paiements` (CRUD) |

## 6. Structure du projet

```
src/app/
├─ components/
│  ├─ client-list/  client-item/  client-form/  client-details/
│  ├─ chambre-list/ chambre-form/ chambre-details/
│  ├─ type-chambre-list/ type-chambre-form/ type-chambre-details/
│  ├─ employe-list/ employe-form/ employe-details/
│  ├─ service-hotel-list/ service-hotel-form/ service-hotel-details/
│  ├─ reservation-list/ reservation-form/ reservation-details/
│  ├─ paiement-list/ paiement-form/ paiement-details/
│  ├─ alert-message/     (composant enfant : messages succès / erreur)
│  ├─ search-bar/        (composant enfant : recherche)
│  ├─ status-badge/      (composant enfant : badge de statut coloré)
│  ├─ dashboard/
│  └─ not-found/
├─ model/      interfaces TypeScript (une par entité Java)
├─ service/    un service HttpClient par entité + message-erreur.ts
├─ pipes/      pipes personnalisés nbNuits et statutLabel
├─ app.routes.ts
├─ app.config.ts
└─ app.ts / app.html  (menu latéral + router-outlet)
```

## 7. Notions du cours utilisées

| Notion | Où |
|---|---|
| Interpolation `{{ }}` | Toutes les pages (`{{ client.nom }}`, `{{ chambres.length }}`…) |
| Property binding `[ ]` | `[routerLink]`, `[disabled]`, `[min]`, `[ngValue]`, `[statut]`, `[message]` |
| Event binding `( )` | `(click)="supprimer(c)"`, `(ngSubmit)="enregistrer()"`, `(search)`, `(closed)` |
| Two-way binding `[( )]` | `[(ngModel)]` dans `search-bar`, le filtre par statut et la recherche des disponibilités |
| `*ngIf` / `*ngFor` | Messages, chargement, page introuvable / lignes des tableaux, options des `<select>` |
| `ngClass` | `alert-message` (succès / erreur), lignes de tableau (réservation annulée, chambre en maintenance) |
| `ngStyle` | `status-badge` : couleur du badge selon le statut |
| `@Input` / `@Output` / `EventEmitter` | `client-item` : une ligne du tableau des clients, `[client]` → `(supprimer)`, comme l'exemple `[task]` / `(taskRemoved)` du chapitre 4 ; `alert-message` (`message`, `type` → `closed`), `search-bar` (`placeholder` → `search`), `status-badge` (`statut`) |
| Pipes standards | `date`, `currency:'TND'`, `uppercase`, `lowercase` |
| Pipes personnalisés | `nbNuits` (nombre de nuits entre deux dates), `statutLabel` (`EN_ATTENTE` → « En attente ») |
| `ngOnInit` | Chargement des données dans toutes les pages |
| `ngOnChanges` | `status-badge` recalcule la couleur quand le parent change `@Input() statut` |
| `ngOnDestroy` | `reservation-form` se désabonne de `valueChanges` (« toujours désabonner les observables », chapitre 4) |
| Reactive Forms | `FormBuilder`, `FormGroup`, `Validators` (required, minLength, maxLength, email, pattern, min, max), `hasError` ; listes déroulantes avec `[ngValue]="objet"` comme au chapitre 5 |
| Router | `RouterLink`, `RouterLinkActive`, `RouterOutlet`, `Router.navigate`, `ActivatedRoute` |
| HttpClient | 7 services CRUD écrits comme `UserService` du chapitre 5 (`getClients`, `addClient`, `updateClient`, `deleteClient`…) |

## 8. Gestion des erreurs HTTP

Chaque `subscribe` a une partie `error:` qui appelle la fonction `messageErreur(err)` (`service/message-erreur.ts`) :

| Code | Message affiché |
|---|---|
| 0 | « Serveur indisponible : vérifiez que le backend Spring Boot est démarré » |
| 400 | Message du backend (ex. « La date de fin doit être après la date de début ») ; le formulaire signale aussi les dates incorrectes sous le champ |
| 404 | Page « … introuvable » avec un lien de retour |
| 409 | Message du backend (ex. « Email déjà utilisé », élément lié à une réservation) |

Après une erreur, la liste n'est pas modifiée : une ligne n'est retirée qu'après la confirmation de la suppression par le backend.
En cas d'échec d'un ajout ou d'une modification, l'utilisateur reste sur le formulaire avec ses données et le message d'erreur.
Après un enregistrement réussi, l'application revient à la liste (`this.router.navigate(['/clients'])`), comme `saveUser()` dans le chapitre 5.

## 9. Groupe

- Mohamed Berrezigue
- Abdeljalil Khazri
- Brahim Mhadhbi
- Aziz Attia
