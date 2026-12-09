import { Component } from '@angular/core';
import { NgFor } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [NgFor, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html'
})
export class App {
  titre = 'HotelManager';

  // Liens du menu latéral, affichés avec *ngFor dans app.html
  menu = [
    { lien: '/dashboard', libelle: 'Tableau de bord' },
    { lien: '/reservations', libelle: 'Réservations' },
    { lien: '/chambres', libelle: 'Chambres' },
    { lien: '/types-chambres', libelle: 'Types de chambres' },
    { lien: '/clients', libelle: 'Clients' },
    { lien: '/paiements', libelle: 'Paiements' },
    { lien: '/services', libelle: 'Services' },
    { lien: '/employes', libelle: 'Employés' }
  ];
}
