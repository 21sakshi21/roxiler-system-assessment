const User = require('../models/User');
const Store = require('../models/Store');
const Rating = require('../models/Rating');
const { validateRegistration, validateStore } = require('../utils/validators');

exports.getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countTotal();
        const totalStores = await Store.countTotal();
        const totalRatings = await Rating.countTotal();

        res.json({
            totalUsers,
            totalStores,
            totalRatings
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ error: 'Server error fetching dashboard stats' });
    }
};

exports.addUser = async (req, res) => {
    try {
        const { error } = validateRegistration(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const { name, email, password, address, role } = req.body;

        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        const newUser = await User.create({ 
            name, 
            email, 
            password, 
            address, 
            role: role || 'user' 
        });

        res.status(201).json({
            message: 'User added successfully',
            userId: newUser.insertId
        });
    } catch (error) {
        console.error('Add user error:', error);
        res.status(500).json({ error: 'Server error adding user' });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const { name, email, address, role } = req.query;
        const users = await User.findAll({ name, email, address, role });
        
        // Get ratings for store owners
        const usersWithRatings = await Promise.all(users.map(async (user) => {
            if (user.role === 'owner') {
                const stores = await Store.findByOwnerId(user.id);
                const ratingPromises = stores.map(store => Rating.getAverageRating(store.id));
                const ratings = await Promise.all(ratingPromises);
                const avgRating = ratings.length > 0 
                    ? ratings.reduce((a, b) => a + b, 0) / ratings.length 
                    : 0;
                return { ...user, rating: Math.round(avgRating * 10) / 10 };
            }
            return user;
        }));

        res.json(usersWithRatings);
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Server error fetching users' });
    }
};

exports.getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (user.role === 'owner') {
            const stores = await Store.findByOwnerId(id);
            const ratingPromises = stores.map(store => Rating.getAverageRating(store.id));
            const ratings = await Promise.all(ratingPromises);
            const avgRating = ratings.length > 0 
                ? ratings.reduce((a, b) => a + b, 0) / ratings.length 
                : 0;
            user.rating = Math.round(avgRating * 10) / 10;
        }

        res.json(user);
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Server error fetching user' });
    }
};

exports.addStore = async (req, res) => {
    try {
        const { error } = validateStore(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const { name, email, address, owner_id } = req.body;

        const store = await Store.create({ name, email, address, owner_id });
        res.status(201).json({
            message: 'Store added successfully',
            storeId: store.insertId
        });
    } catch (error) {
        console.error('Add store error:', error);
        res.status(500).json({ error: 'Server error adding store' });
    }
};

exports.getAllStores = async (req, res) => {
    try {
        const { name, email, address } = req.query;
        const stores = await Store.findAll({ name, email, address });
        res.json(stores);
    } catch (error) {
        console.error('Get stores error:', error);
        res.status(500).json({ error: 'Server error fetching stores' });
    }
};

exports.getStoreById = async (req, res) => {
    try {
        const { id } = req.params;
        const store = await Store.findById(id);
        
        if (!store) {
            return res.status(404).json({ error: 'Store not found' });
        }

        res.json(store);
    } catch (error) {
        console.error('Get store error:', error);
        res.status(500).json({ error: 'Server error fetching store' });
    }
};