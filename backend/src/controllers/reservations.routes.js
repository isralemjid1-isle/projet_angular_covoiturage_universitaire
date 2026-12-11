import { Router } from 'express';
import {
  getAll,
  getOne,
  createReservation,
  updateReservation,
  deleteReservation,
} from '../controllers/reservations.controller.js';

const router = Router();

router.get('/', getAll);
router.get('/:id', getOne);
router.post('/', createReservation);
router.put('/:id', updateReservation);
router.delete('/:id', deleteReservation);

export default router;