import { Router } from 'express';

import { authenticate } from '../middleware/auth.middleware.js';

import {
    registerController,
    loginController,
    profilController
} from '../controller/auth.controller.js';

const router = Router();

router.post('/register', registerController);
router.post('/login', loginController);
router.get('/profil', authenticate, profilController)

export default router;