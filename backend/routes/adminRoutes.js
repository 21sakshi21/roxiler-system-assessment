const express = require('express');
const router = express.Router();
const { authMiddleware, isAdmin } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

// Apply auth and admin middleware to all routes
router.use(authMiddleware, isAdmin);

router.get('/dashboard', adminController.getDashboardStats);
router.post('/users', adminController.addUser);
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserById);
router.post('/stores', adminController.addStore);
router.get('/stores', adminController.getAllStores);
router.get('/stores/:id', adminController.getStoreById);

module.exports = router;