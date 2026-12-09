import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ChambreService } from '../../service/chambre.service';
import { ClientService } from '../../service/client.service';
import { EmployeService } from '../../service/employe.service';
import { PaiementService } from '../../service/paiement.service';
import { ReservationService } from '../../service/reservation.service';
import { ServiceHotelService } from '../../service/service-hotel.service';
import { TypeChambreService } from '../../service/type-chambre.service';
import { Chambre, STATUTS_CHAMBRE } from '../../model/chambre';
import { Reservation, STATUTS_RESERVATION } from '../../model/reservation';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { StatusBadge } from '../status-badge/status-badge';
import { NbNuitsPipe } from '../../pipes/nb-nuits.pipe';

// Tableau de bord : tous les chiffres sont calculés à partir des données du backend.
@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink, AlertMessage, StatusBadge, NbNuitsPipe],
  templateUrl: './dashboard.html'
})
export class Dashboard implements OnInit {
  erreur: string | null = null;

  nbClients = 0;
  nbEmployes = 0;
  nbServices = 0;
  nbTypes = 0;
  nbPaiements = 0;
  totalPaiements = 0;
  chambres: Chambre[] = [];
  reservations: Reservation[] = [];

  statutsChambre = STATUTS_CHAMBRE;
  statutsReservation = STATUTS_RESERVATION;

  constructor(
    private chambreService: ChambreService,
    private clientService: ClientService,
    private employeService: EmployeService,
    private paiementService: PaiementService,
    private reservationService: ReservationService,
    private serviceHotelService: ServiceHotelService,
    private typeChambreService: TypeChambreService
  ) {}

  // ngOnInit : chaque liste est chargée depuis le backend à l'ouverture de la page
  ngOnInit(): void {
    this.chambreService.getChambres().subscribe({
      next: data => this.chambres = data,
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
    this.reservationService.getReservations().subscribe({
      next: data => this.reservations = data,
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
    this.clientService.getClients().subscribe({
      next: data => this.nbClients = data.length,
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
    this.employeService.getEmployes().subscribe({
      next: data => this.nbEmployes = data.length,
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
    this.serviceHotelService.getServicesHotel().subscribe({
      next: data => this.nbServices = data.length,
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
    this.typeChambreService.getTypesChambres().subscribe({
      next: data => this.nbTypes = data.length,
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
    this.paiementService.getPaiements().subscribe({
      next: data => {
        this.nbPaiements = data.length;
        this.totalPaiements = data.reduce((total, p) => total + p.montant, 0);
      },
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }

  nbChambres(statut: string): number {
    return this.chambres.filter(c => c.statut === statut).length;
  }

  nbReservations(statut: string): number {
    return this.reservations.filter(r => r.statut === statut).length;
  }

  // Les 5 réservations dont la date d'arrivée est la plus récente
  get dernieresReservations(): Reservation[] {
    return [...this.reservations]
      .sort((a, b) => b.dateDebut.localeCompare(a.dateDebut))
      .slice(0, 5);
  }
}
