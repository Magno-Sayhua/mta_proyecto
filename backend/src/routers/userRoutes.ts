import { Router } from 'express';
import { getUsers, registerUser, loginUser, deleteUser } from '../controllers/userController';
import { verifyToken, requireAdmin } from '../middlewares/authMiddleware';

const router = Router();

router.get('/', getUsers);
router.post('/', registerUser);
router.post('/login', loginUser);

// 🔒 Esta ruta AHORA requiere Token Y además ser Admin:
router.delete('/:id', verifyToken, requireAdmin, deleteUser);

export default router;