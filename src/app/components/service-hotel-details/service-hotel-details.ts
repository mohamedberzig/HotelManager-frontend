import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ServiceHotel } from '../../model/service-hotel';
import { ServiceHotelService } from '../../service/service-hotel.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';

@Component({
  selector: 'app-service-hotel-details',
  imports: [CommonModule, RouterLink, AlertMessage],
  templateUrl: './service-hotel-details.html'
})
export class ServiceHotelDetails implements OnInit {
  service?: ServiceHotel;
  chargement = true;
  introuvable = false;
  erreur: string | null = null;

  constructor(
    private serviceHotelService: ServiceHotelService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  // ngOnInit : on lit l'id dans l'URL (ActivatedRoute) puis on appelle GET /api/services/{id}
  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.serviceHotelService.getServiceHotelById(id).subscribe({
      next: data => {
        this.service = data;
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
    if (!this.service || !confirm(`Supprimer le service "${this.service.nom}" ?`)) {
      return;
    }
    this.serviceHotelService.deleteServiceHotel(this.service.id!).subscribe({
      next: () => this.router.navigate(['/services']),
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
