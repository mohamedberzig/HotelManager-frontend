import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Chambre } from '../../model/chambre';
import { ChambreService } from '../../service/chambre.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { StatusBadge } from '../status-badge/status-badge';

@Component({
  selector: 'app-chambre-details',
  imports: [CommonModule, RouterLink, AlertMessage, StatusBadge],
  templateUrl: './chambre-details.html'
})
export class ChambreDetails implements OnInit {
  chambre?: Chambre;
  chargement = true;
  introuvable = false;
  erreur: string | null = null;

  constructor(
    private chambreService: ChambreService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.chambreService.getChambreById(id).subscribe({
      next: chambre => {
        this.chambre = chambre;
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
    if (!this.chambre || !confirm(`Supprimer la chambre N° ${this.chambre.numero} ?`)) {
      return;
    }
    this.chambreService.deleteChambre(this.chambre.id!).subscribe({
      next: () => this.router.navigate(['/chambres']),
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
