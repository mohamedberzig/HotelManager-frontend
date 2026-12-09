import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Employe } from '../../model/employe';
import { EmployeService } from '../../service/employe.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';

@Component({
  selector: 'app-employe-details',
  imports: [CommonModule, RouterLink, AlertMessage],
  templateUrl: './employe-details.html'
})
export class EmployeDetails implements OnInit {
  employe?: Employe;
  chargement = true;
  introuvable = false;
  erreur: string | null = null;

  constructor(
    private employeService: EmployeService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  // ngOnInit : on lit l'id dans l'URL (ActivatedRoute) puis on appelle GET /api/employes/{id}
  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.employeService.getEmployeById(id).subscribe({
      next: data => {
        this.employe = data;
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
    if (!this.employe || !confirm(`Supprimer l'employé ${this.employe.prenom} ${this.employe.nom} ?`)) {
      return;
    }
    this.employeService.deleteEmploye(this.employe.id!).subscribe({
      next: () => this.router.navigate(['/employes']),
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
