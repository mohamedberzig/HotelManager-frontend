import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatutLabelPipe } from '../../pipes/statut-label.pipe';

// Badge coloré pour les statuts des chambres et des réservations.
@Component({
  selector: 'app-status-badge',
  imports: [CommonModule, StatutLabelPipe],
  templateUrl: './status-badge.html'
})
export class StatusBadge implements OnChanges {
  @Input() statut = '';

  couleur = '#6b7280';

  private couleurs: { [statut: string]: string } = {
    DISPONIBLE: '#16a34a',
    OCCUPEE: '#dc2626',
    MAINTENANCE: '#d97706',
    EN_ATTENTE: '#d97706',
    CONFIRMEE: '#2563eb',
    ANNULEE: '#6b7280',
    TERMINEE: '#16a34a'
  };

  // ngOnChanges : la couleur est recalculée chaque fois que le parent change le statut
  ngOnChanges(): void {
    this.couleur = this.couleurs[this.statut] ?? '#6b7280';
  }
}
