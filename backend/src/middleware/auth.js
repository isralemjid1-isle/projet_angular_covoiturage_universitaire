import jwt from 'jsonwebtoken';
import * as users from '../data/users.data.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-a-changer';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '2h';

export const signerToken = (user) =>
  jwt.sign({ sub: user.id, nom: user.nom, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

/** Exige un en-tête "Authorization: Bearer <token>" valide. */
export const authentifier = (req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentification requise' });
  }
  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Token invalide ou expiré' });
  }
  // Le token doit correspondre à un utilisateur qui existe encore, avec le même email.
  // Sans cette vérification, après un redémarrage (données en mémoire), un ancien token
  // pourrait désigner un autre utilisateur qui aurait reçu le même id.
  const user = users.findById(payload.sub);
  if (!user || user.email !== payload.email) {
    return res.status(401).json({ message: 'Session invalide, veuillez vous reconnecter' });
  }
  req.user = { id: user.id, nom: user.nom, email: user.email, role: user.role };
  next();
};

/**
 * Authentification facultative (routes publiques) : si un token valide est fourni,
 * req.user est renseigné ; sinon la requête continue en visiteur, sans erreur.
 */
export const authentifierOptionnel = (req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) return next();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = users.findById(payload.sub);
    if (user && user.email === payload.email) {
      req.user = { id: user.id, nom: user.nom, email: user.email, role: user.role };
    }
  } catch {
    // token invalide ou expiré : on continue comme un visiteur
  }
  next();
};

/** Exige l'un des rôles donnés (à placer après authentifier). */
export const autoriser =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ message: 'Accès refusé' });
    }
    next();
  };

/** Propriétaire de la ressource ou administrateur. */
export const peutModifier = (user, proprietaireId) =>
  user.role === 'admin' || user.id === proprietaireId;
