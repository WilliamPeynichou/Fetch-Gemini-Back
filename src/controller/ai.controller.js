import { generateContent, generateDailyHoroscope, generateAstroProfile, generateHoroscope, cleanResponse, cleanText } from '../services/ai.service.js';
import { getZodiacSign, formatBirthdate } from '../utils/astrology.js';

export async function askGeminiController(req, res) {
    try {
        const { promptAstro } = req.body;
        
        if (!promptAstro) {
            return res.status(400).json({
                success: false,
                message: 'Le champ "promptAstro" est requis'
            });
        }

        const response = await generateContent(promptAstro);
        const cleanedResponse = cleanResponse(response);
        
        // Si cleanResponse retourne un objet, l'utiliser directement, sinon c'est du texte
        const finalData = typeof cleanedResponse === 'object' ? cleanedResponse : { text: cleanedResponse };

        return res.status(200).json({
            success: true,
            data: finalData
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération de la réponse',
            error: error.message
        });
    }
}


// Génère l'horoscope du jour (texte libre de 400 mots)
export async function generateDailyHoroscopeController(req, res) {
    try {
        // L'utilisateur est déjà attaché à req.user par le middleware authenticate
        const user = req.user;
        
        // Vérifier que l'utilisateur a une date de naissance
        if (!user.birthdate) {
            return res.status(400).json({
                success: false,
                message: 'La date de naissance est requise pour générer l\'horoscope'
            });
        }
        
        // Calculer le signe astrologique à partir de la date de naissance
        const zodiacSign = getZodiacSign(user.birthdate);
        const formattedBirthdate = formatBirthdate(user.birthdate);
        
        // Préparer les données pour l'IA
        const userData = {
            dateOfBirth: formattedBirthdate,
            zodiacSign: zodiacSign,
            gender: user.gender || 'autre',
            email: user.email
        };
        
        // Générer l'horoscope du jour via Gemini
        // generateDailyHoroscope retourne déjà du texte nettoyé
        const horoscopeDuJour = await generateDailyHoroscope(userData);
        
        return res.status(200).json({
            success: true,
            message: 'Horoscope du jour généré avec succès',
            data: {
                signeAstrologique: zodiacSign,
                dateNaissance: formattedBirthdate,
                horoscopeDuJour: horoscopeDuJour
            }
        });
    } catch (error) {
        console.error('Erreur lors de la génération de l\'horoscope du jour:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération de l\'horoscope du jour',
            error: error.message
        });
    }
}

// Génère le profil astrologique détaillé (JSON avec positions planétaires)
export async function generateAstroProfileController(req, res) {
    try {
        // L'utilisateur est déjà attaché à req.user par le middleware authenticate
        const user = req.user;
        
        // Vérifier que l'utilisateur a une date de naissance
        if (!user.birthdate) {
            return res.status(400).json({
                success: false,
                message: 'La date de naissance est requise pour générer le profil astrologique'
            });
        }
        
        // Calculer le signe astrologique à partir de la date de naissance
        const zodiacSign = getZodiacSign(user.birthdate);
        const formattedBirthdate = formatBirthdate(user.birthdate);
        
        // Préparer les données pour l'IA
        const userData = {
            dateOfBirth: formattedBirthdate,
            zodiacSign: zodiacSign,
            gender: user.gender || 'autre',
            email: user.email
        };
        
        // Générer le profil astrologique via Gemini
        const astroData = await generateAstroProfile(userData);
        
        // Nettoyer les valeurs du profil astrologique avec cleanText directement
        // car ce sont déjà des chaînes, pas du JSON
        const cleanedAstroData = {
            Lune: cleanText(astroData.Lune || ''),
            Mercure: cleanText(astroData.Mercure || ''),
            Vénus: cleanText(astroData.Vénus || ''),
            Mars: cleanText(astroData.Mars || ''),
            Ascendant: cleanText(astroData.Ascendant || '')
        };
        
        // Retourner les données astrologiques dans le format attendu par le front
        // Structure garantie avec toutes les clés nécessaires
        return res.status(200).json({
            success: true,
            message: 'Profil astrologique généré avec succès',
            data: {
                signeAstrologique: zodiacSign,
                dateNaissance: formattedBirthdate,
                Lune: cleanedAstroData.Lune,
                Mercure: cleanedAstroData.Mercure,
                Vénus: cleanedAstroData.Vénus,
                Mars: cleanedAstroData.Mars,
                Ascendant: cleanedAstroData.Ascendant
            }
        });
    } catch (error) {
        console.error('Erreur lors de la génération du profil astrologique:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération du profil astrologique',
            error: error.message
        });
    }
}

// Fonction de compatibilité qui retourne les deux réponses
export async function generateUserHoroscopeController(req, res) {
    try {
        // L'utilisateur est déjà attaché à req.user par le middleware authenticate
        const user = req.user;
        
        // Vérifier que l'utilisateur a une date de naissance
        if (!user.birthdate) {
            return res.status(400).json({
                success: false,
                message: 'La date de naissance est requise pour générer l\'horoscope'
            });
        }
        
        // Calculer le signe astrologique à partir de la date de naissance
        const zodiacSign = getZodiacSign(user.birthdate);
        const formattedBirthdate = formatBirthdate(user.birthdate);
        
        // Préparer les données pour l'IA
        const userData = {
            dateOfBirth: formattedBirthdate,
            zodiacSign: zodiacSign,
            gender: user.gender || 'autre',
            email: user.email
        };
        
        // Générer les deux types d'horoscope via Gemini
        const result = await generateHoroscope(userData);
        
        // Nettoyer les réponses avec cleanText directement car ce sont déjà des chaînes
        const cleanedHoroscopeDuJour = cleanText(result.horoscopeDuJour);
        const cleanedProfilAstrologique = {
            Lune: cleanText(result.profilAstrologique.Lune || ''),
            Mercure: cleanText(result.profilAstrologique.Mercure || ''),
            Vénus: cleanText(result.profilAstrologique.Vénus || ''),
            Mars: cleanText(result.profilAstrologique.Mars || ''),
            Ascendant: cleanText(result.profilAstrologique.Ascendant || '')
        };
        
        return res.status(200).json({
            success: true,
            message: 'Horoscope généré avec succès',
            data: {
                signeAstrologique: zodiacSign,
                dateNaissance: formattedBirthdate,
                horoscopeDuJour: cleanedHoroscopeDuJour,
                profilAstrologique: cleanedProfilAstrologique
            }
        });
    } catch (error) {
        console.error('Erreur lors de la génération de l\'horoscope:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération de l\'horoscope',
            error: error.message
        });
    }
}

