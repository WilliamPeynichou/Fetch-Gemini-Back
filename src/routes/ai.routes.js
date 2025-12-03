import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { 
    askGeminiController, 
    generateUserHoroscopeController,
    generateDailyHoroscopeController,
    generateAstroProfileController
} from '../controller/ai.controller.js';
import { moodTipController } from '../controller/tipsMood.controller.js';

const router = Router();

// Route protégée : il faut être connecté pour utiliser l'IA
router.post('/ask', authenticate, askGeminiController);

// Route pour générer l'horoscope du jour (texte libre de 400 mots)
// GET /api/ai/horoscope/daily
router.get('/horoscope/daily', authenticate, generateDailyHoroscopeController);

// Route pour générer le profil astrologique détaillé (JSON avec positions planétaires)
// GET /api/ai/horoscope/profile
router.get('/horoscope/profile', authenticate, generateAstroProfileController);

// Route pour générer les deux types d'horoscope (compatibilité)
// GET /api/ai/horoscope
router.get('/horoscope', authenticate, generateUserHoroscopeController);

// Route pour générer des conseils de mood basés sur l'horoscope du jour
// POST /api/ai/mood-tips
router.post('/mood-tips', authenticate, moodTipController);

export default router;

