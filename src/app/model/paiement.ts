import { Reservation } from './reservation';

// modePaiement est un texte libre côté Java : on propose une liste fixe dans le formulaire
// (mêmes libellés que les données déjà saisies au DS1, ex. "Carte")
export const MODES_PAIEMENT: string[] = ['Espèces', 'Carte', 'Virement', 'Chèque'];

// Correspond à l'entité Java Paiement (OneToOne vers Reservation)
export interface Paiement {
  id?: number;
  montant: number;
  datePaiement: string;
  modePaiement: string;
  reservation: Reservation;
}
