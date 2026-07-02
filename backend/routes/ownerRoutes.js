const express = require('express');
const router = express.Router();
const { authMiddleware, isOwner } = require('../middleware/auth');
const ownerController = require('../controllers/ownerController');

router.use(authMiddleware, isOwner);

router.get('/dashboard', ownerController.getOwnerDashboard);
router.get('/stores/:storeId/ratings', ownerController.getStoreRatingsForOwner);

// ADD THIS LINE HERE TO BIND THE UPDATE LOGIC
router.put('/store/:storeId', ownerController.updateStore);

module.exports = router;