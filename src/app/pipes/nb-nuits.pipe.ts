import { Pipe, PipeTransform } from '@angular/core';

// Calcule le nombre de nuits entre deux dates "AAAA-MM-JJ".
// Exportée pour être aussi utilisée dans le code TypeScript (estimation du prix).
export function calculerNbNuits(dateDebut?: string | null, dateFin?: string | null): number {
  if (!dateDebut || !dateFin) {
    return 0;
  }
  const unJour = 1000 * 60 * 60 * 24;
  const difference = (new Date(dateFin).getTime() - new Date(dateDebut).getTime()) / unJour;
  return difference > 0 ? Math.round(difference) : 0;
}

// Pipe personnalisé : {{ reservation.dateDebut | nbNuits: reservation.dateFin }}
@Pipe({
  name: 'nbNuits'
})
export class NbNuitsPipe implements PipeTransform {
  transform(dateDebut?: string | null, dateFin?: string | null): number {
    return calculerNbNuits(dateDebut, dateFin);
  }
}
