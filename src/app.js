import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from './routes/auth.routes.js';
import aiRoutes from './routes/ai.routes.js';
import usersRoutes from './routes/users.routes.js';

const app = express();

// Middlewares globaux (doivent être avant les routes)
app.use(cors()); // Autorise les requêtes cross-origin
app.use(morgan('dev')); // Log des requêtes HTTP
app.use(express.json()); // Parse le body JSON des requêtes

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/user', usersRoutes);

// Route de test
app.get('/', (req, res) => {
  res.json({ message: 'API Express Auth - Serveur actif' });
});

// Middleware de gestion d'erreurs (doit être le dernier)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

export default app;