import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ServiceHotel } from '../../model/service-hotel';
import { ServiceHotelService } from '../../service/service-hotel.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { SearchBar } from '../search-bar/search-bar';

@Component({
  selector: 'app-service-hotel-list',
  imports: [CommonModule, RouterLink, AlertMessage, SearchBar],
  templateUrl: './service-hotel-list.html'
})
export class ServiceHotelList implements OnInit {
  services: ServiceHotel[] = [];
  filtre = '';
  chargement = true;
  erreur: string | null = null;
  succes: string | null = null;

  constructor(private serviceHotelService: ServiceHotelService) {}

  // ngOnInit : chargement de la liste depuis le backend à l'ouverture de la page
  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.chargement = true;
    this.serviceHotelService.getServicesHotel().subscribe({
      next: data => {
        this.services = data;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.chargement = false;
      }
    });
  }

  // Filtre appliqué avec le texte reçu de la barre de recherche (@Output)
  get servicesFiltres(): ServiceHotel[] {
    return this.services.filter(c => c.nom.toLowerCase().includes(this.filtre));
  }

  supprimer(c: ServiceHotel): void {
    if (!confirm(`Supprimer le service "${c.nom}" ?`)) {
      return;
    }
    this.serviceHotelService.deleteServiceHotel(c.id!).subscribe({
      // La ligne n'est retirée de la liste qu'après la confirmation du backend
      next: () => {
        this.services = this.services.filter(x => x.id !== c.id);
        this.succes = 'Service supprimé.';
      },
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
