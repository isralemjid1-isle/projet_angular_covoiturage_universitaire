import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

const MESSAGES: Record<string, (e: any) => string> = {
  required: () => 'Ce champ est obligatoire',
  email: () => 'Adresse email invalide',
  minlength: (e) => `Au moins ${e.requiredLength} caractères`,
  maxlength: (e) => `Au plus ${e.requiredLength} caractères`,
  min: (e) => `La valeur minimale est ${e.min}`,
  max: (e) => `La valeur maximale est ${e.max}`,
  dateFuture: () => 'La date doit être dans le futur',
  dateInvalide: () => 'Date invalide',
  placesInsuffisantes: (e) => `Il ne reste que ${e.max} place(s)`,
  telephone: () => 'Le numéro doit contenir exactement 8 chiffres',
  emailUniversitaire: () => 'Utilisez votre email universitaire (ex. nom@univ.tn)',
};

/** Affiche le premier message d'erreur d'un champ dès qu'il a été touché. */
@Component({
  selector: 'app-field-error',
  // Eager : l'état du formulaire (touched, errors) n'est pas un Signal
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    @if (message(); as m) {
      <div class="erreur small" role="alert">{{ m }}</div>
    }
  `,
})
export class FieldError {
  readonly control = input.required<AbstractControl | null>();

  // Méthode appelée par le template : réévaluée à chaque détection de changement
  message(): string | null {
    const c = this.control();
    if (!c || !c.errors || !(c.touched || c.dirty)) return null;
    const [cle, valeur] = Object.entries(c.errors)[0];
    return MESSAGES[cle]?.(valeur) ?? 'Valeur invalide';
  }
}
