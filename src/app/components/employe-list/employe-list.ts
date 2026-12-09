import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Employe } from '../../model/employe';
import { EmployeService } from '../../service/employe.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { SearchBar } from '../search-bar/search-bar';

@Component({
  selector: 'app-employe-list',
  imports: [CommonModule, RouterLink, AlertMessage, SearchBar],
  templateUrl: './employe-list.html'
})
export class EmployeList implements OnInit {
  employes: Employe[] = [];
  filtre = '';
  chargement = true;
  erreur: string | null = null;
  succes: string | null = null;

  constructor(private employeService: EmployeService) {}

  // ngOnInit : chargement de la liste depuis le backend à l'ouverture de la page
  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.chargement = true;
    this.employeService.getEmployes().subscribe({
      next: data => {
        this.employes = data;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.chargement = false;
      }
    });
  }

  // Filtre appliqué avec le texte reçu de la barre de recherche (@Output)
  get employesFiltres(): Employe[] {
    return this.employes.filter(c => (c.nom + ' ' + c.prenom + ' ' + c.email + ' ' + c.poste).toLowerCase().includes(this.filtre));
  }

  supprimer(c: Employe): void {
    if (!confirm(`Supprimer l'employé ${c.prenom} ${c.nom} ?`)) {
      return;
    }
    this.employeService.deleteEmploye(c.id!).subscribe({
      // La ligne n'est retirée de la liste qu'après la confirmation du backend
      next: () => {
        this.employes = this.employes.filter(x => x.id !== c.id);
        this.succes = 'Employé supprimé.';
      },
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
