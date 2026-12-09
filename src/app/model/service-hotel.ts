// Correspond à l'entité Java ServiceHotel (GET /api/services)
export interface ServiceHotel {
  id?: number;
  nom: string;
  description?: string;
  prix: number;
}
