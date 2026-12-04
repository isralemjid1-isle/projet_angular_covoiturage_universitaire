import { FormControl, FormGroup } from '@angular/forms';
import {
  dateFutureValidator,
  emailUniversitaireValidator,
  motsDePasseIdentiquesValidator,
  placesDisponiblesValidator,
  telephoneValidator,
  villesDifferentesValidator,
} from './covoit-validators';

describe('Validateurs personnalisés', () => {
  it('dateFutureValidator refuse une date passée', () => {
    const v = dateFutureValidator();
    expect(v(new FormControl('2000-01-01T08:00'))).toEqual({ dateFuture: { minutesMin: 0 } });
    expect(v(new FormControl('2099-01-01T08:00'))).toBeNull();
    expect(v(new FormControl(''))).toBeNull();
    expect(v(new FormControl('n/importe quoi'))).toEqual({ dateInvalide: true });
  });

  it('villesDifferentesValidator compare sans tenir compte de la casse', () => {
    const groupe = new FormGroup(
      { depart: new FormControl('FST'), arrivee: new FormControl(' fst ') },
      { validators: villesDifferentesValidator() },
    );
    expect(groupe.hasError('villesIdentiques')).toBe(true);
    groupe.controls.arrivee.setValue('Ariana');
    expect(groupe.valid).toBe(true);
  });

  it('placesDisponiblesValidator utilise une limite dynamique', () => {
    let max = 2;
    const control = new FormControl(3, placesDisponiblesValidator(() => max));
    expect(control.errors).toEqual({ placesInsuffisantes: { max: 2, demande: 3 } });
    max = 3;
    control.updateValueAndValidity();
    expect(control.valid).toBe(true);
  });

  it('motsDePasseIdentiquesValidator', () => {
    const groupe = new FormGroup(
      { motDePasse: new FormControl('abcdef'), confirmation: new FormControl('abcdeg') },
      { validators: motsDePasseIdentiquesValidator() },
    );
    expect(groupe.hasError('motsDePasseDifferents')).toBe(true);
  });

  it('telephoneValidator exige exactement 8 chiffres', () => {
    const v = telephoneValidator();
    expect(v(new FormControl('22123456'))).toBeNull();
    expect(v(new FormControl('22 123 456'))).toBeNull();
    expect(v(new FormControl(''))).toBeNull();
    expect(v(new FormControl('2212345'))).toEqual({ telephone: true });
    expect(v(new FormControl('221234567'))).toEqual({ telephone: true });
    expect(v(new FormControl('22-12-34-56'))).toEqual({ telephone: true });
    expect(v(new FormControl('abcdefgh'))).toEqual({ telephone: true });
  });

  it('emailUniversitaireValidator', () => {
    const v = emailUniversitaireValidator();
    expect(v(new FormControl('sarra@univ.tn'))).toBeNull();
    expect(v(new FormControl('sarra@fst.utm.tn'))).toBeNull();
    expect(v(new FormControl('sarra@gmail.com'))).toEqual({ emailUniversitaire: true });
  });
});
