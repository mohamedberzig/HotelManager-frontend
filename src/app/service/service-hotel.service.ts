import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ServiceHotel } from '../model/service-hotel';

@Injectable({ providedIn: 'root' })
export class ServiceHotelService {
  // Adresse de l'API Spring Boot du DS1 (server.port=8081)
  private apiUrl = 'http://localhost:8081/api/services';

  constructor(private http: HttpClient) {}

  getServicesHotel(): Observable<ServiceHotel[]> {
    return this.http.get<ServiceHotel[]>(this.apiUrl);
  }

  getServiceHotelById(id: number): Observable<ServiceHotel> {
    return this.http.get<ServiceHotel>(`${this.apiUrl}/${id}`);
  }

  addServiceHotel(service: ServiceHotel): Observable<ServiceHotel> {
    return this.http.post<ServiceHotel>(this.apiUrl, service);
  }

  updateServiceHotel(id: number, service: ServiceHotel): Observable<ServiceHotel> {
    return this.http.put<ServiceHotel>(`${this.apiUrl}/${id}`, service);
  }

  deleteServiceHotel(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
