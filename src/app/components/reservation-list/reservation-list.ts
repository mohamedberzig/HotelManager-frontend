import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Reservation, STATUTS_RESERVATION, StatutReservation } from '../../model/reservation';
import { ReservationService } from '../../service/reservation.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { SearchBar } from '../search-bar/search-bar';
import { StatusBadge } from '../status-badge/status-badge';
import { NbNuitsPipe } from '../../pipes/nb-nuits.pipe';
import { StatutLabelPipe } from '../../pipes/statut-label.pipe';

@Component({
  selector: 'app-reservation-list',
  imports: [CommonModule, FormsModule, RouterLink, AlertMessage, SearchBar, StatusBadge, NbNuitsPipe, StatutLabelPipe],
  templateUrl: './reservation-list.html'
})
export class ReservationList implements OnInit {
  reservations: Reservation[] = [];
  statuts = STATUTS_RESERVATION;
  statutFiltre: StatutReservation | '' = '';   // lié au <select> avec [(ngModel)]
  filtre = '';
  chargement = true;
  erreur: string | null = null;
  succes: string | null = null;

  constructor(private reservationService: ReservationService) {}

  ngOnInit(): void {
    this.charger();
  }

  // Sans filtre : GET /api/reservations ; avec un statut : GET /api/reservations/statut/{statut}
  charger(): void {
    this.chargement = true;
    const requete = this.statutFiltre === ''
      ? this.reservationService.getReservations()
      : this.reservationService.getReservationsByStatut(this.statutFiltre);

    requete.subscribe({
      next: data => {
        this.reservations = data;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.chargement = false;
      }
    });
  }

  get reservationsFiltrees(): Reservation[] {
    return this.reservations.filter(r =>
      (r.client.nom + ' ' + r.client.prenom + ' ' + r.chambre.numero).toLowerCase().includes(this.filtre)
    );
  }

  supprimer(reservation: Reservation): void {
    if (!confirm(`Supprimer la réservation de ${reservation.client.prenom} ${reservation.client.nom} ?`)) {
      return;
    }
    this.reservationService.deleteReservation(reservation.id!).subscribe({
      next: () => {
        this.reservations = this.reservations.filter(r => r.id !== reservation.id);
        this.succes = 'Réservation supprimée.';
      },
      // Ex. 409 : un paiement est lié à cette réservation
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
