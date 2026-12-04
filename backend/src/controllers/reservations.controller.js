import * as data from '../data/reservations.data.js';
import * as trajetsData from '../data/trajets.data.js';
import * as usersData from '../data/users.data.js';
import { peutModifier } from '../middleware/auth.js';

/**
 * Ajoute les numéros de téléphone utiles à une réservation :
 * le passager voit celui du conducteur, le conducteur celui du passager.
 * (Les réservations ne sont visibles que par le passager, le conducteur et les admins.)
 */
const avecTelephones = (r) => ({
  ...r,
  passagerTelephone: usersData.telephoneDe(r.passagerId),
  conducteurTelephone: usersData.telephoneDe(trajetsData.findById(r.trajetId)?.conducteurId),
});

function valider(body) {
  const erreurs = [];
  if (!Number.isInteger(body.trajetId)) {
    erreurs.push('trajetId doit être un entier');
  }
  if (!Number.isInteger(body.nombrePlaces) || body.nombrePlaces < 1) {
    erreurs.push('nombrePlaces doit être un entier supérieur ou égal à 1');
  }
  return erreurs;
}

// Vérifie que le trajet existe et qu'il reste assez de places.
// reservationId : réservation en cours de modification, exclue du calcul.
// Retourne un objet { status, message } en cas de problème, sinon null.
function verifierTrajet(body, user, reservationId = null) {
  const trajet = trajetsData.findById(body.trajetId);
  if (!trajet) {
    return { status: 404, message: 'Trajet introuvable' };
  }
  if (trajet.conducteurId === user.id) {
    return { status: 400, message: 'Vous ne pouvez pas réserver votre propre trajet' };
  }
  const restantes = Math.max(0, trajet.places - data.placesReservees(trajet.id, reservationId));
  if (body.nombrePlaces > restantes) {
    return {
      status: 400,
      message: `Il ne reste que ${restantes} place(s) sur ce trajet`,
    };
  }
  return null;
}

/** Un administrateur voit tout, un étudiant ses réservations + celles faites sur ses trajets. */
export const getAll = (req, res) => {
  let reservations = data.findAll();
  if (req.user.role !== 'admin') {
    const mesTrajets = new Set(
      trajetsData
        .findAll()
        .filter((t) => t.conducteurId === req.user.id)
        .map((t) => t.id),
    );
    reservations = reservations.filter(
      (r) => r.passagerId === req.user.id || mesTrajets.has(r.trajetId),
    );
  }
  if (req.query.trajetId) {
    reservations = reservations.filter((r) => r.trajetId === Number(req.query.trajetId));
  }
  res.json(reservations.map(avecTelephones));
};

export const getOne = (req, res) => {
  const reservation = data.findById(Number(req.params.id));
  if (!reservation) {
    return res.status(404).json({ message: 'Réservation introuvable' });
  }
  const trajet = trajetsData.findById(reservation.trajetId);
  if (
    !peutModifier(req.user, reservation.passagerId) &&
    trajet?.conducteurId !== req.user.id
  ) {
    return res.status(403).json({ message: 'Accès refusé' });
  }
  res.json(avecTelephones(reservation));
};

export const createReservation = (req, res) => {
  const erreurs = valider(req.body);
  if (erreurs.length > 0) {
    return res.status(400).json({ erreurs });
  }
  const probleme = verifierTrajet(req.body, req.user);
  if (probleme) {
    return res.status(probleme.status).json({ message: probleme.message });
  }
  const { trajetId, nombrePlaces } = req.body;
  const reservation = data.create({
    trajetId,
    passager: req.user.nom,
    passagerId: req.user.id,
    nombrePlaces,
  });
  res.status(201).json(avecTelephones(reservation));
};

export const updateReservation = (req, res) => {
  const id = Number(req.params.id);
  const existante = data.findById(id);
  if (!existante) {
    return res.status(404).json({ message: 'Réservation introuvable' });
  }
  if (!peutModifier(req.user, existante.passagerId)) {
    return res.status(403).json({ message: 'Seul le passager ou un administrateur peut modifier cette réservation' });
  }
  const erreurs = valider(req.body);
  if (erreurs.length > 0) {
    return res.status(400).json({ erreurs });
  }
  const probleme = verifierTrajet(req.body, req.user, id);
  if (probleme) {
    return res.status(probleme.status).json({ message: probleme.message });
  }
  const { trajetId, nombrePlaces } = req.body;
  res.json(avecTelephones(data.update(id, { trajetId, nombrePlaces })));
};

export const deleteReservation = (req, res) => {
  const id = Number(req.params.id);
  const existante = data.findById(id);
  if (!existante) {
    return res.status(404).json({ message: 'Réservation introuvable' });
  }
  if (!peutModifier(req.user, existante.passagerId)) {
    return res.status(403).json({ message: 'Seul le passager ou un administrateur peut annuler cette réservation' });
  }
  data.remove(id);
  res.status(204).send();
};
