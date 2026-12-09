import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Client } from '../../model/client';
import { Reservation } from '../../model/reservation';
import { ClientService } from '../../service/client.service';
import { ReservationService } from '../../service/reservation.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { StatusBadge } from '../status-badge/status-badge';
import { NbNuitsPipe } from '../../pipes/nb-nuits.pipe';

@Component({
  selector: 'app-client-details',
  imports: [CommonModule, RouterLink, AlertMessage, StatusBadge, NbNuitsPipe],
  templateUrl: './client-details.html'
})
export class ClientDetails implements OnInit {
  client?: Client;
  reservations: Reservation[] = [];
  chargement = true;
  introuvable = false;
  erreur: string | null = null;

  constructor(
    private clientService: ClientService,
    private reservationService: ReservationService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  // ngOnInit : on charge le client (GET /api/clients/{id}) puis ses réservations
  // (GET /api/reservations/client/{id})
  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.clientService.getClientById(id).subscribe({
      next: client => {
        this.client = client;
        this.chargement = false;
        this.chargerReservations(id);
      },
      error: (err: HttpErrorResponse) => {
        this.chargement = false;
        if (err.status === 404) {
          this.introuvable = true;
        } else {
          this.erreur = messageErreur(err);
        }
      }
    });
  }

  chargerReservations(clientId: number): void {
    this.reservationService.getReservationsByClient(clientId).subscribe({
      next: data => this.reservations = data,
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }

  supprimer(): void {
    if (!this.client || !confirm(`Supprimer le client ${this.client.prenom} ${this.client.nom} ?`)) {
      return;
    }
    this.clientService.deleteClient(this.client.id!).subscribe({
      next: () => this.router.navigate(['/clients']),
      // Ex. 409 : le client a encore des réservations
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
