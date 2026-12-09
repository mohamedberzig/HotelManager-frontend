import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

// Composant enfant réutilisable qui affiche un message de succès ou d'erreur.
// @Input  : le parent lui transmet le message et son type.
// @Output : il prévient le parent quand l'utilisateur ferme le message (×).
@Component({
  selector: 'app-alert-message',
  imports: [CommonModule],
  templateUrl: './alert-message.html'
})
export class AlertMessage {
  @Input() message: string | null = null;
  @Input() type: 'success' | 'error' = 'error';
  @Output() closed = new EventEmitter<void>();

  fermer(): void {
    this.closed.emit();
  }
}
