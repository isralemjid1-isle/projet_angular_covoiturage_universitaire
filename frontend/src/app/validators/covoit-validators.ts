import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** La date doit être dans le futur (au moins `minutesMin` minutes après maintenant). */
export function dateFutureValidator(minutesMin = 0): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null; // "required" s'en charge
    const date = new Date(control.value);
    if (isNaN(date.getTime())) return { dateInvalide: true };
    const min = Date.now() + minutesMin * 60000;
    return date.getTime() >= min ? null : { dateFuture: { minutesMin } };
  };
}

/** Validateur de groupe : les deux champs ne doivent pas contenir la même ville. */
export function villesDifferentesValidator(champA = 'depart', champB = 'arrivee'): ValidatorFn {
  return (groupe: AbstractControl): ValidationErrors | null => {
    const a = String(groupe.get(champA)?.value ?? '').trim().toLowerCase();
    const b = String(groupe.get(champB)?.value ?? '').trim().toLowerCase();
    return a && b && a === b ? { villesIdentiques: true } : null;
  };
}

/** Le nombre demandé ne doit pas dépasser une limite dynamique (ex. places restantes). */
export function placesDisponiblesValidator(max: () => number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valeur = Number(control.value);
    if (!control.value && control.value !== 0) return null;
    const limite = max();
    return valeur > limite ? { placesInsuffisantes: { max: limite, demande: valeur } } : null;
  };
}

/** Validateur de groupe : confirmation du mot de passe. */
export function motsDePasseIdentiquesValidator(
  champ = 'motDePasse',
  confirmation = 'confirmation',
): ValidatorFn {
  return (groupe: AbstractControl): ValidationErrors | null => {
    const a = groupe.get(champ)?.value;
    const b = groupe.get(confirmation)?.value;
    return a && b && a !== b ? { motsDePasseDifferents: true } : null;
  };
}

/** Email universitaire : domaine se terminant par ".tn" ou contenant "univ". */
export function emailUniversitaireValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const email = String(control.value ?? '');
    if (!email.includes('@')) return null; // Validators.email s'en charge
    const domaine = email.split('@')[1].toLowerCase();
    return domaine.includes('univ') || domaine.endsWith('.tn') ? null : { emailUniversitaire: true };
  };
}

/** Numéro de téléphone tunisien : exactement 8 chiffres (les espaces sont ignorés). */
export function telephoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valeur = String(control.value ?? '').replace(/\s/g, '');
    if (!valeur) return null; // "required" s'en charge
    return /^[0-9]{8}$/.test(valeur) ? null : { telephone: true };
  };
}
