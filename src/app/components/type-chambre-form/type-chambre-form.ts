import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { TypeChambre } from '../../model/type-chambre';
import { TypeChambreService } from '../../service/type-chambre.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';

// Formulaire réactif utilisé pour l'ajout (/types-chambres/new) et la modification (/types-chambres/:id/edit)
@Component({
  selector: 'app-type-chambre-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertMessage],
  templateUrl: './type-chambre-form.html'
})
export class TypeChambreForm implements OnInit {
  typeForm: FormGroup;
  typeId: number | null = null;
  erreur: string | null = null;
  introuvable = false;
  enregistrement = false;

  constructor(
    private fb: FormBuilder,
    private typeChambreService: TypeChambreService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.typeForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      description: ['', [Validators.maxLength(255)]],
      prixNuit: [null, [Validators.required, Validators.min(1), Validators.max(100000)]]
    });
  }

  get modeEdition(): boolean {
    return this.typeId !== null;
  }

  // ngOnInit : en modification, on récupère l'id dans l'URL et on charge le type depuis le backend
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.typeId = Number(id);
      this.typeChambreService.getTypeChambreById(this.typeId).subscribe({
        next: type => this.typeForm.patchValue(type),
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

  champInvalide(nom: string): boolean {
    const champ = this.typeForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  enregistrer(): void {
    if (this.typeForm.invalid) {
      this.typeForm.markAllAsTouched();   // affiche toutes les erreurs
      return;
    }
    this.enregistrement = true;
    this.erreur = null;
    const type: TypeChambre = this.typeForm.value;

    const requete = this.modeEdition
      ? this.typeChambreService.updateTypeChambre(this.typeId!, type)
      : this.typeChambreService.addTypeChambre(type);

    requete.subscribe({
      next: () => this.router.navigate(['/types-chambres']),   // retour à la liste, comme saveUser() du chapitre 5
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.enregistrement = false;
      }
    });
  }

  annuler(): void {
    this.router.navigate(this.modeEdition ? ['/types-chambres', this.typeId] : ['/types-chambres']);
  }
}
