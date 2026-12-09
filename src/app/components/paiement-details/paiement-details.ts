import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Paiement } from '../../model/paiement';
import { PaiementService } from '../../service/paiement.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { StatusBadge } from '../status-badge/status-badge';
import { NbNuitsPipe } from '../../pipes/nb-nuits.pipe';

@Component({
  selector: 'app-paiement-details',
  imports: [CommonModule, RouterLink, AlertMessage, StatusBadge, NbNuitsPipe],
  templateUrl: './paiement-details.html'
})
export class PaiementDetails implements OnInit {
  paiement?: Paiement;
  chargement = true;
  introuvable = false;
  erreur: string | null = null;

  constructor(
    private paiementService: PaiementService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.paiementService.getPaiementById(id).subscribe({
      next: p => {
        this.paiement = p;
        this.chargement = false;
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

  supprimer(): void {
    if (!this.paiement || !confirm('Supprimer ce paiement ?')) {
      return;
    }
    this.paiementService.deletePaiement(this.paiement.id!).subscribe({
      next: () => this.router.navigate(['/paiements']),
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
