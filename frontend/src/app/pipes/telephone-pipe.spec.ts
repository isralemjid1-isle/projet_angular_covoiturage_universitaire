import { TelephonePipe } from './telephone-pipe';

describe('TelephonePipe', () => {
  const pipe = new TelephonePipe();

  it('formate un numéro à 8 chiffres', () => {
    expect(pipe.transform('22123456')).toBe('22 123 456');
  });

  it('laisse tel quel un numéro mal formé et gère les valeurs vides', () => {
    expect(pipe.transform('123')).toBe('123');
    expect(pipe.transform(null)).toBe('');
  });
});
