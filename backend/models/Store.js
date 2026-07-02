const db = require('../config/db');

class Store {
    static async create(storeData) {
        const { name, email, address, owner_id } = storeData;
        const [result] = await db.execute(
            'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
            [name, email, address, owner_id || null]
        );
        return result;
    }

    static async findAll(filters = {}) {
        let query = `
            SELECT s.id,
                   ANY_VALUE(s.name) as name,
                   ANY_VALUE(s.email) as email,
                   ANY_VALUE(s.address) as address,
                   ANY_VALUE(s.owner_id) as owner_id,
                   ANY_VALUE(s.created_at) as created_at,
                   COALESCE(AVG(r.rating), 0) as average_rating,
                   COUNT(r.id) as total_ratings,
                   ANY_VALUE(u.name) as owner_name
            FROM stores s
            LEFT JOIN ratings r ON s.id = r.store_id
            LEFT JOIN users u ON s.owner_id = u.id
            WHERE 1=1
        `;
        const params = [];

        if (filters.name) {
            query += ' AND s.name LIKE ?';
            params.push(`%${filters.name}%`);
        }
        if (filters.email) {
            query += ' AND s.email LIKE ?';
            params.push(`%${filters.email}%`);
        }
        if (filters.address) {
            query += ' AND s.address LIKE ?';
            params.push(`%${filters.address}%`);
        }

        query += ' GROUP BY s.id ORDER BY created_at DESC';
        
        const [rows] = await db.execute(query, params);
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.execute(`
            SELECT s.id,
                   ANY_VALUE(s.name) as name,
                   ANY_VALUE(s.email) as email,
                   ANY_VALUE(s.address) as address,
                   ANY_VALUE(s.owner_id) as owner_id,
                   ANY_VALUE(s.created_at) as created_at,
                   COALESCE(AVG(r.rating), 0) as average_rating,
                   COUNT(r.id) as total_ratings,
                   ANY_VALUE(u.name) as owner_name
            FROM stores s
            LEFT JOIN ratings r ON s.id = r.store_id
            LEFT JOIN users u ON s.owner_id = u.id
            WHERE s.id = ?
            GROUP BY s.id
        `, [id]);
        return rows[0];
    }

    static async findByOwnerId(ownerId) {
        const [rows] = await db.execute(`
            SELECT s.id,
                   ANY_VALUE(s.name) as name,
                   ANY_VALUE(s.email) as email,
                   ANY_VALUE(s.address) as address,
                   ANY_VALUE(s.owner_id) as owner_id,
                   ANY_VALUE(s.created_at) as created_at,
                   COALESCE(AVG(r.rating), 0) as average_rating,
                   COUNT(r.id) as total_ratings
            FROM stores s
            LEFT JOIN ratings r ON s.id = r.store_id
            WHERE s.owner_id = ?
            GROUP BY s.id
        `, [ownerId]);
        return rows;
    }

    static async update(id, storeData) {
        const { name, email, address, owner_id } = storeData;
        const [result] = await db.execute(
            'UPDATE stores SET name = ?, email = ?, address = ?, owner_id = ? WHERE id = ?',
            [name, email, address, owner_id, id]
        );
        return result;
    }

    static async delete(id) {
        const [result] = await db.execute('DELETE FROM stores WHERE id = ?', [id]);
        return result;
    }

    static async countTotal() {
        const [rows] = await db.execute('SELECT COUNT(*) as count FROM stores');
        return rows[0].count;
    }

    static async getStoresWithRatings(userId) {
        const [rows] = await db.execute(`
            SELECT s.id,
                   ANY_VALUE(s.name) as name,
                   ANY_VALUE(s.email) as email,
                   ANY_VALUE(s.address) as address,
                   ANY_VALUE(s.owner_id) as owner_id,
                   ANY_VALUE(s.created_at) as created_at,
                   COALESCE(AVG(all_r.rating), 0) as average_rating,
                   MAX(user_r.rating) as user_rating
            FROM stores s
            LEFT JOIN ratings all_r ON s.id = all_r.store_id
            LEFT JOIN ratings user_r ON s.id = user_r.store_id AND user_r.user_id = ?
            GROUP BY s.id
            ORDER BY name ASC
        `, [userId]);
        return rows;
    }
}

module.exports = Store;