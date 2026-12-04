import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, effect, input, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Reservation } from '../../models/reservation.model';
import { Trajet } from '../../models/trajet.model';
import { PrixPipe } from '../../pipes/prix-pipe';
import { TelephonePipe } from '../../pipes/telephone-pipe';
import { placesDisponiblesValidator } from '../../validators/covoit-validators';

/**
 * Ligne de réservation avec modification du nombre de places en ligne.
 * Communication par Signals : input() / output().
 */
@Component({
  selector: 'app-reservation-item',
  imports: [DatePipe, PrixPipe, TelephonePipe, RouterLink, ReactiveFormsModule],
  templateUrl: './reservation-item.html',
})
export class ReservationItem implements OnInit {
  readonly reservation = input.required<Reservation>();
  readonly trajet = input<Trajet | undefined>();
  /** Le passager (ou un admin) peut modifier / annuler. */
  readonly modifiable = input(true);

  readonly annuler = output<Reservation>();
  readonly changerPlaces = output<{ reservation: Reservation; nombrePlaces: number }>();

  protected edition = signal(false);

  /** Maximum = places restantes + places déjà prises par cette réservation. */
  protected maxPlaces = computed(
    () => (this.trajet()?.placesRestantes ?? 0) + this.reservation().nombrePlaces,
  );

  protected places = new FormControl(1, {
    nonNullable: true,
    validators: [Validators.required, Validators.min(1)],
  });

  constructor() {
    // Resynchronise le champ quand la réservation change
    effect(() => this.places.setValue(this.reservation().nombrePlaces));
  }

  ngOnInit() {
    // Ajouté ici (et pas à la création du FormControl) : les input() ne sont disponibles qu'à partir de ngOnInit
    this.places.addValidators(placesDisponiblesValidator(() => this.maxPlaces()));
    this.places.updateValueAndValidity();
  }

  valider() {
    if (this.places.invalid) return;
    this.changerPlaces.emit({ reservation: this.reservation(), nombrePlaces: this.places.value });
    this.edition.set(false);
  }

  annulerEdition() {
    this.places.setValue(this.reservation().nombrePlaces);
    this.edition.set(false);
  }
}
