import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FieldError } from '../../components/field-error/field-error';
import { ReservationItem } from '../../components/reservation-item/reservation-item';
import { StatutPlaces } from '../../directives/statut-places';
import { Reservation } from '../../models/reservation.model';
import { DateRelativePipe } from '../../pipes/date-relative-pipe';
import { PlacesPipe } from '../../pipes/places-pipe';
import { PrixPipe } from '../../pipes/prix-pipe';
import { TelephonePipe } from '../../pipes/telephone-pipe';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { ReservationService } from '../../services/reservation.service';
import { TrajetService } from '../../services/trajet.service';
import { placesDisponiblesValidator } from '../../validators/covoit-validators';

@Component({
  selector: 'app-trajet-detail',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    DatePipe,
    PrixPipe,
    TelephonePipe,
    PlacesPipe,
    DateRelativePipe,
    StatutPlaces,
    FieldError,
    ReservationItem,
  ],
  templateUrl: './trajet-detail.html',
})
export class TrajetDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private trajetService = inject(TrajetService);
  private reservationService = inject(ReservationService);
  private notifications = inject(NotificationService);
  protected auth = inject(AuthService);

  private trajetId = signal<number | null>(null);
  protected introuvable = signal(false);
  protected envoi = signal(false);

  /** Le trajet est lu dans l'état partagé du service : il se met à jour tout seul après une réservation. */
  protected trajet = computed(() =>
    this.trajetService.trajets().find((t) => t.id === this.trajetId()),
  );
  protected estConducteur = computed(() => this.trajet()?.conducteurId === this.auth.user()?.id);
  protected peutGerer = computed(() => !!this.trajet() && this.auth.peutGerer(this.trajet()!.conducteurId));
  protected reservations = computed(() =>
    this.reservationService.reservations().filter((r) => r.trajetId === this.trajetId()),
  );
  protected maReservation = computed(() =>
    this.reservations().find((r) => r.passagerId === this.auth.user()?.id),
  );
  protected estPasse = computed(() => {
    const t = this.trajet();
    return !!t && new Date(t.dateDepart).getTime() < Date.now();
  });

  protected form = this.fb.nonNullable.group({
    nombrePlaces: [
      1,
      [
        Validators.required,
        Validators.min(1),
        placesDisponiblesValidator(() => this.trajet()?.placesRestantes ?? 0),
      ],
    ],
  });

  ngOnInit() {
    // Paramètre de route ":id" (réagit aussi à une navigation /trajets/1 -> /trajets/2)
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      this.trajetId.set(id);
      this.introuvable.set(false);
      this.trajetService.obtenir(id).subscribe({
        error: () => this.introuvable.set(true),
      });
      if (this.auth.estConnecte()) {
        this.reservationService.charger(id).subscribe();
      }
    });
  }

  reserver() {
    const trajet = this.trajet();
    if (this.form.invalid || !trajet) {
      this.form.markAllAsTouched();
      return;
    }
    this.envoi.set(true);
    this.reservationService
      .creer({ trajetId: trajet.id, nombrePlaces: this.form.getRawValue().nombrePlaces })
      .subscribe({
        next: () => {
          this.notifications.succes('Réservation confirmée !');
          this.form.reset({ nombrePlaces: 1 });
          this.envoi.set(false);
        },
        error: () => this.envoi.set(false),
      });
  }

  changerPlaces(e: { reservation: Reservation; nombrePlaces: number }) {
    this.reservationService
      .modifier(e.reservation.id, { trajetId: e.reservation.trajetId, nombrePlaces: e.nombrePlaces })
      .subscribe(() => this.notifications.succes('Réservation modifiée'));
  }

  annulerReservation(r: Reservation) {
    if (!confirm('Annuler cette réservation ?')) return;
    this.reservationService
      .supprimer(r)
      .subscribe(() => this.notifications.succes('Réservation annulée'));
  }

  supprimerTrajet() {
    const t = this.trajet();
    if (!t || !confirm('Supprimer définitivement ce trajet et ses réservations ?')) return;
    this.trajetService.supprimer(t.id).subscribe(() => {
      this.notifications.succes('Trajet supprimé');
      this.router.navigate(['/trajets']);
    });
  }
}
