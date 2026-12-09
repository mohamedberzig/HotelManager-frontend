import { Routes } from '@angular/router';

import { Dashboard } from './components/dashboard/dashboard';
import { NotFound } from './components/not-found/not-found';

import { ClientList } from './components/client-list/client-list';
import { ClientForm } from './components/client-form/client-form';
import { ClientDetails } from './components/client-details/client-details';

import { ChambreList } from './components/chambre-list/chambre-list';
import { ChambreForm } from './components/chambre-form/chambre-form';
import { ChambreDetails } from './components/chambre-details/chambre-details';

import { TypeChambreList } from './components/type-chambre-list/type-chambre-list';
import { TypeChambreForm } from './components/type-chambre-form/type-chambre-form';
import { TypeChambreDetails } from './components/type-chambre-details/type-chambre-details';

import { EmployeList } from './components/employe-list/employe-list';
import { EmployeForm } from './components/employe-form/employe-form';
import { EmployeDetails } from './components/employe-details/employe-details';

import { ServiceHotelList } from './components/service-hotel-list/service-hotel-list';
import { ServiceHotelForm } from './components/service-hotel-form/service-hotel-form';
import { ServiceHotelDetails } from './components/service-hotel-details/service-hotel-details';

import { ReservationList } from './components/reservation-list/reservation-list';
import { ReservationForm } from './components/reservation-form/reservation-form';
import { ReservationDetails } from './components/reservation-details/reservation-details';

import { PaiementList } from './components/paiement-list/paiement-list';
import { PaiementForm } from './components/paiement-form/paiement-form';
import { PaiementDetails } from './components/paiement-details/paiement-details';

// Pour chaque entité : liste, ajout (new), détails (:id) et modification (:id/edit).
// "new" est déclaré avant ":id" pour ne pas être pris pour un identifiant.
export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: Dashboard, title: 'Tableau de bord' },

  { path: 'clients', component: ClientList, title: 'Clients' },
  { path: 'clients/new', component: ClientForm, title: 'Nouveau client' },
  { path: 'clients/:id', component: ClientDetails, title: 'Détails client' },
  { path: 'clients/:id/edit', component: ClientForm, title: 'Modifier client' },

  { path: 'chambres', component: ChambreList, title: 'Chambres' },
  { path: 'chambres/new', component: ChambreForm, title: 'Nouvelle chambre' },
  { path: 'chambres/:id', component: ChambreDetails, title: 'Détails chambre' },
  { path: 'chambres/:id/edit', component: ChambreForm, title: 'Modifier chambre' },

  { path: 'types-chambres', component: TypeChambreList, title: 'Types de chambres' },
  { path: 'types-chambres/new', component: TypeChambreForm, title: 'Nouveau type' },
  { path: 'types-chambres/:id', component: TypeChambreDetails, title: 'Détails type' },
  { path: 'types-chambres/:id/edit', component: TypeChambreForm, title: 'Modifier type' },

  { path: 'employes', component: EmployeList, title: 'Employés' },
  { path: 'employes/new', component: EmployeForm, title: 'Nouvel employé' },
  { path: 'employes/:id', component: EmployeDetails, title: 'Détails employé' },
  { path: 'employes/:id/edit', component: EmployeForm, title: 'Modifier employé' },

  { path: 'services', component: ServiceHotelList, title: 'Services' },
  { path: 'services/new', component: ServiceHotelForm, title: 'Nouveau service' },
  { path: 'services/:id', component: ServiceHotelDetails, title: 'Détails service' },
  { path: 'services/:id/edit', component: ServiceHotelForm, title: 'Modifier service' },

  { path: 'reservations', component: ReservationList, title: 'Réservations' },
  { path: 'reservations/new', component: ReservationForm, title: 'Nouvelle réservation' },
  { path: 'reservations/:id', component: ReservationDetails, title: 'Détails réservation' },
  { path: 'reservations/:id/edit', component: ReservationForm, title: 'Modifier réservation' },

  { path: 'paiements', component: PaiementList, title: 'Paiements' },
  { path: 'paiements/new', component: PaiementForm, title: 'Nouveau paiement' },
  { path: 'paiements/:id', component: PaiementDetails, title: 'Détails paiement' },
  { path: 'paiements/:id/edit', component: PaiementForm, title: 'Modifier paiement' },

  { path: '**', component: NotFound, title: 'Page introuvable' }
];
