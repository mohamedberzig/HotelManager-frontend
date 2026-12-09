import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

// Barre de recherche réutilisée dans les listes.
// Two-way binding [(ngModel)] sur le texte saisi, puis @Output pour prévenir le parent.
@Component({
  selector: 'app-search-bar',
  imports: [FormsModule],
  templateUrl: './search-bar.html'
})
export class SearchBar {
  @Input() placeholder = 'Rechercher...';
  @Output() search = new EventEmitter<string>();

  terme = '';

  onChange(): void {
    this.search.emit(this.terme.trim().toLowerCase());
  }

  effacer(): void {
    this.terme = '';
    this.onChange();
  }
}
