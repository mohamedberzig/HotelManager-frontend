import { Chambre } from './chambre';
import { Client } from './client';
import { Employe } from './employe';
import { ServiceHotel } from './service-hotel';

// Valeurs de l'enum Java StatutReservation
export type StatutReservation = 'EN_ATTENTE' | 'CONFIRMEE' | 'ANNULEE' | 'TERMINEE';
export const STATUTS_RESERVATION: StatutReservation[] = ['EN_ATTENTE', 'CONFIRMEE', 'ANNULEE', 'TERMINEE'];

// Correspond à l'entité Java Reservation.
// Les dates LocalDate arrivent du backend au format texte "AAAA-MM-JJ".
export interface Reservation {
  id?: number;
  dateDebut: string;
  dateFin: string;
  statut: StatutReservation;
  client: Client;
  employe: Employe;
  chambre: Chambre;
  services: ServiceHotel[];
}
