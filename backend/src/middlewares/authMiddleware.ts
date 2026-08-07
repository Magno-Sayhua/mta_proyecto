import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface TokenPayload {
  id: number;
  email: string;
  role: string;
}

// Extendemos la interfaz Request para adjuntar el usuario
export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}

export const verifyToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Acceso denegado: Token no proporcionado' });
  }

  try {
    const secret = process.env.JWT_SECRET || 'mi_clave_secreta';
    const verified = jwt.verify(token, secret) as TokenPayload;
    req.user = verified; // Guardamos los datos del token en la petición
    next();
  } catch (error) {
    res.status(403).json({ error: 'Token inválido o expirado' });
  }
};

// 🛡️ Middleware para verificar si es Admin
export const requireAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Acceso denegado: Requiere permisos de Administrador' });
  }
  next();
};