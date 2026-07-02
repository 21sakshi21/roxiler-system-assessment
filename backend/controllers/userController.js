const User = require('../models/User');
const Store = require('../models/Store');
const Rating = require('../models/Rating');
const bcrypt = require('bcryptjs');
const { validatePassword } = require('../utils/validators');

// Handle password updates for users
exports.changePassword = async (req, res) => {
    try {
        const { error } = validatePassword(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const { currentPassword, newPassword } = req.body;
        const userId = req.user.id;

        const user = await User.findById(userId);
        const fullUser = await User.findByEmail(user.email);
        
        const isMatch = await bcrypt.compare(currentPassword, fullUser.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Current password is incorrect' });
        }

        await User.updatePassword(userId, newPassword);
        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ error: 'Server error changing password' });
    }
};

// FIX: Update User Profile (Name and Address)
exports.updateProfile = async (req, res) => {
    try {
        const { name, address } = req.body;
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Keep existing values if fields aren't provided, and preserve their system role
        const updatedData = {
            name: name || user.name,
            address: address || user.address,
            role: user.role
        };

        await User.update(userId, updatedData);

        res.json({ 
            message: 'Profile updated successfully',
            user: {
                id: userId,
                name: updatedData.name,
                address: updatedData.address,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Server error updating profile' });
    }
};

// Fetch all stores and filter them dynamically by name, address, or email
exports.getAllStores = async (req, res) => {
    try {
        const { name, address, email } = req.query;
        const stores = await Store.getStoresWithRatings(req.user.id);
        
        let filteredStores = stores;

        if (name) {
            filteredStores = filteredStores.filter(store => 
                store.name.toLowerCase().includes(name.toLowerCase())
            );
        }

        if (address) {
            filteredStores = filteredStores.filter(store => 
                store.address.toLowerCase().includes(address.toLowerCase())
            );
        }

        if (email) {
            filteredStores = filteredStores.filter(store => 
                store.email && store.email.toLowerCase().includes(email.toLowerCase())
            );
        }

        res.json(filteredStores);
    } catch (error) {
        console.error('Get stores error:', error);
        res.status(500).json({ error: 'Server error fetching stores' });
    }
};