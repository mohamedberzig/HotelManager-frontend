import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { MODES_PAIEMENT, Paiement } from '../../model/paiement';
import { Reservation } from '../../model/reservation';
import { PaiementService } from '../../service/paiement.service';
import { ReservationService } from '../../service/reservation.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';

@Component({
  selector: 'app-paiement-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertMessage],
  templateUrl: './paiement-form.html'
})
export class PaiementForm implements OnInit {
  paiementForm: FormGroup;
  paiementId: number | null = null;
  modes = [...MODES_PAIEMENT];
  reservations: Reservation[] = [];     // réservations qui peuvent encore être payées (objets complets)
  erreur: string | null = null;
  introuvable = false;
  enregistrement = false;

  constructor(
    private fb: FormBuilder,
    private paiementService: PaiementService,
    private reservationService: ReservationService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.paiementForm = this.fb.group({
      reservation: [null, Validators.required],     // objet Reservation choisi avec [ngValue]
      montant: [null, [Validators.required, Validators.min(0.01), Validators.max(1000000)]],
      datePaiement: [new Date().toISOString().substring(0, 10), Validators.required],
      modePaiement: ['', Validators.required]
    });
  }

  get modeEdition(): boolean {
    return this.paiementId !== null;
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.paiementId = id ? +id : null;

    // 1) les paiements existants, 2) les réservations, 3) en modification, le paiement à modifier
    this.paiementService.getPaiements().subscribe({
      next: paiements => {
        // Un seul paiement par réservation (OneToOne unique côté Java) :
        // on retire les réservations déjà payées, sauf celle du paiement en cours de modification
        const dejaPayees = paiements
          .filter(p => p.id !== this.paiementId)
          .map(p => p.reservation.id);

        this.reservationService.getReservations().subscribe({
          next: reservations => {
            this.reservations = reservations.filter(r => !dejaPayees.includes(r.id));
            if (this.modeEdition) {
              this.chargerPaiement();
            }
          },
          error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
        });
      },
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }

  private chargerPaiement(): void {
    this.paiementService.getPaiementById(this.paiementId!).subscribe({
      next: p => {
        // Valeur saisie autrement (ex. via Postman) : on l'ajoute à la liste pour ne pas la perdre
        if (p.modePaiement && !this.modes.includes(p.modePaiement)) {
          this.modes.push(p.modePaiement);
        }
        // Comme le TP : on sélectionne l'objet de la liste qui a le même id (find)
        const reservationSelectionnee = this.reservations.find(r => r.id === p.reservation.id);
        this.paiementForm.patchValue({ ...p, reservation: reservationSelectionnee ?? null });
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

  champInvalide(nom: string): boolean {
    const champ = this.paiementForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  enregistrer(): void {
    if (this.paiementForm.invalid) {
      this.paiementForm.markAllAsTouched();
      return;
    }
    this.enregistrement = true;
    this.erreur = null;
    const v = this.paiementForm.value;
    // Le backend attend la relation sous la forme { "id": ... }
    const paiement = {
      montant: v.montant,
      datePaiement: v.datePaiement,
      modePaiement: v.modePaiement,
      reservation: { id: v.reservation.id }
    } as Paiement;

    const requete = this.modeEdition
      ? this.paiementService.updatePaiement(this.paiementId!, paiement)
      : this.paiementService.addPaiement(paiement);

    requete.subscribe({
      next: () => this.router.navigate(['/paiements']),   // retour à la liste, comme saveUser() du chapitre 5
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.enregistrement = false;
      }
    });
  }

  annuler(): void {
    this.router.navigate(this.modeEdition ? ['/paiements', this.paiementId] : ['/paiements']);
  }
}
