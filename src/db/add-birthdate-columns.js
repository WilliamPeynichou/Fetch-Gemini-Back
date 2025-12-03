import { pool } from './index.js';

async function addBirthdateColumns() {
    try {
        console.log('🔄 Démarrage de la migration pour ajouter birthdate et born_location...');
        
        // Vérifier si les colonnes existent déjà
        const [columns] = await pool.execute('SHOW COLUMNS FROM users');
        const columnNames = columns.map(col => col.Field);
        
        // Ajouter birthdate si elle n'existe pas
        if (!columnNames.includes('birthdate')) {
            console.log('📝 Ajout de la colonne birthdate...');
            await pool.execute('ALTER TABLE users ADD COLUMN birthdate DATE NULL');
            console.log('✅ Colonne birthdate ajoutée avec succès !');
        } else {
            console.log('ℹ️  La colonne birthdate existe déjà');
        }
        
        // Ajouter born_location si elle n'existe pas
        if (!columnNames.includes('born_location')) {
            console.log('📝 Ajout de la colonne born_location...');
            await pool.execute('ALTER TABLE users ADD COLUMN born_location VARCHAR(255) NULL');
            console.log('✅ Colonne born_location ajoutée avec succès !');
        } else {
            console.log('ℹ️  La colonne born_location existe déjà');
        }
        
        console.log('✅ Migration terminée avec succès !');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors de la migration:', error.message);
        console.error(error);
        process.exit(1);
    }
}

addBirthdateColumns();

