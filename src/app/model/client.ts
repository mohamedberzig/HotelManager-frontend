// Correspond à l'entité Java Client
export interface Client {
  id?: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
}
