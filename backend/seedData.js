const db = require('./config/db');
const bcrypt = require('bcryptjs');

async function seedData() {
    try {
        console.log('⏳ Seeding database with validation-compliant sample data...');

        // 1. Create test users (Ensuring Names satisfy the 20-60 characters constraint)
        const users = [
            {
                name: 'Alexander Montgomery J', // 22 characters - Valid[cite: 1]
                email: 'user1@test.com',
                password: await bcrypt.hash('User@123', 10),
                address: '742 Evergreen Terrace, Sector 4, Innovation Hub, Metro City, 400001',
                role: 'user'
            },
            {
                name: 'Alexander Montgomery Smith', // 26 characters - Valid[cite: 1]
                email: 'user2@test.com',
                password: await bcrypt.hash('User@789', 10),
                address: '123 Main Street, Suite 400',
                role: 'user'
            },
            {
                name: 'Authorized Store Owner One', // 26 characters - Valid[cite: 1]
                email: 'owner1@test.com',
                password: await bcrypt.hash('Owner@456', 10),
                address: '789 Owner Road, City',
                role: 'owner'
            }
        ];

        for (const user of users) {
            await db.execute(
                'INSERT IGNORE INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
                [user.name, user.email, user.password, user.address, user.role]
            );
        }

        // Get owner ID dynamically
        const [owner] = await db.execute('SELECT id FROM users WHERE email = ?', ['owner1@test.com']);
        const ownerId = owner[0]?.id;

        // 2. Create stores
        const stores = [
            {
                name: 'SuperMart Mega Outlet',
                email: 'supermart@store.com',
                address: '123 Market Street, City',
                owner_id: ownerId
            },
            {
                name: 'TechHub Enterprise Solutions',
                email: 'techhub@store.com',
                address: '456 Innovation Drive, City',
                owner_id: ownerId
            },
            {
                name: 'GreenGrocer Organic Farms',
                email: 'greengrocer@store.com',
                address: '789 Organic Lane, City',
                owner_id: ownerId
            }
        ];

        for (const store of stores) {
            await db.execute(
                'INSERT IGNORE INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
                [store.name, store.email, store.address, store.owner_id]
            );
        }

        // Get store IDs and user IDs
        const [storeRows] = await db.execute('SELECT id FROM stores');
        const [userRows] = await db.execute('SELECT id FROM users WHERE role = "user"');

        // 3. Add sample numeric ratings (Purely 1 to 5 values)[cite: 1]
        const ratings = [
            { store: 0, user: 0, rating: 5 },
            { store: 0, user: 1, rating: 4 },
            { store: 1, user: 0, rating: 3 },
            { store: 1, user: 1, rating: 5 },
            { store: 2, user: 0, rating: 4 },
        ];

        for (const ratingData of ratings) {
            const storeId = storeRows[ratingData.store]?.id;
            const userId = userRows[ratingData.user]?.id;
            if (storeId && userId) {
                await db.execute(
                    'INSERT IGNORE INTO ratings (store_id, user_id, rating) VALUES (?, ?, ?)',
                    [storeId, userId, ratingData.rating]
                );
            }
        }

        console.log('✅ Test data seeded successfully!');
        console.log('\n🚀 Available Test Accounts:');
        console.log('Admin:   admin@roxiler.com / Admin@123');
        console.log('User 1:  user1@test.com / User@123');
        console.log('User 2:  user2@test.com / User@789');
        console.log('Owner:   owner1@test.com / Owner@456');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding data:', error);
        process.exit(1);
    }
}

seedData();