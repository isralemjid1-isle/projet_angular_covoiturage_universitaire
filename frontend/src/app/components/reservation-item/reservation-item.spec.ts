import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Reservation } from '../../models/reservation.model';
import { Trajet } from '../../models/trajet.model';
import { ReservationItem } from './reservation-item';

describe('ReservationItem', () => {
  let fixture: ComponentFixture<ReservationItem>;
  let element: HTMLElement;

  const reservation: Reservation = {
    id: 5,
    trajetId: 1,
    passager: 'Mehdi',
    passagerId: 5,
    nombrePlaces: 1,
    dateReservation: '2026-12-01T10:00:00.000Z',
    passagerTelephone: '29876543',
    conducteurTelephone: '22123456',
  };
  const trajet: Trajet = {
    id: 1,
    depart: 'FST',
    arrivee: 'Ariana',
    dateDepart: '2099-12-15T08:00:00',
    places: 3,
    prix: 4,
    conducteur: 'Sarra',
    conducteurId: 2,
    placesRestantes: 1,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReservationItem],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(ReservationItem);
    fixture.componentRef.setInput('reservation', reservation);
    fixture.componentRef.setInput('trajet', trajet);
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it('affiche le trajet et le prix total', () => {
    expect(element.textContent).toContain('FST → Ariana');
    expect(element.textContent).toContain('4,000 DT');
  });

  it('affiche les numéros du conducteur et du passager avec un lien tel:', () => {
    const liens = Array.from(element.querySelectorAll<HTMLAnchorElement>('a.tel'));
    expect(liens.map((a) => a.textContent?.trim())).toEqual(['📞 22 123 456', '📞 29 876 543']);
    expect(liens[0].getAttribute('href')).toBe('tel:22123456');
  });

  it('émet (annuler) avec la réservation', () => {
    let emise: Reservation | undefined;
    fixture.componentInstance.annuler.subscribe((r) => (emise = r));
    (element.querySelector('.btn-danger') as HTMLButtonElement).click();
    expect(emise).toEqual(reservation);
  });

  it('émet (changerPlaces) après modification valide', async () => {
    let evenement: { nombrePlaces: number } | undefined;
    fixture.componentInstance.changerPlaces.subscribe((e) => (evenement = e));

    (element.querySelector('.btn-ghost') as HTMLButtonElement).click();
    await fixture.whenStable();

    const input = element.querySelector('input') as HTMLInputElement;
    input.value = '2'; // 1 place restante + 1 déjà réservée = 2 maximum
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    (element.querySelector('.btn-primary') as HTMLButtonElement).click();

    expect(evenement?.nombrePlaces).toBe(2);
  });

  it('bloque la validation au-delà des places disponibles', async () => {
    (element.querySelector('.btn-ghost') as HTMLButtonElement).click();
    await fixture.whenStable();

    const input = element.querySelector('input') as HTMLInputElement;
    input.value = '5';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect((element.querySelector('.btn-primary') as HTMLButtonElement).disabled).toBe(true);
    expect(element.textContent).toContain('Maximum 2 place(s)');
  });
});
