// Import de la bibliothèque bcrypt pour le hachage des mots de passe
import bcrypt from 'bcrypt';

// Import de la bibliothèque jsonwebtoken pour la génération de tokens JWT
import jwt from 'jsonwebtoken';

// Import du pool de connexions à la base de données
import { pool  } from '../db/index.js';

// Import de la configuration d'environnement (notamment pour JWT_SECRET)
import { env } from '../config/env.js'

export async function registerController(req, res, next) {
    try {
        // Extraction de l'email, mot de passe, date de naissance, lieu de naissance et genre depuis le body de la requête
        const { email, password, birthdate, bornLocation, gender } = req.body;
        
        // Vérification que tous les champs obligatoires sont fournis
        if (!email || !password || !birthdate || !bornLocation || !gender) {
            return res.status(400).json({ 
                success: false,
                message: 'Email, mot de passe, date de naissance (avec heure), lieu de naissance et genre sont requis' 
            });
        }
        
        // Validation basique de l'email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false,
                message: 'Format d\'email invalide' 
            });
        }
        
        // Validation du mot de passe (minimum 6 caractères)
        if (password.length < 6) {
            return res.status(400).json({ 
                success: false,
                message: 'Le mot de passe doit contenir au moins 6 caractères' 
            });
        }
        
        // Validation de la date de naissance avec heure (obligatoire)
        // Format attendu: "YYYY-MM-DD HH:mm:ss" ou "YYYY-MM-DDTHH:mm:ss" ou ISO 8601
        let birthDate;
        
        // Si c'est déjà au format MySQL, parser directement
        if (typeof birthdate === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(birthdate)) {
            // Convertir le format MySQL en format ISO pour le parsing
            birthDate = new Date(birthdate.replace(' ', 'T'));
        } else {
            birthDate = new Date(birthdate);
        }
        
        const today = new Date();
        
        // Vérifier que la date est valide
        if (isNaN(birthDate.getTime())) {
            return res.status(400).json({ 
                success: false,
                message: 'Format de date de naissance invalide. Format attendu: YYYY-MM-DD HH:mm:ss' 
            });
        }
        
        // Calculer l'âge en tenant compte de l'heure
        const age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        const dayDiff = today.getDate() - birthDate.getDate();
        const hourDiff = today.getHours() - birthDate.getHours();
        
        // Vérifier que l'utilisateur a au moins 13 ans (en tenant compte de l'heure)
        let actualAge = age;
        if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) || 
            (monthDiff === 0 && dayDiff === 0 && hourDiff < 0)) {
            actualAge = age - 1;
        }
        
        if (actualAge < 13) {
            return res.status(400).json({ 
                success: false,
                message: 'Vous devez avoir au moins 13 ans pour vous inscrire' 
            });
        }
        
        // Vérifier que la date n'est pas dans le futur
        if (birthDate > today) {
            return res.status(400).json({ 
                success: false,
                message: 'La date de naissance ne peut pas être dans le futur' 
            });
        }
        
        // Validation du lieu de naissance (obligatoire)
        if (!bornLocation || bornLocation.trim().length === 0) {
            return res.status(400).json({ 
                success: false,
                message: 'Le lieu de naissance est requis' 
            });
        }
        
        // Validation du genre (obligatoire)
        const validGenders = ['homme', 'femme', 'autre'];
        if (!validGenders.includes(gender.toLowerCase())) {
            return res.status(400).json({ 
                success: false,
                message: 'Le genre doit être: homme, femme ou autre' 
            });
        }
        
        // Vérification si l'utilisateur existe déjà
        const [existingUsers] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUsers.length > 0) {
            return res.status(409).json({ 
                success: false,
                message: 'Cet email est déjà utilisé' 
            });
        }
        
        // Hachage du mot de passe avec un salt de 10 rounds (algorithme bcrypt)
    const hashedPassword = await bcrypt.hash(password, 10);
        
        // Préparation de la requête SQL pour insérer l'utilisateur dans la base de données
        // birthdate (avec heure), bornLocation et gender sont maintenant obligatoires
        const query = 'INSERT INTO users (email, password, birthdate, born_location, gender) VALUES (?, ?, ?, ?, ?)';
        
        // Formater la date de naissance pour MySQL (format DATETIME: YYYY-MM-DD HH:mm:ss)
        // Préserver l'heure exacte envoyée par l'utilisateur
        let formattedBirthdate;
        
        // Si la date est déjà au format MySQL (YYYY-MM-DD HH:mm:ss), l'utiliser directement
        if (typeof birthdate === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(birthdate)) {
            formattedBirthdate = birthdate;
        }
        // Si c'est au format ISO avec T (YYYY-MM-DDTHH:mm:ss), remplacer T par un espace
        else if (typeof birthdate === 'string' && birthdate.includes('T')) {
            formattedBirthdate = birthdate.replace('T', ' ').slice(0, 19);
        }
        // Sinon, formater depuis l'objet Date en préservant l'heure locale
        else {
            // Utiliser les méthodes locales pour préserver l'heure
            const year = birthDate.getFullYear();
            const month = String(birthDate.getMonth() + 1).padStart(2, '0');
            const day = String(birthDate.getDate()).padStart(2, '0');
            const hours = String(birthDate.getHours()).padStart(2, '0');
            const minutes = String(birthDate.getMinutes()).padStart(2, '0');
            const seconds = String(birthDate.getSeconds()).padStart(2, '0');
            formattedBirthdate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        }
        
        // Exécution de la requête avec les paramètres email, mot de passe haché, date de naissance (avec heure), lieu de naissance et genre
        const [result] = await pool.execute(query, [
            email, 
            hashedPassword, 
            formattedBirthdate, 
            bornLocation.trim(),
            gender.toLowerCase()
        ]);
        
        // Retour d'une réponse de succès avec l'ID de l'utilisateur créé
    return res.status(201).json({ 
        success: true,
            message: 'Utilisateur créé avec succès', 
        userId: result.insertId 
    });
    } catch (error) {
        // Gestion des erreurs : retour d'une erreur 500 (Erreur serveur) en cas d'exception
        return res.status(500).json({ 
            success: false,
            message: 'Erreur lors de l\'inscription', 
            error: error.message 
        });
    }
}

export async function loginController(req, res, next) {
    try {
        // Extraction de l'email et du mot de passe depuis le body de la requête
        const { email, password } = req.body;
        
        // Recherche de l'utilisateur dans la base de données par son email
        const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
        const user = rows[0];
        
        // Vérification que l'utilisateur existe
        if (!user) {
            console.log('Email ou mot de passe incorrect');
            // Retour d'une erreur 401 (Non autorisé) si l'utilisateur n'existe pas
            return res.status(401).json({ 
                success: false,
                message: 'Email ou mot de passe incorrect' 
            });
        }
        
        // Comparaison du mot de passe fourni avec le mot de passe haché stocké en base
        const isPasswordValid = await bcrypt.compare(password, user.password);
        
        // Vérification que le mot de passe est correct
        if (!isPasswordValid) {
            // Retour d'une erreur 401 (Non autorisé) si le mot de passe est incorrect
            return res.status(401).json({ 
                success: false,
                message: 'Email ou mot de passe incorrect' 
            });
        }
        
        // Génération d'un token JWT contenant l'ID et l'email de l'utilisateur
        // Le token expire après 1 heure
        const token = jwt.sign({ userId: user.id, email: user.email }, env.JWT_SECRET, { expiresIn: '1h' });
        
        // Retour d'une réponse de succès avec le token JWT
        return res.status(200).json({ 
            success: true,
            message: 'Connexion réussie', 
            token: token 
        });
    } catch (error) {
        // Gestion des erreurs : retour d'une erreur 500 (Erreur serveur) en cas d'exception
        return res.status(500).json({ 
            success: false,
            message: 'Erreur lors de la connexion', 
            error: error.message 
        });
    }
}

export async function profilController(req, res, next) {
    try {
        // L'utilisateur est déjà attaché à req.user par le middleware authenticate
        // On retourne les informations de l'utilisateur (sans le mot de passe)
        const user = req.user;
        
        // Formatage des données utilisateur pour le front-end
        const userData = {
            id: user.id,
            email: user.email,
            birthdate: user.birthdate || null,
            bornLocation: user.born_location || null,
            gender: user.gender || null,
            createdAt: user.created_at
            // On exclut le mot de passe pour des raisons de sécurité
        };
        
        // Retour des informations du profil avec format compatible front-end
        return res.status(200).json({ 
            success: true,
            message: 'Profil récupéré avec succès', 
            user: userData,
            // Format alternatif pour compatibilité avec certains front-ends
            data: userData
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du profil',
            error: error.message 
        });
    }
}

export async function getUserByIdController(req, res, next) {
    try {
        // Récupération de l'ID depuis les paramètres de la route
        const { id } = req.params;
        
        // Validation de l'ID
        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({
                success: false,
                message: 'ID utilisateur invalide'
            });
        }
        
        // Recherche de l'utilisateur dans la base de données par son ID
        const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
        
        // Vérification que l'utilisateur existe
        if (!rows || rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Utilisateur non trouvé'
            });
        }
        
        const user = rows[0];
        
        // Formatage des données utilisateur pour le front-end (sans le mot de passe)
        const userData = {
            id: user.id,
            email: user.email,
            birthdate: user.birthdate || null,
            bornLocation: user.born_location || null,
            gender: user.gender || null,
            createdAt: user.created_at
            // On exclut le mot de passe pour des raisons de sécurité
        };
        
        // Retour des informations de l'utilisateur
        return res.status(200).json({ 
            success: true,
            message: 'Utilisateur récupéré avec succès', 
            user: userData,
            data: userData
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération de l\'utilisateur',
            error: error.message 
        });
    }
}