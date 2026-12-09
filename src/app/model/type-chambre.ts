// Correspond à l'entité Java TypeChambre (GET /api/types-chambres)
export interface TypeChambre {
  id?: number;
  nom: string;
  description?: string;
  prixNuit: number;
}
