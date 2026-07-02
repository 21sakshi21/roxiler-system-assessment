const Rating = require('../models/Rating');
const Store = require('../models/Store');
const { validateRating } = require('../utils/validators');

exports.submitRating = async (req, res) => {
    try {
        const { error } = validateRating(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const { storeId } = req.params;
        const { rating } = req.body; 
        const userId = req.user.id;

        // Check if store exists
        const store = await Store.findById(storeId);
        if (!store) {
            return res.status(404).json({ error: 'Store not found' });
        }

        // Check if user already rated this store
        const existingRating = await Rating.findByUserAndStore(userId, storeId);
        
        let result;
        if (existingRating) {
            // Update existing numeric rating
            await Rating.update(existingRating.id, rating);
            result = { message: 'Rating updated successfully' };
        } else {
            // Create new numeric rating
            await Rating.create({ store_id: storeId, user_id: userId, rating });
            result = { message: 'Rating submitted successfully' };
        }

        // Get updated average
        const average = await Rating.getAverageRating(storeId);
        res.json({ ...result, averageRating: Math.round(average * 10) / 10 });
    } catch (error) {
        console.error('Submit rating error:', error);
        res.status(500).json({ error: 'Server error submitting rating' });
    }
};

exports.getUserRating = async (req, res) => {
    try {
        const { storeId } = req.params;
        const userId = req.user.id;

        const rating = await Rating.findByUserAndStore(userId, storeId);
        res.json({ rating: rating ? rating.rating : null });
    } catch (error) {
        console.error('Get user rating error:', error);
        res.status(500).json({ error: 'Server error fetching rating' });
    }
};

exports.deleteRating = async (req, res) => {
    try {
        const { storeId } = req.params;
        const userId = req.user.id;

        const rating = await Rating.findByUserAndStore(userId, storeId);
        if (!rating) {
            return res.status(404).json({ error: 'Rating not found' });
        }

        await Rating.delete(rating.id);
        const average = await Rating.getAverageRating(storeId);
        
        res.json({ 
            message: 'Rating deleted successfully',
            averageRating: Math.round(average * 10) / 10
        });
    } catch (error) {
        console.error('Delete rating error:', error);
        res.status(500).json({ error: 'Server error deleting rating' });
    }
};

exports.getStoreRatings = async (req, res) => {
    try {
        const { storeId } = req.params;
        
        const ratings = await Rating.findByStoreId(storeId);
        const average = await Rating.getAverageRating(storeId);

        res.json({
            ratings,
            averageRating: Math.round(average * 10) / 10,
            totalRatings: ratings.length
        });
    } catch (error) {
        console.error('Get store ratings error:', error);
        res.status(500).json({ error: 'Server error fetching ratings' });
    }
};