-- Script SQL pour créer/corriger la table users
-- Exécutez ce script dans votre base de données MySQL

-- Supprimer la table si elle existe déjà (ATTENTION: supprime toutes les données)
-- DÉCOMMENTEZ LA LIGNE SUIVANTE SEULEMENT SI VOUS VOULEZ RECRÉER LA TABLE
-- DROP TABLE IF EXISTS users;

-- Créer la table users avec AUTO_INCREMENT sur l'id
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    birthdate DATE NULL,
    born_location VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Si la table existe déjà, ajoutez ces colonnes :
-- ALTER TABLE users ADD COLUMN birthdate DATE NULL;
-- ALTER TABLE users ADD COLUMN born_location VARCHAR(255) NULL;

-- Si la table existe déjà sans AUTO_INCREMENT, utilisez cette commande pour modifier la colonne id:
-- ALTER TABLE users MODIFY id INT AUTO_INCREMENT PRIMARY KEY;

