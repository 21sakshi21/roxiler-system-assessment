const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const userController = require('../controllers/userController');
const ratingController = require('../controllers/ratingController');

router.use(authMiddleware);

router.put('/change-password', userController.changePassword);
router.put('/profile', userController.updateProfile); 
router.get('/stores', userController.getAllStores);
router.post('/stores/:storeId/ratings', ratingController.submitRating);
router.get('/stores/:storeId/rating', ratingController.getUserRating);
router.delete('/stores/:storeId/ratings', ratingController.deleteRating);

module.exports = router;