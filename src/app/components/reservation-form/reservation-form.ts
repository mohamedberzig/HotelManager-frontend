import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

import { Chambre } from '../../model/chambre';
import { Client } from '../../model/client';
import { Employe } from '../../model/employe';
import { Reservation, STATUTS_RESERVATION } from '../../model/reservation';
import { ServiceHotel } from '../../model/service-hotel';
import { ChambreService } from '../../service/chambre.service';
import { ClientService } from '../../service/client.service';
import { EmployeService } from '../../service/employe.service';
import { ReservationService } from '../../service/reservation.service';
import { ServiceHotelService } from '../../service/service-hotel.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { StatutLabelPipe } from '../../pipes/statut-label.pipe';
import { calculerNbNuits } from '../../pipes/nb-nuits.pipe';

@Component({
  selector: 'app-reservation-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertMessage, StatutLabelPipe],
  templateUrl: './reservation-form.html'
})
export class ReservationForm implements OnInit, OnDestroy {
  reservationForm: FormGroup;
  reservationId: number | null = null;
  reservation?: Reservation;            // réservation chargée en mode modification
  statuts = STATUTS_RESERVATION;

  // Options des listes déroulantes (objets complets), chargées depuis le backend
  clients: Client[] = [];
  employes: Employe[] = [];
  chambres: Chambre[] = [];
  services: ServiceHotel[] = [];
  servicesSelectionnes: number[] = [];   // ids des services cochés

  nbNuits = 0;
  erreur: string | null = null;
  introuvable = false;
  enregistrement = false;

  private abonnement?: Subscription;

  constructor(
    private fb: FormBuilder,
    private reservationService: ReservationService,
    private clientService: ClientService,
    private employeService: EmployeService,
    private chambreService: ChambreService,
    private serviceHotelService: ServiceHotelService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.reservationForm = this.fb.group({
      client: [null, Validators.required],     // objets choisis avec [ngValue]
      employe: [null, Validators.required],
      chambre: [null, Validators.required],
      dateDebut: ['', Validators.required],
      dateFin: ['', Validators.required],
      statut: ['EN_ATTENTE', Validators.required]
    });
  }

  get modeEdition(): boolean {
    return this.reservationId !== null;
  }

  ngOnInit(): void {
    // On écoute les changements du formulaire pour recalculer le nombre de nuits en direct
    this.abonnement = this.reservationForm.valueChanges.subscribe(valeurs => {
      this.nbNuits = calculerNbNuits(valeurs.dateDebut, valeurs.dateFin);
    });

    // Chargement des listes déroulantes
    this.clientService.getClients().subscribe({
      next: data => { this.clients = data; this.remplirFormulaire(); },
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
    this.employeService.getEmployes().subscribe({
      next: data => { this.employes = data; this.remplirFormulaire(); },
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
    this.chambreService.getChambres().subscribe({
      next: data => { this.chambres = data; this.remplirFormulaire(); },
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
    this.serviceHotelService.getServicesHotel().subscribe({
      next: data => this.services = data,
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });

    // Mode modification : l'id est dans l'URL /reservations/:id/edit
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.reservationId = +id;
      this.reservationService.getReservationById(this.reservationId).subscribe({
        next: r => {
          this.reservation = r;
          this.servicesSelectionnes = (r.services ?? []).map(s => s.id!);
          this.remplirFormulaire();
        },
        error: (err: HttpErrorResponse) => {
          if (err.status === 404) {
            this.introuvable = true;
          } else {
            this.erreur = messageErreur(err);
          }
        }
      });
    }
  }

  // Comme patchForm() du TP : quand la réservation ET les listes sont chargées,
  // on sélectionne dans chaque liste l'objet qui a le même id (find).
  private remplirFormulaire(): void {
    const r = this.reservation;
    if (r && this.clients.length > 0 && this.employes.length > 0 && this.chambres.length > 0) {
      this.reservationForm.patchValue({
        client: this.clients.find(c => c.id === r.client.id) ?? null,
        employe: this.employes.find(e => e.id === r.employe.id) ?? null,
        chambre: this.chambres.find(c => c.id === r.chambre.id) ?? null,
        dateDebut: r.dateDebut,
        dateFin: r.dateFin,
        statut: r.statut
      });
    }
  }

  estSelectionne(serviceId: number): boolean {
    return this.servicesSelectionnes.includes(serviceId);
  }

  basculerService(serviceId: number): void {
    if (this.estSelectionne(serviceId)) {
      this.servicesSelectionnes = this.servicesSelectionnes.filter(id => id !== serviceId);
    } else {
      this.servicesSelectionnes.push(serviceId);
    }
  }

  // Les deux dates sont choisies mais le départ n'est pas après l'arrivée
  get datesIncorrectes(): boolean {
    const v = this.reservationForm.value;
    return !!v.dateDebut && !!v.dateFin && this.nbNuits === 0;
  }

  // Estimation indicative : prix de la nuit × nombre de nuits + services cochés
  get estimation(): number {
    const chambre: Chambre | null = this.reservationForm.value.chambre;
    const prixChambre = chambre ? chambre.typeChambre.prixNuit * this.nbNuits : 0;
    let prixServices = 0;
    for (const s of this.services) {
      if (this.estSelectionne(s.id!)) {
        prixServices += s.prix;
      }
    }
    return prixChambre + prixServices;
  }

  champInvalide(nom: string): boolean {
    const champ = this.reservationForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  enregistrer(): void {
    if (this.reservationForm.invalid) {
      this.reservationForm.markAllAsTouched();
      return;
    }
    this.enregistrement = true;
    this.erreur = null;
    const v = this.reservationForm.value;
    // Le backend attend chaque relation sous la forme { "id": ... }
    const reservation = {
      dateDebut: v.dateDebut,
      dateFin: v.dateFin,
      statut: v.statut,
      client: { id: v.client.id },
      employe: { id: v.employe.id },
      chambre: { id: v.chambre.id },
      services: this.servicesSelectionnes.map(id => ({ id: id }))
    } as Reservation;

    const requete = this.modeEdition
      ? this.reservationService.updateReservation(this.reservationId!, reservation)
      : this.reservationService.addReservation(reservation);

    requete.subscribe({
      next: () => this.router.navigate(['/reservations']),   // retour à la liste, comme saveUser() du chapitre 5
      // Ex. 400 « La date de fin doit être après la date de début » renvoyé par le backend
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.enregistrement = false;
      }
    });
  }

  annuler(): void {
    this.router.navigate(this.modeEdition ? ['/reservations', this.reservationId] : ['/reservations']);
  }

  // ngOnDestroy : on arrête d'écouter valueChanges quand on quitte la page
  // (chapitre 4 : « Toujours désabonner les observables dans ngOnDestroy »)
  ngOnDestroy(): void {
    this.abonnement?.unsubscribe();
  }
}
