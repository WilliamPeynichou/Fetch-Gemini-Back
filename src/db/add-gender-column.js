import { pool } from './index.js';

async function addGenderColumn() {
    try {
        console.log('🔄 Ajout de la colonne gender à la table users...');
        
        // Vérifier si la table existe
        const [tables] = await pool.execute("SHOW TABLES LIKE 'users'");
        
        if (tables.length === 0) {
            console.log('❌ La table users n\'existe pas. Exécutez d\'abord la migration principale.');
            process.exit(1);
        }
        
        // Vérifier si la colonne gender existe déjà
        const [columns] = await pool.execute('SHOW COLUMNS FROM users');
        const columnNames = columns.map(col => col.Field);
        
        if (columnNames.includes('gender')) {
            console.log('ℹ️  La colonne gender existe déjà.');
            
            // Vérifier le type actuel
            const genderCol = columns.find(col => col.Field === 'gender');
            console.log(`   Type actuel: ${genderCol.Type}`);
            console.log(`   Null: ${genderCol.Null}`);
            
            // Vérifier si c'est un ENUM avec les bonnes valeurs
            if (genderCol.Type.includes('enum')) {
                const enumValues = genderCol.Type.match(/enum\((.*)\)/)[1];
                if (enumValues.includes("'homme'") && enumValues.includes("'femme'") && enumValues.includes("'autre'")) {
                    console.log('✅ La colonne gender est déjà correctement configurée.');
                    process.exit(0);
                }
            }
            
            // Modifier la colonne existante
            console.log('🔧 Modification de la colonne gender...');
            await pool.execute(`
                ALTER TABLE users 
                MODIFY gender ENUM('homme', 'femme', 'autre') NOT NULL
            `);
            console.log('✅ Colonne gender modifiée avec succès !');
        } else {
            // Ajouter la colonne gender
            console.log('📝 Ajout de la colonne gender...');
            
            // Vérifier s'il y a des utilisateurs existants
            const [userCount] = await pool.execute('SELECT COUNT(*) as count FROM users');
            
            if (userCount[0].count > 0) {
                console.log(`⚠️  ATTENTION: ${userCount[0].count} utilisateur(s) existent dans la table.`);
                console.log('   Ils seront mis à jour avec la valeur par défaut "autre".');
                
                // Ajouter la colonne avec une valeur par défaut temporaire
                await pool.execute(`
                    ALTER TABLE users 
                    ADD COLUMN gender ENUM('homme', 'femme', 'autre') NOT NULL DEFAULT 'autre'
                `);
                
                // Retirer la valeur par défaut après avoir rempli les données
                await pool.execute(`
                    ALTER TABLE users 
                    ALTER COLUMN gender DROP DEFAULT
                `);
                
                console.log('✅ Colonne gender ajoutée et utilisateurs existants mis à jour !');
            } else {
                // Pas d'utilisateurs, on peut créer directement sans DEFAULT
                await pool.execute(`
                    ALTER TABLE users 
                    ADD COLUMN gender ENUM('homme', 'femme', 'autre') NOT NULL
                `);
                console.log('✅ Colonne gender ajoutée avec succès !');
            }
        }
        
        // Vérification finale
        const [finalColumns] = await pool.execute('SHOW COLUMNS FROM users WHERE Field = "gender"');
        const finalColumn = finalColumns[0];
        
        console.log('\n📊 État final de la colonne gender:');
        console.log(`   - Type: ${finalColumn.Type}`);
        console.log(`   - Null: ${finalColumn.Null}`);
        
        console.log('\n✅ Migration terminée avec succès !');
        console.log('💡 La colonne gender accepte maintenant: homme, femme, autre');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors de la migration:', error.message);
        console.error(error);
        process.exit(1);
    }
}

addGenderColumn();

