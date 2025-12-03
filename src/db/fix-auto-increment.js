import { pool } from './index.js';

async function fixAutoIncrement() {
    try {
        console.log('🔄 Vérification et correction de l\'AUTO_INCREMENT pour la colonne id...');
        
        // Vérifier si la table existe
        const [tables] = await pool.execute("SHOW TABLES LIKE 'users'");
        
        if (tables.length === 0) {
            console.log('❌ La table users n\'existe pas. Exécutez d\'abord la migration principale.');
            process.exit(1);
        }
        
        // Vérifier la structure de la colonne id
        const [columns] = await pool.execute(`
            SHOW COLUMNS FROM users WHERE Field = 'id'
        `);
        
        if (columns.length === 0) {
            console.log('❌ La colonne id n\'existe pas dans la table users.');
            process.exit(1);
        }
        
        const column = columns[0];
        const extra = column.Extra || '';
        const key = column.Key || '';
        
        console.log(`📊 État actuel de la colonne id:`);
        console.log(`   - Type: ${column.Type}`);
        console.log(`   - Extra: ${extra || '(vide)'}`);
        console.log(`   - Key: ${key || '(vide)'}`);
        
        if (extra.includes('auto_increment') && key.includes('PRI')) {
            console.log('✅ La colonne id a déjà AUTO_INCREMENT et est PRIMARY KEY');
        } else {
            console.log('🔧 Correction de la colonne id...');
            
            // Modifier la colonne pour ajouter AUTO_INCREMENT et PRIMARY KEY
            await pool.execute(`
                ALTER TABLE users MODIFY id INT AUTO_INCREMENT PRIMARY KEY
            `);
            
            console.log('✅ Colonne id corrigée avec succès !');
            console.log('   - AUTO_INCREMENT activé');
            console.log('   - PRIMARY KEY configuré');
        }
        
        // Vérification finale
        const [finalColumns] = await pool.execute(`
            SHOW COLUMNS FROM users WHERE Field = 'id'
        `);
        
        const finalColumn = finalColumns[0];
        console.log('\n📊 État final de la colonne id:');
        console.log(`   - Type: ${finalColumn.Type}`);
        console.log(`   - Extra: ${finalColumn.Extra || '(vide)'}`);
        console.log(`   - Key: ${finalColumn.Key || '(vide)'}`);
        
        console.log('\n✅ Migration terminée avec succès !');
        console.log('💡 Les nouveaux utilisateurs auront maintenant un ID généré automatiquement.');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors de la migration:', error.message);
        console.error(error);
        process.exit(1);
    }
}

fixAutoIncrement();

