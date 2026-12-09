import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ServiceHotel } from '../../model/service-hotel';
import { ServiceHotelService } from '../../service/service-hotel.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';

// Formulaire réactif utilisé pour l'ajout (/services/new) et la modification (/services/:id/edit)
@Component({
  selector: 'app-service-hotel-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertMessage],
  templateUrl: './service-hotel-form.html'
})
export class ServiceHotelForm implements OnInit {
  serviceForm: FormGroup;
  serviceId: number | null = null;
  erreur: string | null = null;
  introuvable = false;
  enregistrement = false;

  constructor(
    private fb: FormBuilder,
    private serviceHotelService: ServiceHotelService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.serviceForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      description: ['', [Validators.maxLength(255)]],
      prix: [null, [Validators.required, Validators.min(0), Validators.max(100000)]]
    });
  }

  get modeEdition(): boolean {
    return this.serviceId !== null;
  }

  // ngOnInit : en modification, on lit l'id dans l'URL et on remplit le formulaire avec les données du backend
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.serviceId = Number(id);
      this.serviceHotelService.getServiceHotelById(this.serviceId).subscribe({
        next: data => this.serviceForm.patchValue(data),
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
    const champ = this.serviceForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  enregistrer(): void {
    if (this.serviceForm.invalid) {
      this.serviceForm.markAllAsTouched();   // affiche toutes les erreurs
      return;
    }
    this.enregistrement = true;
    this.erreur = null;
    const service: ServiceHotel = this.serviceForm.value;

    const requete = this.modeEdition
      ? this.serviceHotelService.updateServiceHotel(this.serviceId!, service)
      : this.serviceHotelService.addServiceHotel(service);

    requete.subscribe({
      next: () => this.router.navigate(['/services']),   // retour à la liste, comme saveUser() du chapitre 5
      // En cas d'erreur (ex. 409 email déjà utilisé), on reste sur le formulaire avec le message
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.enregistrement = false;
      }
    });
  }

  annuler(): void {
    this.router.navigate(this.modeEdition ? ['/services', this.serviceId] : ['/services']);
  }
}
