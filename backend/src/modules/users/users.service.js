import pool from '../../db/pool.js';
import { transformUser } from '../../utils/transformers.js';

export async function getUserProfile(userId) {
    const { rows } = await pool.query(
        `SELECT u.*, bp.business_name FROM users u
         LEFT JOIN business_profiles bp ON bp.user_id = u.id
         WHERE u.id = $1`,
        [userId]
    );
    return transformUser(rows[0]);
}

export async function updateUserProfile(userId, { name }) {
    await pool.query('UPDATE users SET name = COALESCE($1, name) WHERE id = $2', [name, userId]);
    return getUserProfile(userId);
}
