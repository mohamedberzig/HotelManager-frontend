import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Chambre, STATUTS_CHAMBRE } from '../../model/chambre';
import { TypeChambre } from '../../model/type-chambre';
import { ChambreService } from '../../service/chambre.service';
import { TypeChambreService } from '../../service/type-chambre.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { StatutLabelPipe } from '../../pipes/statut-label.pipe';

@Component({
  selector: 'app-chambre-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertMessage, StatutLabelPipe],
  templateUrl: './chambre-form.html'
})
export class ChambreForm implements OnInit {
  chambreForm: FormGroup;
  chambreId: number | null = null;
  chambre?: Chambre;                  // chambre chargée en mode modification
  types: TypeChambre[] = [];          // options de la liste déroulante (objets complets)
  statuts = STATUTS_CHAMBRE;
  erreur: string | null = null;
  introuvable = false;
  enregistrement = false;

  constructor(
    private fb: FormBuilder,
    private chambreService: ChambreService,
    private typeChambreService: TypeChambreService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.chambreForm = this.fb.group({
      numero: ['', [Validators.required, Validators.maxLength(10), Validators.pattern(/^[A-Za-z0-9-]+$/)]],
      etage: [null, [Validators.min(0), Validators.max(50)]],
      statut: ['DISPONIBLE', Validators.required],
      typeChambre: [null, Validators.required]     // objet TypeChambre choisi avec [ngValue]
    });
  }

  get modeEdition(): boolean {
    return this.chambreId !== null;
  }

  ngOnInit(): void {
    this.typeChambreService.getTypesChambres().subscribe({
      next: types => {
        this.types = types;
        this.remplirFormulaire();
      },
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.chambreId = +id;
      this.chambreService.getChambreById(this.chambreId).subscribe({
        next: chambre => {
          this.chambre = chambre;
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

  // Comme patchForm() du TP : on attend la chambre ET la liste des types,
  // puis on sélectionne l'objet de la liste qui a le même id (find).
  private remplirFormulaire(): void {
    if (this.chambre && this.types.length > 0) {
      const typeSelectionne = this.types.find(t => t.id === this.chambre!.typeChambre.id);
      this.chambreForm.patchValue({ ...this.chambre, typeChambre: typeSelectionne ?? null });
    }
  }

  champInvalide(nom: string): boolean {
    const champ = this.chambreForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  enregistrer(): void {
    if (this.chambreForm.invalid) {
      this.chambreForm.markAllAsTouched();
      return;
    }
    this.enregistrement = true;
    this.erreur = null;
    const v = this.chambreForm.value;
    // Le backend attend la relation sous la forme { "id": ... }
    const chambre: Chambre = {
      numero: v.numero,
      etage: v.etage,
      statut: v.statut,
      typeChambre: { id: v.typeChambre.id } as TypeChambre
    };

    const requete = this.modeEdition
      ? this.chambreService.updateChambre(this.chambreId!, chambre)
      : this.chambreService.addChambre(chambre);

    requete.subscribe({
      next: () => this.router.navigate(['/chambres']),   // retour à la liste, comme saveUser() du chapitre 5
      // Ex. 409 : numéro de chambre déjà utilisé
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.enregistrement = false;
      }
    });
  }

  annuler(): void {
    this.router.navigate(this.modeEdition ? ['/chambres', this.chambreId] : ['/chambres']);
  }
}
