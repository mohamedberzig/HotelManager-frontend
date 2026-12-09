import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Client } from '../../model/client';
import { ClientService } from '../../service/client.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';

// Validators.email accepte 'nom@site' : on exige en plus un domaine du type '.tn', '.com'...
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

// Formulaire réactif utilisé pour l'ajout (/clients/new) et la modification (/clients/:id/edit)
@Component({
  selector: 'app-client-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertMessage],
  templateUrl: './client-form.html'
})
export class ClientForm implements OnInit {
  clientForm: FormGroup;
  clientId: number | null = null;
  erreur: string | null = null;
  introuvable = false;
  enregistrement = false;

  constructor(
    private fb: FormBuilder,
    private clientService: ClientService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.clientForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      prenom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email, Validators.pattern(EMAIL_PATTERN)]],
      telephone: ['', [Validators.pattern(/^[0-9+ ]{8,15}$/)]]
    });
  }

  get modeEdition(): boolean {
    return this.clientId !== null;
  }

  // ngOnInit : en modification, on lit l'id dans l'URL et on remplit le formulaire avec les données du backend
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.clientId = Number(id);
      this.clientService.getClientById(this.clientId).subscribe({
        next: data => this.clientForm.patchValue(data),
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
    const champ = this.clientForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  enregistrer(): void {
    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();   // affiche toutes les erreurs
      return;
    }
    this.enregistrement = true;
    this.erreur = null;
    const client: Client = this.clientForm.value;

    const requete = this.modeEdition
      ? this.clientService.updateClient(this.clientId!, client)
      : this.clientService.addClient(client);

    requete.subscribe({
      next: () => this.router.navigate(['/clients']),   // retour à la liste, comme saveUser() du chapitre 5
      // En cas d'erreur (ex. 409 email déjà utilisé), on reste sur le formulaire avec le message
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.enregistrement = false;
      }
    });
  }

  annuler(): void {
    this.router.navigate(this.modeEdition ? ['/clients', this.clientId] : ['/clients']);
  }
}
