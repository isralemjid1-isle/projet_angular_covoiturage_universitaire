import * as data from '../data/trajets.data.js';
import * as reservationsData from '../data/reservations.data.js';
import * as usersData from '../data/users.data.js';
import { peutModifier } from '../middleware/auth.js';

function valider(body) {
  const erreurs = [];
  if (!body.depart || typeof body.depart !== 'string') {
    erreurs.push('depart est requis');
  }
  if (!body.arrivee || typeof body.arrivee !== 'string') {
    erreurs.push('arrivee est requis');
  }
  if (
    typeof body.depart === 'string' &&
    typeof body.arrivee === 'string' &&
    body.depart.trim().toLowerCase() === body.arrivee.trim().toLowerCase()
  ) {
    erreurs.push("arrivee doit être différente de depart");
  }
  if (!body.dateDepart || isNaN(Date.parse(body.dateDepart))) {
    erreurs.push('dateDepart doit être une date valide');
  }
  if (!Number.isInteger(body.places) || body.places < 1 || body.places > 8) {
    erreurs.push('places doit être un entier entre 1 et 8');
  }
  if (typeof body.prix !== 'number' || body.prix < 0) {
    erreurs.push('prix doit être un nombre positif');
  }
  return erreurs;
}

/**
 * Ajoute les champs calculés d'un trajet :
 * - placesRestantes, à partir des réservations ;
 * - conducteurTelephone, uniquement si l'utilisateur est connecté (le numéro n'est pas public).
 */
const enrichir = (req) => (trajet) => ({
  ...trajet,
  placesRestantes: Math.max(0, trajet.places - reservationsData.placesReservees(trajet.id)),
  ...(req.user && { conducteurTelephone: usersData.telephoneDe(trajet.conducteurId) }),
});

export const getAll = (req, res) => {
  let trajets = data.findAll();
  const { depart, arrivee } = req.query;
  if (depart) {
    trajets = trajets.filter((t) => t.depart.toLowerCase().includes(String(depart).toLowerCase()));
  }
  if (arrivee) {
    trajets = trajets.filter((t) =>
      t.arrivee.toLowerCase().includes(String(arrivee).toLowerCase()),
    );
  }
  res.json(trajets.map(enrichir(req)));
};

export const getOne = (req, res) => {
  const trajet = data.findById(Number(req.params.id));
  if (!trajet) {
    return res.status(404).json({ message: 'Trajet introuvable' });
  }
  res.json(enrichir(req)(trajet));
};

export const createTrajet = (req, res) => {
  const erreurs = valider(req.body);
  if (erreurs.length > 0) {
    return res.status(400).json({ erreurs });
  }
  const { depart, arrivee, dateDepart, places, prix } = req.body;
  const trajet = data.create({
    depart: depart.trim(),
    arrivee: arrivee.trim(),
    dateDepart,
    places,
    prix,
    conducteur: req.user.nom,
    conducteurId: req.user.id,
  });
  res.status(201).json(enrichir(req)(trajet));
};

export const updateTrajet = (req, res) => {
  const id = Number(req.params.id);
  const existant = data.findById(id);
  if (!existant) {
    return res.status(404).json({ message: 'Trajet introuvable' });
  }
  if (!peutModifier(req.user, existant.conducteurId)) {
    return res.status(403).json({ message: 'Seul le conducteur ou un administrateur peut modifier ce trajet' });
  }
  const erreurs = valider(req.body);
  if (erreurs.length > 0) {
    return res.status(400).json({ erreurs });
  }
  const reservees = reservationsData.placesReservees(id);
  if (req.body.places < reservees) {
    return res.status(400).json({
      message: `Impossible de descendre sous ${reservees} place(s) : elles sont déjà réservées`,
    });
  }
  const { depart, arrivee, dateDepart, places, prix } = req.body;
  const trajet = data.update(id, {
    depart: depart.trim(),
    arrivee: arrivee.trim(),
    dateDepart,
    places,
    prix,
  });
  res.json(enrichir(req)(trajet));
};

export const deleteTrajet = (req, res) => {
  const id = Number(req.params.id);
  const existant = data.findById(id);
  if (!existant) {
    return res.status(404).json({ message: 'Trajet introuvable' });
  }
  if (!peutModifier(req.user, existant.conducteurId)) {
    return res.status(403).json({ message: 'Seul le conducteur ou un administrateur peut supprimer ce trajet' });
  }
  data.remove(id);
  reservationsData.removeByTrajet(id);
  res.status(204).send();
};
