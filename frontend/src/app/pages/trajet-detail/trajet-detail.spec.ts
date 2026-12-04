import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Trajet } from '../../models/trajet.model';
import { AuthService } from '../../services/auth.service';
import { TrajetDetail } from './trajet-detail';

describe('TrajetDetail — ligne Contact', () => {
  let http: HttpTestingController;

  const trajet: Trajet = {
    id: 1,
    depart: 'Campus El Manar',
    arrivee: 'Ariana',
    dateDepart: '2099-12-15T08:00:00',
    places: 3,
    prix: 3,
    conducteur: 'Sarra',
    conducteurId: 2,
    placesRestantes: 2,
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'trajets/:id', component: TrajetDetail }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  /** Ouvre /trajets/1 (paramètre de route) et renvoie le texte de la ligne "Contact". */
  async function ligneContact(reponse: Trajet, connecte: boolean): Promise<HTMLElement> {
    if (connecte) {
      vi.spyOn(TestBed.inject(AuthService), 'estConnecte').mockReturnValue(true);
    }
    const harness = await RouterTestingHarness.create();
    // ngOnInit lit le paramètre :id puis lance les requêtes HTTP
    await harness.navigateByUrl('/trajets/1', TrajetDetail);

    http.expectOne('/api/trajets/1').flush(reponse);
    if (connecte) {
      http.expectOne((r) => r.url === '/api/reservations').flush([]);
    }
    await harness.fixture.whenStable();

    const dts = Array.from(harness.routeNativeElement!.querySelectorAll('dt'));
    const dt = dts.find((d) => d.textContent?.trim() === 'Contact');
    return dt!.nextElementSibling as HTMLElement;
  }

  it('invite un visiteur à se connecter pour voir le numéro', async () => {
    const dd = await ligneContact(trajet, false);
    expect(dd.textContent).toContain('Connectez-vous');
    expect(dd.querySelector('a.tel')).toBeNull();
  });

  it('affiche le nom et le numéro du conducteur à un utilisateur connecté', async () => {
    const dd = await ligneContact({ ...trajet, conducteurTelephone: '22123456' }, true);
    expect(dd.textContent).toContain('Sarra');
    const lien = dd.querySelector('a.tel') as HTMLAnchorElement;
    expect(lien.textContent?.trim()).toBe('📞 22 123 456');
    expect(lien.getAttribute('href')).toBe('tel:22123456');
  });
});
