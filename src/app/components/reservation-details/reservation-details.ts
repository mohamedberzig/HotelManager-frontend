import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Paiement } from '../../model/paiement';
import { Reservation } from '../../model/reservation';
import { PaiementService } from '../../service/paiement.service';
import { ReservationService } from '../../service/reservation.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { StatusBadge } from '../status-badge/status-badge';
import { NbNuitsPipe, calculerNbNuits } from '../../pipes/nb-nuits.pipe';

@Component({
  selector: 'app-reservation-details',
  imports: [CommonModule, RouterLink, AlertMessage, StatusBadge, NbNuitsPipe],
  templateUrl: './reservation-details.html'
})
export class ReservationDetails implements OnInit {
  reservation?: Reservation;
  paiement?: Paiement;          // paiement lié (OneToOne), s'il existe
  chargement = true;
  introuvable = false;
  erreur: string | null = null;

  constructor(
    private reservationService: ReservationService,
    private paiementService: PaiementService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.reservationService.getReservationById(id).subscribe({
      next: r => {
        this.reservation = r;
        this.chargement = false;
        this.chargerPaiement(id);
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

  // Le backend n'a pas d'endpoint "paiement d'une réservation" : on cherche dans GET /api/paiements
  private chargerPaiement(reservationId: number): void {
    this.paiementService.getPaiements().subscribe({
      next: paiements => this.paiement = paiements.find(p => p.reservation?.id === reservationId),
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }

  get totalServices(): number {
    return (this.reservation?.services ?? []).reduce((total, s) => total + s.prix, 0);
  }

  get totalChambre(): number {
    if (!this.reservation) {
      return 0;
    }
    const nuits = calculerNbNuits(this.reservation.dateDebut, this.reservation.dateFin);
    return nuits * this.reservation.chambre.typeChambre.prixNuit;
  }

  supprimer(): void {
    if (!this.reservation || !confirm('Supprimer cette réservation ?')) {
      return;
    }
    this.reservationService.deleteReservation(this.reservation.id!).subscribe({
      next: () => this.router.navigate(['/reservations']),
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
