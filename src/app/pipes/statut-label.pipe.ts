import { Pipe, PipeTransform } from '@angular/core';

// Pipe personnalisé : transforme la valeur d'un enum Java en libellé lisible.
// Exemple : {{ 'EN_ATTENTE' | statutLabel }} affiche "En attente"
@Pipe({
  name: 'statutLabel'
})
export class StatutLabelPipe implements PipeTransform {
  private libelles: { [cle: string]: string } = {
    DISPONIBLE: 'Disponible',
    OCCUPEE: 'Occupée',
    MAINTENANCE: 'Maintenance',
    EN_ATTENTE: 'En attente',
    CONFIRMEE: 'Confirmée',
    ANNULEE: 'Annulée',
    TERMINEE: 'Terminée'
  };

  transform(valeur?: string | null): string {
    if (!valeur) {
      return '';
    }
    return this.libelles[valeur] ?? valeur;
  }
}
