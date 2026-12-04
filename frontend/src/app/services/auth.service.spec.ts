import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthResponse } from '../models/user.model';
import { AuthService, expirationToken } from './auth.service';

/** Fabrique un faux JWT (non signé) avec la date d'expiration donnée (en secondes). */
const fauxToken = (exp: number) => `xxx.${btoa(JSON.stringify({ exp }))}.yyy`;

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  const reponse: AuthResponse = {
    token: fauxToken(Math.floor(Date.now() / 1000) + 3600),
    user: { id: 1, nom: 'Admin', email: 'admin@univ.tn', telephone: '71000000', role: 'admin' },
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it("n'est pas connecté au départ", () => {
    expect(service.estConnecte()).toBe(false);
    expect(service.user()).toBeNull();
  });

  it('login() met à jour les signals et le localStorage', () => {
    service.login({ email: 'admin@univ.tn', motDePasse: 'admin123' }).subscribe();
    http.expectOne('/api/auth/login').flush(reponse);

    expect(service.estConnecte()).toBe(true);
    expect(service.estAdmin()).toBe(true);
    expect(service.token()).toBe(reponse.token);
    expect(localStorage.getItem('covoit.session')).toContain('admin@univ.tn');
  });

  it('logout() vide la session', () => {
    service.login({ email: 'admin@univ.tn', motDePasse: 'admin123' }).subscribe();
    http.expectOne('/api/auth/login').flush(reponse);

    service.logout(false);
    expect(service.estConnecte()).toBe(false);
    expect(localStorage.getItem('covoit.session')).toBeNull();
  });

  it('peutGerer() : propriétaire ou admin', () => {
    service.login({ email: 'admin@univ.tn', motDePasse: 'admin123' }).subscribe();
    http.expectOne('/api/auth/login').flush({ ...reponse, user: { ...reponse.user, role: 'etudiant' } });

    expect(service.peutGerer(1)).toBe(true);
    expect(service.peutGerer(99)).toBe(false);
  });

  it('expirationToken() lit le champ exp du JWT', () => {
    expect(expirationToken(fauxToken(1000))).toBe(1_000_000);
    expect(expirationToken('pas-un-jwt')).toBeNull();
  });
});
