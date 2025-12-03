# Architecture et Logique du Projet

## 📋 Vue d'ensemble

**exo_express_auth** est une API REST construite avec Express.js qui combine authentification utilisateur et services d'intelligence artificielle pour générer des horoscopes personnalisés. Le projet utilise l'API Gemini de Google pour générer du contenu astrologique basé sur les informations de l'utilisateur.

### Technologies principales
- **Backend** : Express.js 5.1.0
- **Base de données** : MySQL (via mysql2)
- **Authentification** : JWT (jsonwebtoken)
- **IA** : Google Generative AI (Gemini 2.0 Flash)
- **Sécurité** : bcrypt pour le hachage des mots de passe

---

## 🏗️ Architecture Technique

### Pattern architectural
Le projet suit une architecture en couches (layered architecture) :

```
┌─────────────────────────────────────┐
│         Routes (Endpoints)          │
├─────────────────────────────────────┤
│      Middleware (Authentification)   │
├─────────────────────────────────────┤
│      Controllers (Logique métier)    │
├─────────────────────────────────────┤
│      Services (Business Logic)      │
├─────────────────────────────────────┤
│      Database (MySQL)                │
└─────────────────────────────────────┘
```

### Flux de requête
1. **Requête HTTP** → Route
2. **Middleware** → Vérification authentification (si nécessaire)
3. **Controller** → Validation des données, orchestration
4. **Service** → Logique métier, appels API externes
5. **Database** → Accès aux données
6. **Response** → Retour au client

---

## 📁 Structure des Dossiers

```
exo_express_auth/
├── src/
│   ├── app.js                 # Configuration Express et middlewares globaux
│   ├── server.js              # Point d'entrée de l'application
│   │
│   ├── config/
│   │   └── env.js             # Gestion des variables d'environnement
│   │
│   ├── routes/
│   │   ├── auth.routes.js     # Routes d'authentification
│   │   ├── ai.routes.js       # Routes pour les services IA
│   │   ├── users.routes.js    # Routes pour les utilisateurs
│   │   └── demo.routes.js     # Routes de démonstration
│   │
│   ├── middleware/
│   │   └── auth.middleware.js # Middleware d'authentification JWT
│   │
│   ├── controller/
│   │   ├── auth.controller.js      # Contrôleurs d'authentification
│   │   ├── ai.controller.js        # Contrôleurs pour les services IA
│   │   ├── tipsMood.controller.js   # Contrôleur pour les conseils de mood
│   │   └── demo.controller.js      # Contrôleurs de démonstration
│   │
│   ├── services/
│   │   ├── auth.service.js     # Service d'authentification
│   │   └── ai.service.js       # Service d'intelligence artificielle
│   │
│   ├── db/
│   │   ├── index.js            # Configuration de la connexion MySQL
│   │   └── migrate*.js         # Scripts de migration de base de données
│   │
│   └── utils/
│       └── astrology.js        # Utilitaires pour les calculs astrologiques
│
├── package.json
└── database.sql                # Schéma de base de données
```

---

## 🔐 Système d'Authentification

### Flux d'authentification

#### 1. Inscription (`POST /api/auth/register`)
```
Client → Route → Controller → Service → Database
                                    ↓
                              Hash password (bcrypt)
                                    ↓
                              Création utilisateur
                                    ↓
                              Retour JWT token
```

#### 2. Connexion (`POST /api/auth/login`)
```
Client → Route → Controller → Service → Database
                                    ↓
                              Vérification credentials
                                    ↓
                              Comparaison password (bcrypt)
                                    ↓
                              Génération JWT token
```

#### 3. Authentification des requêtes
```
Requête → Middleware authenticate
              ↓
         Extraction token du header
              ↓
         Vérification JWT
              ↓
         Récupération utilisateur en DB
              ↓
         Ajout req.user
              ↓
         Next()
```

### Middleware `authenticate`
- Vérifie la présence du token dans le header `Authorization`
- Valide le token JWT avec la clé secrète
- Récupère l'utilisateur depuis la base de données
- Ajoute l'utilisateur à `req.user` pour les routes suivantes

---

## 🤖 Services d'Intelligence Artificielle

### Architecture du service IA

Le service IA utilise l'API Gemini 2.0 Flash de Google pour générer du contenu astrologique personnalisé.

### Fonctions principales

#### 1. `generateContent(promptAstro)`
- **Rôle** : Fonction générique pour appeler l'API Gemini
- **Paramètres** : Prompt texte
- **Retour** : Réponse texte de l'IA
- **Gestion d'erreurs** : Quota, sécurité, clé API

#### 2. `generateDailyHoroscope(userData)`
- **Rôle** : Génère un horoscope du jour (200 mots)
- **Paramètres** : `{ dateOfBirth, zodiacSign, gender }`
- **Processus** :
  1. Construction du prompt avec les informations utilisateur
  2. Appel à `generateContent`
  3. Nettoyage du texte avec `cleanText`
- **Retour** : Texte d'horoscope nettoyé

#### 3. `generateAstroProfile(userData)`
- **Rôle** : Génère un profil astrologique détaillé (JSON)
- **Paramètres** : `{ dateOfBirth, zodiacSign, gender }`
- **Processus** :
  1. Construction du prompt demandant un JSON structuré
  2. Appel à `generateContent`
  3. Parsing du JSON retourné
  4. Nettoyage de chaque valeur avec `cleanText`
- **Retour** : Objet avec clés `{ Lune, Mercure, Vénus, Mars, Ascendant }`

#### 4. `generateHoroscope(userData)`
- **Rôle** : Fonction de compatibilité générant les deux types
- **Retour** : `{ horoscopeDuJour, profilAstrologique }`

### Fonctions de nettoyage

#### `cleanText(text)`
- Supprime les caractères indésirables : `*`, `"`, `'`, `/`, `{`, `}`
- Remplace les sauts de ligne par des espaces
- Supprime les séquences échappées (`\n`, `\"`, etc.)
- Nettoie les espaces multiples

#### `cleanResponse(response)`
- Détecte si la réponse contient du JSON
- Si JSON : parse, nettoie chaque valeur, reconstruit le JSON
- Si texte : applique `cleanText`
- Supprime les markdown code blocks

---

## 🌐 Endpoints API

### Authentification (`/api/auth`)

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| POST | `/register` | ❌ | Inscription d'un nouvel utilisateur |
| POST | `/login` | ❌ | Connexion et obtention du token JWT |
| GET | `/profil` | ✅ | Récupération du profil utilisateur |

### Intelligence Artificielle (`/api/ai`)

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| POST | `/ask` | ✅ | Envoie un prompt personnalisé à Gemini |
| GET | `/horoscope/daily` | ✅ | Génère l'horoscope du jour (texte 200 mots) |
| GET | `/horoscope/profile` | ✅ | Génère le profil astrologique détaillé (JSON) |
| GET | `/horoscope` | ✅ | Génère les deux types d'horoscope combinés |
| POST | `/mood-tips` | ✅ | Génère 2 conseils de mood basés sur l'horoscope |

### Exemple de requête

**POST `/api/ai/mood-tips`**
```json
{
  "mood": "stressé"
}
```

**Réponse**
```json
{
  "success": true,
  "message": "Conseils de mood générés avec succès",
  "data": {
    "signeAstrologique": "Scorpion",
    "mood": "stressé",
    "conseil1": "Premier conseil personnalisé...",
    "conseil2": "Deuxième conseil personnalisé...",
    "horoscopeDuJour": "Aperçu de l'horoscope..."
  }
}
```

---

## 🗄️ Base de Données

### Configuration
- **SGBD** : MySQL
- **Pool de connexions** : 10 connexions maximum
- **Gestion** : mysql2/promise pour les requêtes asynchrones

### Structure de la table `users`
```sql
- id (INT, AUTO_INCREMENT, PRIMARY KEY)
- email (VARCHAR, UNIQUE)
- password (VARCHAR) -- Hashé avec bcrypt
- birthdate (DATETIME) -- Date et heure de naissance
- gender (VARCHAR) -- Genre de l'utilisateur
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Migrations
Le projet contient plusieurs scripts de migration :
- `add-birthdate-columns.js` : Ajout de la colonne birthdate
- `add-gender-column.js` : Ajout de la colonne gender
- `add-time-to-birthdate.js` : Ajout de l'heure à birthdate
- `make-birthdate-required.js` : Rend birthdate obligatoire
- `fix-auto-increment.js` : Correction de l'auto-increment

---

## 🔧 Utilitaires

### `astrology.js`

#### `getZodiacSign(birthdate)`
- **Rôle** : Calcule le signe astrologique à partir d'une date de naissance
- **Logique** : Utilise le mois et le jour pour déterminer le signe
- **Retour** : Nom du signe (ex: "Bélier", "Scorpion")

#### `formatBirthdate(birthdate)`
- **Rôle** : Formate une date de naissance en français
- **Format** : "17 novembre 1998 à 11:00"
- **Retour** : Chaîne formatée

---

## 🔒 Sécurité

### Mesures implémentées

1. **Hachage des mots de passe**
   - Utilisation de bcrypt avec salt automatique
   - Les mots de passe ne sont jamais stockés en clair

2. **Authentification JWT**
   - Tokens signés avec une clé secrète
   - Expiration gérée par le client
   - Vérification à chaque requête protégée

3. **Validation des données**
   - Vérification des champs requis
   - Validation des formats (email, etc.)

4. **Gestion des erreurs**
   - Messages d'erreur génériques en production
   - Détails des erreurs en développement
   - Gestion spécifique des erreurs API Gemini

5. **CORS**
   - Configuration pour autoriser les requêtes cross-origin
   - À configurer selon l'environnement de production

---

## 📊 Flux de Données

### Génération d'horoscope du jour

```
1. Client → GET /api/ai/horoscope/daily
2. Middleware authenticate → Vérification token
3. Controller → Validation birthdate utilisateur
4. Controller → Calcul zodiacSign avec astrology.js
5. Service → generateDailyHoroscope(userData)
6. Service → Construction prompt personnalisé
7. Service → Appel API Gemini
8. Service → Nettoyage réponse (cleanText)
9. Controller → Formatage réponse JSON
10. Client ← Réponse avec horoscope
```

### Génération de conseils de mood

```
1. Client → POST /api/ai/mood-tips { mood: "stressé" }
2. Middleware authenticate → Vérification token
3. Controller → Validation mood et birthdate
4. Service → generateDailyHoroscope() → Horoscope du jour
5. Service → Construction prompt combinant horoscope + mood
6. Service → Appel API Gemini pour conseils
7. Service → Parsing JSON réponse
8. Service → Nettoyage chaque conseil (cleanText)
9. Controller → Formatage réponse avec 2 conseils
10. Client ← Réponse avec conseils personnalisés
```

---

## 🚀 Démarrage du Projet

### Variables d'environnement requises

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=nom_base_de_donnees
DB_USER=utilisateur_db
DB_PASSWORD=mot_de_passe_db
JWT_SECRET=clé_secrète_jwt
GEMINI_API_KEY=clé_api_gemini
```

### Commandes disponibles

```bash
# Développement (avec nodemon)
npm run dev

# Production
npm start

# Migrations
npm run migrate
npm run migrate:birthdate
npm run migrate:gender
# ... autres migrations
```

---

## 📝 Notes Techniques

### Gestion des erreurs API Gemini

Le service IA gère spécifiquement :
- **Quota dépassé** : Message d'erreur explicite
- **Clé API invalide** : Vérification de la configuration
- **Contenu bloqué** : Filtres de sécurité Gemini
- **Erreurs réseau** : Gestion des timeouts

### Nettoyage des réponses IA

Le système de nettoyage garantit :
- Suppression des caractères markdown (`*`, `**`, etc.)
- Suppression des caractères spéciaux (`"`, `'`, `/`, `{`, `}`)
- Remplacement des sauts de ligne par des espaces
- Préservation de la structure JSON valide
- Nettoyage récursif des objets imbriqués

### Performance

- **Pool de connexions MySQL** : Limite de 10 connexions simultanées
- **Appels API Gemini** : Asynchrones pour ne pas bloquer le serveur
- **Cache** : Non implémenté (à considérer pour la production)

---

## 🔮 Améliorations Futures

1. **Cache** : Mise en cache des horoscopes générés par jour
2. **Rate limiting** : Limitation du nombre de requêtes par utilisateur
3. **Validation** : Utilisation de bibliothèques comme Joi ou Zod
4. **Tests** : Ajout de tests unitaires et d'intégration
5. **Logging** : Système de logs structuré (Winston, Pino)
6. **Documentation API** : Swagger/OpenAPI
7. **Websockets** : Pour les mises à jour en temps réel

---

## 📚 Dépendances Principales

- **express** : Framework web
- **mysql2** : Driver MySQL asynchrone
- **jsonwebtoken** : Génération et vérification de tokens JWT
- **bcrypt** : Hachage sécurisé des mots de passe
- **@google/generative-ai** : SDK pour l'API Gemini
- **cors** : Gestion CORS
- **morgan** : Logging HTTP
- **dotenv** : Gestion des variables d'environnement

---

*Documentation générée le $(date)*

