import { Router } from 'express';
import { createUser, loginUser, getUsers, deleteUser } from '../controllers/userController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js'; // <--- Importamos el middleware

const router = Router();

router.get('/', getUsers);
router.post('/', createUser);
router.post('/login', loginUser);

// Protegemos la ruta DELETE para que requiera estar autenticado
router.delete('/:id', authenticateToken, deleteUser); 

export default router;