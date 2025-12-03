import app from './app.js';
import { env } from './config/env.js';
import { connect } from './db/index.js';

const PORT = env.PORT || 3000;

async function start() {
  try {
    // Connexion à la base de données
    await connect();
    
    // Démarrage du serveur
    app.listen(PORT, () => {
      console.log(`🚀 Serveur démarré sur le port ${PORT}`);
    });
  } catch (error) {
    console.error('Erreur lors du démarrage du serveur:', error);
    process.exit(1);
  }
}

// Démarrage de l'application
start();
