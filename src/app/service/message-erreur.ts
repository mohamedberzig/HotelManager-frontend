import { HttpErrorResponse } from '@angular/common/http';

// Transforme une erreur HTTP en message compréhensible pour l'utilisateur.
// Utilisée dans la partie error: de chaque subscribe (exigence 8 du DS2).
export function messageErreur(err: HttpErrorResponse): string {
  // Le backend ne répond pas (Spring Boot arrêté)
  if (err.status === 0) {
    return 'Serveur indisponible : vérifiez que le backend Spring Boot est démarré (port 8081).';
  }
  // Message envoyé par le backend, ex. { "status": 409, "message": "Email déjà utilisé" }
  if (typeof err.error?.message === 'string') {
    return err.error.message;
  }
  if (err.status === 404) {
    return 'Ressource introuvable.';
  }
  if (err.status === 400) {
    return 'Données invalides.';
  }
  if (err.status === 409) {
    return 'Opération impossible : conflit avec des données existantes.';
  }
  return 'Erreur du serveur (code ' + err.status + ').';
}
