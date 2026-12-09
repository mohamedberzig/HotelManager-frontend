import { TypeChambre } from './type-chambre';

// Valeurs de l'enum Java StatutChambre
export type StatutChambre = 'DISPONIBLE' | 'OCCUPEE' | 'MAINTENANCE';
export const STATUTS_CHAMBRE: StatutChambre[] = ['DISPONIBLE', 'OCCUPEE', 'MAINTENANCE'];

// Correspond à l'entité Java Chambre (ManyToOne vers TypeChambre)
export interface Chambre {
  id?: number;
  numero: string;
  etage?: number;
  statut: StatutChambre;
  typeChambre: TypeChambre;
}
