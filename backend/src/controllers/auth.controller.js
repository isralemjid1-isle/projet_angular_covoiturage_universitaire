import * as users from '../data/users.data.js';
import { signerToken } from '../middleware/auth.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEPHONE_REGEX = /^\d{8}$/;

const reponseAuth = (user) => ({ token: signerToken(user), user: users.publicUser(user) });

export const login = (req, res) => {
  const { email, motDePasse } = req.body;
  if (!email || !motDePasse) {
    return res.status(400).json({ erreurs: ['email et motDePasse sont requis'] });
  }
  const user = users.findByEmail(email);
  if (!user || !users.verifierMotDePasse(user, motDePasse)) {
    return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
  }
  res.json(reponseAuth(user));
};

export const register = (req, res) => {
  const { nom, email, telephone, motDePasse } = req.body;
  const erreurs = [];
  if (!nom || typeof nom !== 'string' || nom.trim().length < 2) {
    erreurs.push('nom doit contenir au moins 2 caractères');
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    erreurs.push('email invalide');
  }
  if (typeof telephone !== 'string' || !TELEPHONE_REGEX.test(telephone)) {
    erreurs.push('telephone doit contenir exactement 8 chiffres');
  }
  if (!motDePasse || typeof motDePasse !== 'string' || motDePasse.length < 6) {
    erreurs.push('motDePasse doit contenir au moins 6 caractères');
  }
  if (erreurs.length > 0) {
    return res.status(400).json({ erreurs });
  }
  if (users.findByEmail(email)) {
    return res.status(409).json({ message: 'Un compte existe déjà avec cet email' });
  }
  const user = users.create({ nom: nom.trim(), email, telephone, motDePasse });
  res.status(201).json(reponseAuth(user));
};

export const me = (req, res) => {
  const user = users.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'Utilisateur introuvable' });
  }
  res.json(users.publicUser(user));
};
