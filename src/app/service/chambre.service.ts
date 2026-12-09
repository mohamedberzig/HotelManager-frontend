import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Chambre } from '../model/chambre';

@Injectable({ providedIn: 'root' })
export class ChambreService {
  // Adresse de l'API Spring Boot du DS1 (server.port=8081)
  private apiUrl = 'http://localhost:8081/api/chambres';

  constructor(private http: HttpClient) {}

  getChambres(): Observable<Chambre[]> {
    return this.http.get<Chambre[]>(this.apiUrl);
  }

  getChambreById(id: number): Observable<Chambre> {
    return this.http.get<Chambre>(`${this.apiUrl}/${id}`);
  }

  addChambre(chambre: Chambre): Observable<Chambre> {
    return this.http.post<Chambre>(this.apiUrl, chambre);
  }

  updateChambre(id: number, chambre: Chambre): Observable<Chambre> {
    return this.http.put<Chambre>(`${this.apiUrl}/${id}`, chambre);
  }

  deleteChambre(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // GET /api/chambres/disponibles?dateDebut=...&dateFin=...
  getChambresDisponibles(dateDebut: string, dateFin: string): Observable<Chambre[]> {
    return this.http.get<Chambre[]>(`${this.apiUrl}/disponibles?dateDebut=${dateDebut}&dateFin=${dateFin}`);
  }
}
