import { Pipe, PipeTransform } from '@angular/core';

/** Formate un numéro à 8 chiffres : "22123456" -> "22 123 456". */
@Pipe({ name: 'telephone' })
export class TelephonePipe implements PipeTransform {
  transform(valeur: string | null | undefined): string {
    if (!valeur) return '';
    const chiffres = valeur.replace(/\D/g, '');
    if (chiffres.length !== 8) return valeur;
    return `${chiffres.slice(0, 2)} ${chiffres.slice(2, 5)} ${chiffres.slice(5)}`;
  }
}
