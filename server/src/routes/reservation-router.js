import { Router } from 'express';
import { getAll, create, remove } from '../controllers/reservation-controller.js';
import { authenticate } from '../middleware/auth-middleware.js';

const router = Router();

router.get('/', authenticate, getAll);
router.post('/', authenticate, create);
router.delete('/:id', authenticate, remove);

export default router;
