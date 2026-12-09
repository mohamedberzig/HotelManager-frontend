import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Client } from '../../model/client';
import { ClientService } from '../../service/client.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { SearchBar } from '../search-bar/search-bar';
import { ClientItem } from '../client-item/client-item';

@Component({
  selector: 'app-client-list',
  imports: [CommonModule, RouterLink, AlertMessage, SearchBar, ClientItem],
  templateUrl: './client-list.html'
})
export class ClientList implements OnInit {
  clients: Client[] = [];
  filtre = '';
  chargement = true;
  erreur: string | null = null;
  succes: string | null = null;

  constructor(private clientService: ClientService) {}

  // ngOnInit : chargement de la liste depuis le backend à l'ouverture de la page
  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.chargement = true;
    this.clientService.getClients().subscribe({
      next: data => {
        this.clients = data;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.chargement = false;
      }
    });
  }

  // Filtre appliqué avec le texte reçu de la barre de recherche (@Output)
  get clientsFiltres(): Client[] {
    return this.clients.filter(c => (c.nom + ' ' + c.prenom + ' ' + c.email).toLowerCase().includes(this.filtre));
  }

  // Appelée quand l'enfant app-client-item émet (supprimer)
  supprimer(c: Client): void {
    if (!confirm(`Supprimer le client ${c.prenom} ${c.nom} ?`)) {
      return;
    }
    this.clientService.deleteClient(c.id!).subscribe({
      // La ligne n'est retirée de la liste qu'après la confirmation du backend
      next: () => {
        this.clients = this.clients.filter(x => x.id !== c.id);
        this.succes = 'Client supprimé.';
      },
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
