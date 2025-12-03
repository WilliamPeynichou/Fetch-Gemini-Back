/**
 * Calcule le signe astrologique à partir d'une date de naissance
 * @param {string|Date} birthdate - Date de naissance (format MySQL DATETIME ou Date)
 * @returns {string} Le signe astrologique (Bélier, Taureau, Gémeaux, etc.)
 */
export function getZodiacSign(birthdate) {
    let date;
    
    // Convertir la date en objet Date si c'est une string
    if (typeof birthdate === 'string') {
        // Si c'est au format MySQL DATETIME, remplacer l'espace par T
        const dateStr = birthdate.includes(' ') ? birthdate.replace(' ', 'T') : birthdate;
        date = new Date(dateStr);
    } else {
        date = birthdate;
    }
    
    const month = date.getMonth() + 1; // getMonth() retourne 0-11
    const day = date.getDate();
    
    // Déterminer le signe astrologique
    if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'Bélier';
    if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'Taureau';
    if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'Gémeaux';
    if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'Cancer';
    if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'Lion';
    if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'Vierge';
    if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'Balance';
    if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'Scorpion';
    if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'Sagittaire';
    if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Capricorne';
    if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'Verseau';
    if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 'Poissons';
    
    return 'Inconnu';
}

export function formatBirthdate(birthdate) {
    if (!birthdate) return '';
    
    let date;
    if (typeof birthdate === 'string') {
        const dateStr = birthdate.includes(' ') ? birthdate.replace(' ', 'T') : birthdate;
        date = new Date(dateStr);
    } else {
        date = birthdate;
    }
    
    return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

