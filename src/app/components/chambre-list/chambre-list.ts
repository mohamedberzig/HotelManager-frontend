import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Chambre, STATUTS_CHAMBRE } from '../../model/chambre';
import { ChambreService } from '../../service/chambre.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { SearchBar } from '../search-bar/search-bar';
import { StatusBadge } from '../status-badge/status-badge';
import { StatutLabelPipe } from '../../pipes/statut-label.pipe';

@Component({
  selector: 'app-chambre-list',
  imports: [CommonModule, FormsModule, RouterLink, AlertMessage, SearchBar, StatusBadge, StatutLabelPipe],
  templateUrl: './chambre-list.html'
})
export class ChambreList implements OnInit {
  chambres: Chambre[] = [];
  statuts = STATUTS_CHAMBRE;
  filtre = '';
  statutFiltre = '';            // lié au <select> avec [(ngModel)]
  chargement = true;
  erreur: string | null = null;
  succes: string | null = null;

  // Recherche des chambres disponibles entre deux dates (GET /api/chambres/disponibles)
  dateDebut = '';               // liés aux champs date avec [(ngModel)]
  dateFin = '';
  modeDisponibilite = false;

  constructor(private chambreService: ChambreService) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.chargement = true;
    this.modeDisponibilite = false;
    this.chambreService.getChambres().subscribe({
      next: data => {
        this.chambres = data;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.chargement = false;
      }
    });
  }

  get chambresFiltrees(): Chambre[] {
    return this.chambres.filter(c =>
      (c.numero + ' ' + c.typeChambre?.nom).toLowerCase().includes(this.filtre) &&
      (this.statutFiltre === '' || c.statut === this.statutFiltre)
    );
  }

  rechercherDisponibles(): void {
    if (!this.dateDebut || !this.dateFin) {
      this.erreur = 'Choisissez une date d\'arrivée et une date de départ.';
      return;
    }
    if (this.dateFin <= this.dateDebut) {
      this.erreur = 'La date de départ doit être après la date d\'arrivée.';
      return;
    }
    this.erreur = null;
    this.chargement = true;
    this.chambreService.getChambresDisponibles(this.dateDebut, this.dateFin).subscribe({
      next: data => {
        this.chambres = data;
        this.modeDisponibilite = true;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.chargement = false;
      }
    });
  }

  reinitialiser(): void {
    this.dateDebut = '';
    this.dateFin = '';
    this.charger();
  }

  supprimer(chambre: Chambre): void {
    if (!confirm(`Supprimer la chambre N° ${chambre.numero} ?`)) {
      return;
    }
    this.chambreService.deleteChambre(chambre.id!).subscribe({
      next: () => {
        this.chambres = this.chambres.filter(c => c.id !== chambre.id);
        this.succes = `Chambre N° ${chambre.numero} supprimée.`;
      },
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
