import { pool } from './index.js';

async function updateNullBirthdates() {
    try {
        console.log('🔄 Mise à jour des utilisateurs avec des valeurs NULL...');
        
        // Trouver les utilisateurs avec des valeurs NULL
        const [nullUsers] = await pool.execute(`
            SELECT id, email, birthdate, born_location 
            FROM users 
            WHERE birthdate IS NULL OR born_location IS NULL
        `);
        
        if (nullUsers.length === 0) {
            console.log('✅ Aucun utilisateur avec des valeurs NULL trouvé.');
            process.exit(0);
        }
        
        console.log(`📋 ${nullUsers.length} utilisateur(s) trouvé(s) avec des valeurs NULL:`);
        nullUsers.forEach(user => {
            console.log(`   - ID: ${user.id}, Email: ${user.email}`);
            console.log(`     birthdate: ${user.birthdate || 'NULL'}, born_location: ${user.born_location || 'NULL'}`);
        });
        
        // Mettre à jour les utilisateurs avec des valeurs par défaut
        console.log('\n🔧 Mise à jour des utilisateurs...');
        
        for (const user of nullUsers) {
            const updates = [];
            const values = [];
            
            if (!user.birthdate) {
                // Valeur par défaut : date de naissance il y a 25 ans
                const defaultDate = new Date();
                defaultDate.setFullYear(defaultDate.getFullYear() - 25);
                updates.push('birthdate = ?');
                values.push(defaultDate.toISOString().split('T')[0]);
            }
            
            if (!user.born_location) {
                updates.push('born_location = ?');
                values.push('Non spécifié');
            }
            
            if (updates.length > 0) {
                values.push(user.id);
                await pool.execute(
                    `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
                    values
                );
                console.log(`   ✅ Utilisateur ID ${user.id} mis à jour`);
            }
        }
        
        console.log('\n✅ Tous les utilisateurs ont été mis à jour !');
        console.log('💡 Vous pouvez maintenant exécuter: npm run migrate:required');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors de la mise à jour:', error.message);
        console.error(error);
        process.exit(1);
    }
}

updateNullBirthdates();

