import { Router } from 'express';
import {
  getAll,
  getOne,
  createTrajet,
  updateTrajet,
  deleteTrajet,
} from '../controllers/trajets.controller.js';
import { authentifier, authentifierOptionnel } from '../middleware/auth.js';

const router = Router();

// Lecture publique (le téléphone du conducteur n'est ajouté que pour un utilisateur connecté),
// écriture réservée aux utilisateurs connectés
router.get('/', authentifierOptionnel, getAll);
router.get('/:id', authentifierOptionnel, getOne);
router.post('/', authentifier, createTrajet);
router.put('/:id', authentifier, updateTrajet);
router.delete('/:id', authentifier, deleteTrajet);

export default router;
