import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Employe } from '../../model/employe';
import { EmployeService } from '../../service/employe.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';

// Validators.email accepte 'nom@site' : on exige en plus un domaine du type '.tn', '.com'...
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

// Formulaire réactif utilisé pour l'ajout (/employes/new) et la modification (/employes/:id/edit)
@Component({
  selector: 'app-employe-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertMessage],
  templateUrl: './employe-form.html'
})
export class EmployeForm implements OnInit {
  employeForm: FormGroup;
  employeId: number | null = null;
  erreur: string | null = null;
  introuvable = false;
  enregistrement = false;

  constructor(
    private fb: FormBuilder,
    private employeService: EmployeService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.employeForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      prenom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email, Validators.pattern(EMAIL_PATTERN)]],
      poste: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]]
    });
  }

  get modeEdition(): boolean {
    return this.employeId !== null;
  }

  // ngOnInit : en modification, on lit l'id dans l'URL et on remplit le formulaire avec les données du backend
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.employeId = Number(id);
      this.employeService.getEmployeById(this.employeId).subscribe({
        next: data => this.employeForm.patchValue(data),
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
    const champ = this.employeForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  enregistrer(): void {
    if (this.employeForm.invalid) {
      this.employeForm.markAllAsTouched();   // affiche toutes les erreurs
      return;
    }
    this.enregistrement = true;
    this.erreur = null;
    const employe: Employe = this.employeForm.value;

    const requete = this.modeEdition
      ? this.employeService.updateEmploye(this.employeId!, employe)
      : this.employeService.addEmploye(employe);

    requete.subscribe({
      next: () => this.router.navigate(['/employes']),   // retour à la liste, comme saveUser() du chapitre 5
      // En cas d'erreur (ex. 409 email déjà utilisé), on reste sur le formulaire avec le message
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.enregistrement = false;
      }
    });
  }

  annuler(): void {
    this.router.navigate(this.modeEdition ? ['/employes', this.employeId] : ['/employes']);
  }
}
