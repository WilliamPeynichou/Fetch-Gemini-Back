import { pool } from './index.js';

async function migrate() {
    try {
        console.log('🔄 Démarrage de la migration...');
        
        // Vérifier si la table existe
        const [tables] = await pool.execute(
            "SHOW TABLES LIKE 'users'"
        );
        
        if (tables.length === 0) {
            // Créer la table si elle n'existe pas
            console.log('📝 Création de la table users...');
            await pool.execute(`
                CREATE TABLE users (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    email VARCHAR(255) NOT NULL UNIQUE,
                    password VARCHAR(255) NOT NULL,
                    birthdate DATETIME NOT NULL,
                    born_location VARCHAR(255) NOT NULL,
                    gender ENUM('homme', 'femme', 'autre') NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                )
            `);
            console.log('✅ Table users créée avec succès !');
        } else {
            // Vérifier et ajouter les colonnes birthdate et born_location si elles n'existent pas
            const [allColumns] = await pool.execute('SHOW COLUMNS FROM users');
            const columnNames = allColumns.map(col => col.Field);
            
            if (!columnNames.includes('birthdate')) {
                console.log('🔧 Ajout de la colonne birthdate...');
                await pool.execute('ALTER TABLE users ADD COLUMN birthdate DATE NULL');
                console.log('✅ Colonne birthdate ajoutée !');
            }
            
            if (!columnNames.includes('born_location')) {
                console.log('🔧 Ajout de la colonne born_location...');
                await pool.execute('ALTER TABLE users ADD COLUMN born_location VARCHAR(255) NULL');
                console.log('✅ Colonne born_location ajoutée !');
            }
            
            // Vérifier si la colonne id a AUTO_INCREMENT
            const [idColumns] = await pool.execute(`
                SHOW COLUMNS FROM users WHERE Field = 'id'
            `);
            
            if (idColumns.length > 0) {
                const column = idColumns[0];
                const extra = column.Extra || '';
                
                if (!extra.includes('auto_increment')) {
                    console.log('🔧 Correction de la colonne id pour ajouter AUTO_INCREMENT...');
                    await pool.execute(`
                        ALTER TABLE users MODIFY id INT AUTO_INCREMENT PRIMARY KEY
                    `);
                    console.log('✅ Colonne id corrigée avec AUTO_INCREMENT !');
                } else {
                    console.log('✅ La colonne id a déjà AUTO_INCREMENT');
                }
            } else {
                // Si la colonne id n'existe pas, la créer avec AUTO_INCREMENT
                console.log('🔧 Création de la colonne id avec AUTO_INCREMENT...');
                await pool.execute(`
                    ALTER TABLE users ADD COLUMN id INT AUTO_INCREMENT PRIMARY KEY FIRST
                `);
                console.log('✅ Colonne id créée avec AUTO_INCREMENT !');
            }
        }
        
        console.log('✅ Migration terminée avec succès !');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors de la migration:', error.message);
        process.exit(1);
    }
}

migrate();

