const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  getAdminStats,
  updateOrderStatus,
} = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.use(authMiddleware);

router.post('/', createOrder);
router.get('/my-orders', getMyOrders);
router.get('/admin/stats', adminMiddleware, getAdminStats);
router.get('/', adminMiddleware, getAllOrders);
router.get('/:id', getOrderById);
router.patch('/:id/status', adminMiddleware, updateOrderStatus);

module.exports = router;
