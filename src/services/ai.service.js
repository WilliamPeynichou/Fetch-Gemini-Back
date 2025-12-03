import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';

// Initialisation de l'API Gemini
const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

export async function generateContent(promptAstro) {
  try {
    // Utilisation du modèle gemini-2.0-flash
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    
    const result = await model.generateContent(promptAstro);
    const response = await result.response;
    const text = response.text();
    
    return text;
  } catch (error) {
    console.error('Erreur lors de l\'appel à Gemini:', error);
    
    // Gestion spécifique des erreurs de l'API Gemini
    if (error.message?.includes('API_KEY')) {
      throw new Error('Clé API Gemini invalide ou manquante');
    }
    if (error.message?.includes('quota') || error.message?.includes('429')) {
      throw new Error('Quota API Gemini dépassé. Veuillez réessayer plus tard.');
    }
    if (error.message?.includes('safety')) {
      throw new Error('Contenu bloqué par les filtres de sécurité Gemini');
    }
    
    throw new Error('Impossible de générer le contenu');
  }
}

// Génère l'horoscope du jour
export async function generateDailyHoroscope(userData) {
  try {
    const { dateOfBirth, zodiacSign, gender } = userData;

    const prompt = `
    Tu es un expert de l'analyse et de la rédaction d'horoscope. 
    Tu es chargé de générer des données astrologiques précises pour un utilisateur.
    
    Voici les informations de l'utilisateur :
    - Date de naissance : ${dateOfBirth}
    - Signe astrologique : ${zodiacSign}
    - Genre : ${gender}
    
    Genere un horoscope de 200 mots en te basant sur les informations de l'utilisateur. 
    IMPORTANT : 
    - Utilise des paragraphes séparés par des espaces, pas de sauts de ligne
    - N'utilise PAS de caractères spéciaux comme *, ", ', {, }, /
    - Écris un texte fluide et naturel sans formatage markdown
    - Utilise des points et des virgules pour structurer le texte`;
    
    const response = await generateContent(prompt);
    // Pour l'horoscope du jour, on veut juste nettoyer le texte, pas parser du JSON
    return cleanText(response);
  } catch (error) {
    console.error('Erreur lors de la génération de l\'horoscope du jour:', error);
    throw new Error('Impossible de générer l\'horoscope du jour');
  }
}

// Génère le profil astrologique détaillé (JSON avec positions planétaires)
export async function generateAstroProfile(userData) {
  try {
    const { dateOfBirth, zodiacSign, gender } = userData;
    
    const promptAstro = `Tu es un expert de l'analyse et de la rédaction d'horoscope. 
    Tu es chargé de générer des données astrologiques précises pour un utilisateur.
    
    Voici les informations de l'utilisateur :
    - Date de naissance : ${dateOfBirth}
    - Signe astrologique : ${zodiacSign}
    - Genre : ${gender}

    
    Génère un horoscope détaillé avec les positions astrologiques suivantes :
    1. Lune : Description de la position lunaire et son influence sur les émotions
    2. Mercure : Description de la position de Mercure et son influence sur la communication
    3. Vénus : Description de la position de Vénus et son influence sur l'amour et les relations
    4. Mars : Description de la position de Mars et son influence sur l'énergie et la motivation
    5. Ascendant : Description de l'ascendant et son influence sur la personnalité
    
    Réponds UNIQUEMENT avec un JSON valide au format suivant (sans texte avant ou après, sans markdown) :
    {
      "Lune": "Description de la position lunaire et son influence sur les émotions de l'utilisateur",
      "Mercure": "Description de la position de Mercure et son influence sur la communication",
      "Vénus": "Description de la position de Vénus et son influence sur l'amour et les relations",
      "Mars": "Description de la position de Mars et son influence sur l'énergie et la motivation",
      "Ascendant": "Description de l'ascendant et son influence sur la personnalité"
    }
    
    IMPORTANT :
    - Assure-toi que chaque description soit personnalisée selon le signe astrologique ${zodiacSign} et le genre ${gender}
    - Les descriptions doivent être positives, encourageantes et d'environ 2-3 phrases chacune
    - Utilise uniquement les clés exactes : "Lune", "Mercure", "Vénus", "Mars", "Ascendant" (avec ces majuscules)
    - N'utilise PAS de caractères spéciaux comme *, ", ', {, }, / dans le texte des descriptions
    - N'utilise PAS de sauts de ligne dans les valeurs JSON, utilise des espaces à la place
    - Écris un texte fluide et naturel sans formatage markdown`;

    const response = await generateContent(promptAstro);
    
    // Essayer de parser le JSON de la réponse
    try {
      // Nettoyer la réponse pour extraire le JSON
      // Enlever les markdown code blocks si présents
      let cleanedResponse = response.trim();
      cleanedResponse = cleanedResponse.replace(/```json\n?/g, '');
      cleanedResponse = cleanedResponse.replace(/```\n?/g, '');
      
      // Trouver le JSON dans la réponse
      const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const astroData = JSON.parse(jsonMatch[0]);
        
        // S'assurer que toutes les clés sont présentes
        const requiredKeys = ['Lune', 'Mercure', 'Vénus', 'Mars', 'Ascendant'];
        const result = {};
        
        requiredKeys.forEach(key => {
          result[key] = astroData[key] || `Analyse de ${key} en cours...`;
        });
        
        return result;
      } else {
        throw new Error('Format de réponse invalide - JSON non trouvé');
      }
    } catch (parseError) {
      console.warn('Impossible de parser la réponse JSON, création d\'une structure par défaut');
      console.warn('Réponse reçue:', response.substring(0, 200));
      
      // Si le parsing échoue, créer une structure par défaut
      return {
        Lune: "Analyse lunaire en cours... Les émotions sont en harmonie avec les cycles cosmiques.",
        Mercure: "Analyse de Mercure en cours... La communication est favorisée par les énergies planétaires.",
        Vénus: "Analyse de Vénus en cours... L'amour et les relations sont sous de bons auspices.",
        Mars: "Analyse de Mars en cours... L'énergie et la motivation sont au rendez-vous.",
        Ascendant: "Analyse de l'ascendant en cours... Votre personnalité rayonne de manière unique."
      };
    }
  } catch (error) {
    console.error('Erreur lors de la génération du profil astrologique:', error);
    throw new Error('Impossible de générer le profil astrologique');
  }
}

// Fonction de compatibilité qui retourne les deux réponses
export async function generateHoroscope(userData) {
  try {
    const dailyHoroscope = await generateDailyHoroscope(userData);
    const astroProfile = await generateAstroProfile(userData);
    
    return {
      horoscopeDuJour: dailyHoroscope,
      profilAstrologique: astroProfile
    };
  } catch (error) {
    console.error('Erreur lors de la génération de l\'horoscope:', error);
    throw new Error('Impossible de générer l\'horoscope');
  }
}

// Nettoie le texte en supprimant les caractères indésirables
export function cleanText(text) {
  if (!text || typeof text !== 'string') {
    return '';
  }
  
  let cleaned = text;
  
  // Supprimer les astérisques utilisés pour le formatage markdown (*, **, ***)
  cleaned = cleaned.replace(/\*{1,3}/g, '');
  
  // Supprimer les caractères indésirables : ', ", /, {, }
  cleaned = cleaned.replace(/['"\/{}]/g, '');
  
  // Remplacer les sauts de ligne par des espaces
  cleaned = cleaned.replace(/\n/g, ' ');
  cleaned = cleaned.replace(/\r/g, ' ');
  
  // Supprimer les séquences échappées \n, \", etc.
  cleaned = cleaned.replace(/\\n/g, ' ');
  cleaned = cleaned.replace(/\\"/g, '');
  cleaned = cleaned.replace(/\\'/g, '');
  cleaned = cleaned.replace(/\\{/g, '');
  cleaned = cleaned.replace(/\\}/g, '');
  
  // Nettoyer les espaces multiples
  cleaned = cleaned.replace(/[ \t]+/g, ' ');
  
  return cleaned.trim();
}

// Nettoie la réponse de l'IA et retourne un objet JavaScript si c'est du JSON, sinon du texte
export function cleanResponse(response) {
  if (!response || typeof response !== 'string') {
    return '';
  }
  
  let cleanedResponse = response.trim();
  
  // Supprimer les markdown code blocks
  cleanedResponse = cleanedResponse.replace(/```json\n?/g, '');
  cleanedResponse = cleanedResponse.replace(/```\n?/g, '');
  
  // Essayer de détecter et parser le JSON (seulement si ça ressemble vraiment à du JSON)
  // On cherche un JSON valide qui commence par { et se termine par }
  // D'abord essayer de trouver un JSON qui occupe toute la chaîne
  let jsonMatch = cleanedResponse.match(/^\s*\{[\s\S]*\}\s*$/);
  
  // Si pas trouvé, chercher un JSON n'importe où dans la chaîne (peut être entouré de texte)
  if (!jsonMatch) {
    jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
  }
  
  if (jsonMatch) {
    try {
      // Parser le JSON
      const jsonContent = jsonMatch[0].trim();
      const jsonData = JSON.parse(jsonContent);
      
      // Vérifier que c'est bien un objet JSON (pas juste du texte avec des accolades)
      if (typeof jsonData === 'object' && jsonData !== null && !Array.isArray(jsonData)) {
        // Nettoyer chaque valeur de chaîne dans le JSON
        const cleanedJsonData = {};
        for (const key in jsonData) {
          if (typeof jsonData[key] === 'string') {
            cleanedJsonData[key] = cleanText(jsonData[key]);
          } else if (typeof jsonData[key] === 'object' && jsonData[key] !== null && !Array.isArray(jsonData[key])) {
            // Si c'est un objet imbriqué, nettoyer récursivement
            const nestedCleaned = {};
            for (const nestedKey in jsonData[key]) {
              if (typeof jsonData[key][nestedKey] === 'string') {
                nestedCleaned[nestedKey] = cleanText(jsonData[key][nestedKey]);
              } else {
                nestedCleaned[nestedKey] = jsonData[key][nestedKey];
              }
            }
            cleanedJsonData[key] = nestedCleaned;
          } else {
            cleanedJsonData[key] = jsonData[key];
          }
        }
        
        // Retourner l'objet JavaScript nettoyé (pas de stringify)
        // Le contrôleur pourra l'utiliser directement dans le JSON de réponse
        return cleanedJsonData;
      } else {
        // Si ce n'est pas un objet JSON valide, nettoyer comme du texte
        return cleanText(cleanedResponse);
      }
    } catch (parseError) {
      // Si le parsing échoue, nettoyer le texte brut
      return cleanText(cleanedResponse);
    }
  } else {
    // Si pas de JSON détecté, nettoyer le texte directement
    return cleanText(cleanedResponse);
  }
}
