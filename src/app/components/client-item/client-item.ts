import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Client } from '../../model/client';

// Composant enfant : affiche UNE ligne du tableau des clients.
// Même principe que l'exemple du chapitre 4 :
//   <app-user *ngFor="let task of tasks" [task]="task" (taskRemoved)="onTaskRemoved($event)">
// @Input  : le parent (ClientList) lui transmet le client à afficher.
// @Output : il prévient le parent quand l'utilisateur clique sur « Supprimer ».
@Component({
  selector: 'app-client-item',
  imports: [CommonModule, RouterLink],
  templateUrl: './client-item.html'
})
export class ClientItem {
  @Input() client!: Client;
  @Output() supprimer = new EventEmitter<Client>();

  onSupprimer(): void {
    this.supprimer.emit(this.client);
  }
}
