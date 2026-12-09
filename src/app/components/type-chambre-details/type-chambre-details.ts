import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { TypeChambre } from '../../model/type-chambre';
import { TypeChambreService } from '../../service/type-chambre.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';

@Component({
  selector: 'app-type-chambre-details',
  imports: [CommonModule, RouterLink, AlertMessage],
  templateUrl: './type-chambre-details.html'
})
export class TypeChambreDetails implements OnInit {
  type?: TypeChambre;
  chargement = true;
  introuvable = false;
  erreur: string | null = null;

  constructor(
    private typeChambreService: TypeChambreService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.typeChambreService.getTypeChambreById(id).subscribe({
      next: type => {
        this.type = type;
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
    if (!this.type || !confirm(`Supprimer le type "${this.type.nom}" ?`)) {
      return;
    }
    this.typeChambreService.deleteTypeChambre(this.type.id!).subscribe({
      next: () => this.router.navigate(['/types-chambres']),
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
