export interface Reservation {
  id: number;
  trajetId: number;
  passager: string;
  passagerId: number;
  nombrePlaces: number;
  dateReservation: string;
  /** Ajouté par l'API : visible par le conducteur du trajet */
  passagerTelephone?: string | null;
  /** Ajouté par l'API : visible par le passager */
  conducteurTelephone?: string | null;
}

export type ReservationInput = Pick<Reservation, 'trajetId' | 'nombrePlaces'>;
