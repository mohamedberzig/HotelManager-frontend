import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Paiement } from '../../model/paiement';
import { PaiementService } from '../../service/paiement.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { SearchBar } from '../search-bar/search-bar';

@Component({
  selector: 'app-paiement-list',
  imports: [CommonModule, RouterLink, AlertMessage, SearchBar],
  templateUrl: './paiement-list.html'
})
export class PaiementList implements OnInit {
  paiements: Paiement[] = [];
  filtre = '';
  chargement = true;
  erreur: string | null = null;
  succes: string | null = null;

  constructor(private paiementService: PaiementService) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.chargement = true;
    this.paiementService.getPaiements().subscribe({
      next: data => {
        this.paiements = data;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.chargement = false;
      }
    });
  }

  get paiementsFiltres(): Paiement[] {
    return this.paiements.filter(p =>
      (p.reservation.client.nom + ' ' + p.reservation.client.prenom + ' ' + p.modePaiement).toLowerCase().includes(this.filtre)
    );
  }

  get total(): number {
    return this.paiementsFiltres.reduce((somme, p) => somme + p.montant, 0);
  }

  supprimer(paiement: Paiement): void {
    if (!confirm(`Supprimer le paiement de ${paiement.montant} TND ?`)) {
      return;
    }
    this.paiementService.deletePaiement(paiement.id!).subscribe({
      next: () => {
        this.paiements = this.paiements.filter(p => p.id !== paiement.id);
        this.succes = 'Paiement supprimé.';
      },
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
