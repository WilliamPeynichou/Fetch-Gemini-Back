import { pool } from './index.js';

async function addTimeToBirthdate() {
    try {
        console.log('🔄 Modification de la colonne birthdate pour inclure l\'heure...');
        
        // Vérifier si la table existe
        const [tables] = await pool.execute("SHOW TABLES LIKE 'users'");
        
        if (tables.length === 0) {
            console.log('❌ La table users n\'existe pas. Exécutez d\'abord la migration principale.');
            process.exit(1);
        }
        
        // Vérifier le type actuel de la colonne birthdate
        const [columns] = await pool.execute(`
            SHOW COLUMNS FROM users WHERE Field = 'birthdate'
        `);
        
        if (columns.length === 0) {
            console.log('❌ La colonne birthdate n\'existe pas.');
            process.exit(1);
        }
        
        const column = columns[0];
        console.log(`📊 Type actuel de birthdate: ${column.Type}`);
        
        // Si c'est déjà DATETIME, pas besoin de modifier
        if (column.Type.includes('datetime')) {
            console.log('✅ La colonne birthdate est déjà de type DATETIME.');
            process.exit(0);
        }
        
        // Convertir DATE en DATETIME
        // Les dates existantes seront converties avec l'heure 00:00:00
        console.log('🔧 Conversion de DATE en DATETIME...');
        console.log('   Les dates existantes seront converties avec l\'heure 00:00:00');
        
        await pool.execute(`
            ALTER TABLE users 
            MODIFY birthdate DATETIME NOT NULL
        `);
        
        // Vérification finale
        const [finalColumns] = await pool.execute(`
            SHOW COLUMNS FROM users WHERE Field = 'birthdate'
        `);
        
        const finalColumn = finalColumns[0];
        console.log('\n📊 État final de la colonne birthdate:');
        console.log(`   - Type: ${finalColumn.Type}`);
        console.log(`   - Null: ${finalColumn.Null}`);
        
        console.log('\n✅ Migration terminée avec succès !');
        console.log('💡 La colonne birthdate accepte maintenant les dates avec l\'heure.');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors de la migration:', error.message);
        console.error(error);
        process.exit(1);
    }
}

addTimeToBirthdate();

