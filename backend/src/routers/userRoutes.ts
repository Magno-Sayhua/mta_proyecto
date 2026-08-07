import { Router, Request, Response } from 'express';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { verifyToken, requireAdmin, AuthenticatedRequest } from '../middlewares/authMiddleware.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'mi_clave_secreta';

// 1. Obtener todos los usuarios (GET /api/users)
router.get('/', async (_req: Request, res: Response) => {
  try {
    const allUsers = await db
      .select({ id: users.id, name: users.name, email: users.email, role: users.role })
      .from(users);
    res.json(allUsers);
  } catch (_error) {
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
});

// 2. Registrar usuario (POST /api/users) - Se puede agregar requireAdmin si solo admins crean cuentas
router.post('/', async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await db
      .insert(users)
      .values({ name, email, password: hashedPassword, role: 'user' })
      .returning({ id: users.id, name: users.name, email: users.email, role: users.role });

    res.status(201).json(newUser[0]);
  } catch (_error) {
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
});

// 3. Login de usuario (POST /api/users/login)
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  try {
    const foundUsers = await db.select().from(users).where(eq(users.email, email));
    if (foundUsers.length === 0) {
      return res.status(400).json({ error: 'Usuario no encontrado' });
    }

    const user = foundUsers[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Contraseña incorrecta' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Agregamos 'id' a la respuesta para que el frontend sepa quién es el usuario logueado
    res.json({ token, role: user.role, name: user.name, id: user.id });
  } catch (_error) {
    res.status(500).json({ error: 'Error en el inicio de sesión' });
  }
});

// 4. Actualizar usuario (PUT /api/users/:id)
// Usamos AuthenticatedRequest para leer req.user
router.put('/:id', verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  const idToUpdate = Number(req.params.id);
  const { name, email } = req.body;

  // CONTROL DE PERMISOS:
  // Si NO es admin Y tampoco coincide con el ID que intenta editar, denegamos el acceso.
  if (req.user?.role !== 'admin' && req.user?.id !== idToUpdate) {
    return res.status(403).json({ error: 'Acceso denegado: Solo puedes editar tu propio perfil' });
  }

  try {
    const updatedUsers = await db
      .update(users)
      .set({ name, email })
      .where(eq(users.id, idToUpdate))
      .returning({ id: users.id, name: users.name, email: users.email, role: users.role });

    if (updatedUsers.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json({ message: 'Usuario actualizado correctamente', user: updatedUsers[0] });
  } catch (_error) {
    res.status(500).json({ error: 'Error al actualizar usuario' });
  }
});

// 5. Eliminar usuario (DELETE /api/users/:id) - SOLO ADMINS
router.delete('/:id', verifyToken, requireAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  try {
    const deletedUsers = await db.delete(users).where(eq(users.id, id)).returning();
    if (deletedUsers.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json({ message: 'Usuario eliminado correctamente' });
  } catch (_error) {
    res.status(500).json({ error: 'Error al eliminar usuario' });
  }
});

export default router;