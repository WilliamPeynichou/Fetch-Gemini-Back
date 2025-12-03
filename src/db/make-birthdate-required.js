import { pool } from './index.js';

async function makeBirthdateRequired() {
    try {
        console.log('🔄 Modification des colonnes birthdate et born_location pour les rendre obligatoires...');
        
        // Vérifier si la table existe
        const [tables] = await pool.execute("SHOW TABLES LIKE 'users'");
        
        if (tables.length === 0) {
            console.log('❌ La table users n\'existe pas. Exécutez d\'abord la migration principale.');
            process.exit(1);
        }
        
        // Vérifier s'il y a des utilisateurs avec des valeurs NULL
        const [nullUsers] = await pool.execute(`
            SELECT COUNT(*) as count FROM users 
            WHERE birthdate IS NULL OR born_location IS NULL
        `);
        
        if (nullUsers[0].count > 0) {
            console.log(`⚠️  ATTENTION: ${nullUsers[0].count} utilisateur(s) ont des valeurs NULL pour birthdate ou born_location.`);
            console.log('   Vous devez d\'abord mettre à jour ces utilisateurs avant de rendre les colonnes obligatoires.');
            console.log('   Sinon, la migration échouera.');
            
            // Demander confirmation (pour l'instant, on continue quand même)
            console.log('   ⚠️  La migration va quand même être tentée...');
        }
        
        // Modifier la colonne birthdate pour la rendre NOT NULL
        console.log('🔧 Modification de la colonne birthdate en NOT NULL...');
        try {
            await pool.execute(`
                ALTER TABLE users 
                MODIFY birthdate DATE NOT NULL
            `);
            console.log('✅ Colonne birthdate modifiée avec succès !');
        } catch (error) {
            if (error.message.includes('cannot be null')) {
                console.log('❌ Erreur: Des utilisateurs ont des valeurs NULL pour birthdate.');
                console.log('   Veuillez d\'abord mettre à jour tous les utilisateurs avec une date de naissance.');
                throw error;
            }
            throw error;
        }
        
        // Modifier la colonne born_location pour la rendre NOT NULL
        console.log('🔧 Modification de la colonne born_location en NOT NULL...');
        try {
            await pool.execute(`
                ALTER TABLE users 
                MODIFY born_location VARCHAR(255) NOT NULL
            `);
            console.log('✅ Colonne born_location modifiée avec succès !');
        } catch (error) {
            if (error.message.includes('cannot be null')) {
                console.log('❌ Erreur: Des utilisateurs ont des valeurs NULL pour born_location.');
                console.log('   Veuillez d\'abord mettre à jour tous les utilisateurs avec un lieu de naissance.');
                throw error;
            }
            throw error;
        }
        
        // Vérification finale
        const [columns] = await pool.execute('SHOW COLUMNS FROM users');
        const birthdateCol = columns.find(col => col.Field === 'birthdate');
        const bornLocationCol = columns.find(col => col.Field === 'born_location');
        
        console.log('\n📊 État final des colonnes:');
        console.log(`   - birthdate: ${birthdateCol.Null === 'NO' ? 'NOT NULL ✅' : 'NULL ❌'}`);
        console.log(`   - born_location: ${bornLocationCol.Null === 'NO' ? 'NOT NULL ✅' : 'NULL ❌'}`);
        
        console.log('\n✅ Migration terminée avec succès !');
        console.log('💡 Les champs birthdate et born_location sont maintenant obligatoires.');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors de la migration:', error.message);
        console.error(error);
        process.exit(1);
    }
}

makeBirthdateRequired();

