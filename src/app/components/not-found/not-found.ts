import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="card empty-state">
      <h2>Page introuvable</h2>
      <p>L'adresse demandée n'existe pas dans HotelManager.</p>
      <a routerLink="/dashboard" class="btn btn-primary">Retour au tableau de bord</a>
    </div>
  `
})
export class NotFound {}
