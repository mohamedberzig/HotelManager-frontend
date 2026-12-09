import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { TypeChambre } from '../model/type-chambre';

@Injectable({ providedIn: 'root' })
export class TypeChambreService {
  // Adresse de l'API Spring Boot du DS1 (server.port=8081)
  private apiUrl = 'http://localhost:8081/api/types-chambres';

  constructor(private http: HttpClient) {}

  getTypesChambres(): Observable<TypeChambre[]> {
    return this.http.get<TypeChambre[]>(this.apiUrl);
  }

  getTypeChambreById(id: number): Observable<TypeChambre> {
    return this.http.get<TypeChambre>(`${this.apiUrl}/${id}`);
  }

  addTypeChambre(typeChambre: TypeChambre): Observable<TypeChambre> {
    return this.http.post<TypeChambre>(this.apiUrl, typeChambre);
  }

  updateTypeChambre(id: number, typeChambre: TypeChambre): Observable<TypeChambre> {
    return this.http.put<TypeChambre>(`${this.apiUrl}/${id}`, typeChambre);
  }

  deleteTypeChambre(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
