import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { getUserByIdController } from '../controller/auth.controller.js';

const router = Router();

// Route pour récupérer les informations d'un utilisateur par son ID
// GET /api/user/:id
// Protégée par authentification pour des raisons de sécurité
router.get('/:id', authenticate, getUserByIdController);

export default router;

