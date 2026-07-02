const db = require('../config/db');

class Rating {
    static async create(ratingData) {
        const { store_id, user_id, rating } = ratingData;
        const [result] = await db.execute(
            'INSERT INTO ratings (store_id, user_id, rating) VALUES (?, ?, ?)',
            [store_id, user_id, rating]
        );
        return result;
    }

    static async findByUserAndStore(userId, storeId) {
        const [rows] = await db.execute(
            'SELECT * FROM ratings WHERE user_id = ? AND store_id = ?',
            [userId, storeId]
        );
        return rows[0];
    }

    static async update(id, rating) {
        const [result] = await db.execute(
            'UPDATE ratings SET rating = ? WHERE id = ?',
            [rating, id]
        );
        return result;
    }

    static async delete(id) {
        const [result] = await db.execute('DELETE FROM ratings WHERE id = ?', [id]);
        return result;
    }

    static async findByStoreId(storeId) {
        const [rows] = await db.execute(`
            SELECT r.*, u.name as user_name, u.email as user_email
            FROM ratings r
            JOIN users u ON r.user_id = u.id
            WHERE r.store_id = ?
            ORDER BY r.created_at DESC
        `, [storeId]);
        return rows;
    }

    static async findByUserId(userId) {
        const [rows] = await db.execute(`
            SELECT r.*, s.name as store_name
            FROM ratings r
            JOIN stores s ON r.store_id = s.id
            WHERE r.user_id = ?
            ORDER BY r.created_at DESC
        `, [userId]);
        return rows;
    }

    static async countTotal() {
        const [rows] = await db.execute('SELECT COUNT(*) as count FROM ratings');
        return rows[0].count;
    }

    static async getAverageRating(storeId) {
        const [rows] = await db.execute(
            'SELECT COALESCE(AVG(rating), 0) as average FROM ratings WHERE store_id = ?',
            [storeId]
        );
        return rows[0].average;
    }

    static async getStoreRatingsWithUsers(storeId) {
        const [rows] = await db.execute(`
            SELECT r.*, u.id as user_id, u.name, u.email, u.address
            FROM ratings r
            JOIN users u ON r.user_id = u.id
            WHERE r.store_id = ?
            ORDER BY r.created_at DESC
        `, [storeId]);
        return rows;
    }
}

module.exports = Rating;