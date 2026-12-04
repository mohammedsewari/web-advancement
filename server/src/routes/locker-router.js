import { Router } from 'express';
import { getAll, getOne, create, update, remove } from '../controllers/locker-controller.js';
import { authenticate, authorizeAdmin } from '../middleware/auth-middleware.js';

const router = Router();

router.get('/', getAll);
router.get('/:id', getOne);
router.post('/', authenticate, authorizeAdmin, create);
router.put('/:id', authenticate, authorizeAdmin, update);
router.delete('/:id', authenticate, authorizeAdmin, remove);

export default router;
