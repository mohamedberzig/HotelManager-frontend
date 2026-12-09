import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { TypeChambre } from '../../model/type-chambre';
import { TypeChambreService } from '../../service/type-chambre.service';
import { messageErreur } from '../../service/message-erreur';
import { AlertMessage } from '../alert-message/alert-message';
import { SearchBar } from '../search-bar/search-bar';

@Component({
  selector: 'app-type-chambre-list',
  imports: [CommonModule, RouterLink, AlertMessage, SearchBar],
  templateUrl: './type-chambre-list.html'
})
export class TypeChambreList implements OnInit {
  types: TypeChambre[] = [];
  filtre = '';
  chargement = true;
  erreur: string | null = null;
  succes: string | null = null;

  constructor(private typeChambreService: TypeChambreService) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.chargement = true;
    this.typeChambreService.getTypesChambres().subscribe({
      next: data => {
        this.types = data;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = messageErreur(err);
        this.chargement = false;
      }
    });
  }

  get typesFiltres(): TypeChambre[] {
    return this.types.filter(t => t.nom.toLowerCase().includes(this.filtre));
  }

  supprimer(type: TypeChambre): void {
    if (!confirm(`Supprimer le type "${type.nom}" ?`)) {
      return;
    }
    this.typeChambreService.deleteTypeChambre(type.id!).subscribe({
      // La ligne n'est retirée de la liste qu'après la confirmation du backend
      next: () => {
        this.types = this.types.filter(t => t.id !== type.id);
        this.succes = `Type "${type.nom}" supprimé.`;
      },
      error: (err: HttpErrorResponse) => this.erreur = messageErreur(err)
    });
  }
}
