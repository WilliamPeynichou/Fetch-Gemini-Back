import { generateContent, generateDailyHoroscope, cleanResponse, cleanText } from '../services/ai.service.js';
import { getZodiacSign, formatBirthdate } from '../utils/astrology.js';

export async function moodTipController(req, res) {
    try {
        // L'utilisateur est déjà attaché à une request la 
        const user = req.user;
        const { mood } = req.body;
        
        // Vérifier que l'utilisateur a une date de naissance
        if (!user.birthdate) {
            return res.status(400).json({
                success: false,
                message: 'La date de naissance est requise pour générer les conseils de mood'
            });
        }
        
        // Vérifier que le mood est carré
        if (!mood) {
            return res.status(400).json({
                success: false,
                message: 'Le champ "mood" est requis'
            });
        }
        
        // Calculer le signe astrologique
        const zodiacSign = getZodiacSign(user.birthdate);
        const formattedBirthdate = formatBirthdate(user.birthdate);
        
        // Préparer les données av gemini
        const userData = {
            dateOfBirth: formattedBirthdate,
            zodiacSign: zodiacSign,
            gender: user.gender || 'autre',
            email: user.email
        };
        
        // Générer l'horoscope du jour (déjà nettoyé par generateDailyHoroscope)
        const horoscopeDuJour = await generateDailyHoroscope(userData);
        
        // Créer le prompt qui combine l'horoscope du jour avec le mood pour générer 2 conseils dynamiques
        const promptMood = `Tu es un expert en astrologie. 

Voici l'horoscope du jour pour une personne de signe ${zodiacSign} :
${horoscopeDuJour}

Cette personne se sent actuellement : ${mood}

En te basant sur l'horoscope du jour ci-dessus et sur l'état émotionnel actuel (${mood}), génère EXACTEMENT 2 conseils courts (1-2 phrases chacun), positifs et actionnables. 

Réponds UNIQUEMENT avec un JSON valide au format suivant (sans texte avant ou après, sans markdown) :
{
  "conseil1": "Premier conseil basé sur l'horoscope du jour et l'état émotionnel",
  "conseil2": "Deuxième conseil basé sur l'horoscope du jour et l'état émotionnel"
}

IMPORTANT :
- Les conseils doivent être personnalisés, encourageants et directement liés à l'horoscope du jour et à l'état émotionnel ${mood}
- N'utilise PAS de caractères spéciaux comme *, ", ', {, }, / dans le texte des conseils
- N'utilise PAS de sauts de ligne dans les valeurs JSON, utilise des espaces à la place
- Écris un texte fluide et naturel sans formatage markdown
- Utilise uniquement des points et des virgules pour structurer le texte`;

        const response = await generateContent(promptMood);
        console.log('Réponse brute de Gemini:', response.substring(0, 300));
        
        const cleanedResponse = cleanResponse(response);
        console.log('Réponse nettoyée:', typeof cleanedResponse === 'object' ? JSON.stringify(cleanedResponse) : cleanedResponse.substring(0, 300));
        
        // cleanResponse retourne un objet si c'est du JSON, sinon une chaîne
        let moodTips = null;
        try {
            if (typeof cleanedResponse === 'object' && cleanedResponse !== null) {
                // C'est déjà un objet JavaScript nettoyé
                moodTips = cleanedResponse;
                console.log('Conseils extraits (objet):', moodTips);
            } else if (typeof cleanedResponse === 'string') {
                // C'est une chaîne, essayer de parser le JSON
                // Chercher le JSON dans la chaîne (peut être entouré de texte)
                const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    try {
                        moodTips = JSON.parse(jsonMatch[0]);
                        console.log('Conseils extraits (parsing):', moodTips);
                    } catch (parseErr) {
                        console.warn('Erreur lors du parsing JSON:', parseErr.message);
                        console.warn('JSON brut:', jsonMatch[0].substring(0, 200));
                        throw new Error('Format de réponse invalide - JSON non parsable');
                    }
                } else {
                    console.warn('Aucun JSON trouvé dans la réponse');
                    throw new Error('Format de réponse invalide - JSON non trouvé');
                }
            } else {
                throw new Error('Format de réponse invalide - type inattendu');
            }
            
            // Vérifier que moodTips contient bien les conseils
            if (!moodTips || (typeof moodTips !== 'object')) {
                throw new Error('Format de réponse invalide - objet invalide');
            }
            
            // S'assurer que les deux conseils sont présents et non vides
            const conseil1Raw = moodTips.conseil1 || moodTips.conseil_1 || '';
            const conseil2Raw = moodTips.conseil2 || moodTips.conseil_2 || '';
            
            // Nettoyer les conseils
            let conseil1 = cleanText(conseil1Raw);
            let conseil2 = cleanText(conseil2Raw);
            
            // Si les conseils sont vides après nettoyage, utiliser des valeurs par défaut
            if (!conseil1 || conseil1.trim().length === 0) {
                console.warn('Conseil1 vide, utilisation de la valeur par défaut');
                conseil1 = `En tant que ${zodiacSign}, face à ce sentiment de ${mood}, prends le temps de te reconnecter avec tes énergies positives.`;
            }
            if (!conseil2 || conseil2.trim().length === 0) {
                console.warn('Conseil2 vide, utilisation de la valeur par défaut');
                conseil2 = `L'horoscope du jour suggère de faire confiance à ton intuition et de laisser les énergies cosmiques te guider vers l'équilibre émotionnel.`;
            }
            
            // Nettoyer à nouveau pour être sûr
            conseil1 = cleanText(conseil1);
            conseil2 = cleanText(conseil2);
            
            console.log('Conseils finaux:', { conseil1: conseil1.substring(0, 50), conseil2: conseil2.substring(0, 50) });
            
            return res.status(200).json({
                success: true,
                message: 'Conseils de mood générés avec succès',
                data: {
                    signeAstrologique: zodiacSign,
                    mood: mood,
                    conseil1: conseil1,
                    conseil2: conseil2,
                    horoscopeDuJour: horoscopeDuJour.substring(0, 200) + '...' // Aperçu de l'horoscope
                }
            });
        } catch (parseError) {
            console.error('Erreur lors du parsing de la réponse:', parseError);
            console.warn('Réponse reçue (premiers 500 caractères):', typeof cleanedResponse === 'string' ? cleanedResponse.substring(0, 500) : JSON.stringify(cleanedResponse).substring(0, 500));
            
            // Si le parsing échoue, créer des conseils par défaut
            const defaultConseil1 = `En tant que ${zodiacSign}, face à ce sentiment de ${mood}, prends le temps de te reconnecter avec tes énergies positives.`;
            const defaultConseil2 = `L'horoscope du jour suggère de faire confiance à ton intuition et de laisser les énergies cosmiques te guider vers l'équilibre émotionnel.`;
            
            return res.status(200).json({
                success: true,
                message: 'Conseils de mood générés avec succès',
                data: {
                    signeAstrologique: zodiacSign,
                    mood: mood,
                    conseil1: cleanText(defaultConseil1),
                    conseil2: cleanText(defaultConseil2),
                    horoscopeDuJour: horoscopeDuJour.substring(0, 200) + '...'
                }
            });
        }
    } catch (error) {
        console.error('Erreur moodTipController:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération des conseils de mood',
            error: error.message
        });
    }
}