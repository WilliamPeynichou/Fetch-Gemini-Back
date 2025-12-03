import jwt from 'jsonwebtoken';

// var de l'environnement
import { env } from '../config/env.js';

// outil de connection 
import { pool } from '../db/index.js';

export async function authenticate(req, res, next) {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        if (!token) {
            return res.status(401).json({ message: 'pa dtoken' });
        }
        const payload = jwt.verify(token, env.JWT_SECRET);
        const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [payload.userId]);
        if (!rows[0]) {
            return res.status(401).json({ message: 'utilisateur non trouvé' });
        }
        req.user = rows[0];
        next();
    } catch (error) {
        return res.status(401).json({ message: 'token invalide', error: error.message });
    }
}
