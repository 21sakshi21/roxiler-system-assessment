const Store = require('../models/Store');
const Rating = require('../models/Rating');

exports.getOwnerDashboard = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Get owner's stores
        const stores = await Store.findByOwnerId(userId);
        
        if (stores.length === 0) {
            return res.json({
                stores: [],
                averageRating: 0,
                totalRatings: 0,
                message: 'No stores found for this owner'
            });
        }

        // Get ratings for all stores
        let allRatings = [];
        let totalRatings = 0;
        let totalRatingSum = 0;

        for (const store of stores) {
            const ratings = await Rating.findByStoreId(store.id);
            allRatings = allRatings.concat(ratings);
            totalRatings += ratings.length;
            
            // Calculate sum for average
            ratings.forEach(r => {
                totalRatingSum += r.rating;
            });
        }

        const averageRating = totalRatings > 0 
            ? Math.round((totalRatingSum / totalRatings) * 10) / 10
            : 0;

        // Get unique users who rated
        const uniqueUsers = [...new Map(allRatings.map(r => 
            [r.user_id, { name: r.user_name, email: r.user_email }]
        )).values()];

        res.json({
            stores: stores.map(store => ({
                ...store,
                ratings: allRatings.filter(r => r.store_id === store.id)
            })),
            averageRating,
            totalRatings,
            totalStores: stores.length,
            usersWhoRated: uniqueUsers
        });
    } catch (error) {
        console.error('Owner dashboard error:', error);
        res.status(500).json({ error: 'Server error fetching dashboard data' });
    }
};

exports.getStoreRatingsForOwner = async (req, res) => {
    try {
        const userId = req.user.id;
        const { storeId } = req.params;

        // Verify ownership
        const stores = await Store.findByOwnerId(userId);
        const store = stores.find(s => s.id === parseInt(storeId));
        
        if (!store) {
            return res.status(403).json({ error: 'You do not own this store' });
        }

        const ratings = await Rating.findByStoreId(storeId);
        const average = await Rating.getAverageRating(storeId);

        res.json({
            ratings,
            averageRating: Math.round(average * 10) / 10,
            storeName: store.name
        });
    } catch (error) {
        console.error('Get store ratings error:', error);
        res.status(500).json({ error: 'Server error fetching ratings' });
    }
};

// Add this at the bottom of your ownerController.js

exports.updateStore = async (req, res) => {
    try {
        const userId = req.user.id;
        const { storeId } = req.params;
        const { name, email, address } = req.body;

        // Verify ownership first
        const stores = await Store.findByOwnerId(userId);
        const store = stores.find(s => s.id === parseInt(storeId));
        
        if (!store) {
            return res.status(403).json({ error: 'You do not have permission to modify this store' });
        }

        // Use your model's existing update method
        // Keeping owner_id the same to preserve ownership
        await Store.update(storeId, {
            name,
            email,
            address,
            owner_id: userId
        });

        res.json({ message: 'Store profile updated successfully!' });
    } catch (error) {
        console.error('Update store error:', error);
        res.status(500).json({ error: 'Server error updating store info' });
    }
};