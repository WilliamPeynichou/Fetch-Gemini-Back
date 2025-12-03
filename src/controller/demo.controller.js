import { pool } from '../config/db.js';

export async function searchUserSafe(req, res, next) {
    try {
        const { email } = req.params;
        const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
        return res.status(200).json({
            success: true,
            message: 'User found',
            user: rows[0]
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error searching user',
            error: error.message
        });
    }
}

export async function searchUserUnsafe(req, res, next) {
    try {
        const { email } = req.params;
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        return res.status(200).json({
            success: true,
            message: 'User found',
            user: rows[0]
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error searching user',
            error: error.message
        });
    }
}