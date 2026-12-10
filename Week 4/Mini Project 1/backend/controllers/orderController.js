const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');

const validateShippingAddress = (address) => {
  if (!address || typeof address !== 'object') {
    return 'Shipping address is required.';
  }
  const requiredFields = [
    ['fullName', 'Full name'],
    ['phone', 'Phone number'],
    ['street', 'Street address'],
    ['city', 'City'],
    ['state', 'State'],
    ['postalCode', 'Postal code'],
  ];

  for (const [key, label] of requiredFields) {
    if (!address[key] || !String(address[key]).trim()) {
      return `${label} is required.`;
    }
  }

  return null;
};

const normalizeAddress = (address) => ({
  fullName: String(address.fullName).trim(),
  phone: String(address.phone).trim(),
  street: String(address.street).trim(),
  city: String(address.city).trim(),
  state: String(address.state).trim(),
  postalCode: String(address.postalCode).trim(),
  country: address.country ? String(address.country).trim() : 'India',
});

const createOrderWithoutTransaction = async (userId, shippingAddress, paymentMethod) => {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    const err = new Error('Your shopping cart is empty.');
    err.statusCode = 400;
    throw err;
  }

  const decremented = [];
  const orderItems = [];
  let totalAmount = 0;

  try {
    for (const cartItem of cart.items) {
      if (!cartItem.product) {
        const err = new Error('One or more products in your cart are no longer available.');
        err.statusCode = 400;
        throw err;
      }

      const updatedProduct = await Product.findOneAndUpdate(
        { _id: cartItem.product._id, stock: { $gte: cartItem.quantity } },
        { $inc: { stock: -cartItem.quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        const currentProduct = await Product.findById(cartItem.product._id);
        const available = currentProduct ? currentProduct.stock : 0;
        const err = new Error(
          `Insufficient stock for "${cartItem.product.name}". Available: ${available}, requested: ${cartItem.quantity}.`
        );
        err.statusCode = 400;
        throw err;
      }

      decremented.push({ productId: updatedProduct._id, quantity: cartItem.quantity });

      const unitPrice = Number(updatedProduct.price);
      totalAmount += unitPrice * cartItem.quantity;

      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image: updatedProduct.image,
        quantity: cartItem.quantity,
        price: unitPrice,
      });
    }

    const order = await Order.create({
      user: userId,
      items: orderItems,
      shippingAddress: normalizeAddress(shippingAddress),
      totalAmount: Number(totalAmount.toFixed(2)),
      status: 'Pending',
      paymentMethod,
    });

    cart.items = [];
    await cart.save();

    return order;
  } catch (error) {
    // Roll back stock decrements if any step failed
    for (const entry of decremented) {
      await Product.updateOne(
        { _id: entry.productId },
        { $inc: { stock: entry.quantity } }
      );
    }
    throw error;
  }
};

// POST /api/orders
const createOrder = async (req, res) => {
  const { shippingAddress, paymentMethod = 'Cash on Delivery (COD)' } = req.body;

  const addressError = validateShippingAddress(shippingAddress);
  if (addressError) {
    return res.status(400).json({ message: addressError });
  }

  if (paymentMethod !== 'Cash on Delivery (COD)') {
    return res.status(400).json({
      message: 'Only Cash on Delivery (COD) is supported for this store.',
    });
  }

  let session;
  try {
    session = await mongoose.startSession();
    session.startTransaction();

    const cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product')
      .session(session);

    if (!cart || cart.items.length === 0) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Your shopping cart is empty.' });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const cartItem of cart.items) {
      if (!cartItem.product) {
        await session.abortTransaction();
        return res.status(400).json({
          message: 'One or more products in your cart are no longer available.',
        });
      }

      const updatedProduct = await Product.findOneAndUpdate(
        { _id: cartItem.product._id, stock: { $gte: cartItem.quantity } },
        { $inc: { stock: -cartItem.quantity } },
        { new: true, session }
      );

      if (!updatedProduct) {
        await session.abortTransaction();
        const currentProduct = await Product.findById(cartItem.product._id);
        const available = currentProduct ? currentProduct.stock : 0;
        return res.status(400).json({
          message: `Insufficient stock for "${cartItem.product.name}". Available: ${available}, requested: ${cartItem.quantity}.`,
        });
      }

      const unitPrice = Number(updatedProduct.price);
      totalAmount += unitPrice * cartItem.quantity;

      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image: updatedProduct.image,
        quantity: cartItem.quantity,
        price: unitPrice,
      });
    }

    const [order] = await Order.create(
      [
        {
          user: req.user._id,
          items: orderItems,
          shippingAddress: normalizeAddress(shippingAddress),
          totalAmount: Number(totalAmount.toFixed(2)),
          status: 'Pending',
          paymentMethod,
        },
      ],
      { session }
    );

    cart.items = [];
    await cart.save({ session });

    await session.commitTransaction();

    return res.status(201).json({
      message: 'Order placed successfully.',
      order,
    });
  } catch (error) {
    if (session) {
      try {
        await session.abortTransaction();
      } catch (_) {
        // Ignore abort errors when transactions are unsupported
      }
    }

    const isTransactionUnsupported =
      error.code === 20 ||
      (error.message &&
        (error.message.includes('Transaction numbers are only allowed on a replica set') ||
          error.message.includes('does not support retryable writes') ||
          error.message.includes('transactions are not supported')));

    if (isTransactionUnsupported) {
      try {
        const order = await createOrderWithoutTransaction(
          req.user._id,
          shippingAddress,
          paymentMethod
        );
        return res.status(201).json({
          message: 'Order placed successfully.',
          order,
        });
      } catch (fallbackError) {
        return res
          .status(fallbackError.statusCode || 500)
          .json({ message: fallbackError.message || 'Failed to place order.' });
      }
    }

    return res
      .status(error.statusCode || 500)
      .json({ message: error.message || 'Failed to place order.' });
  } finally {
    if (session) {
      session.endSession();
    }
  }
};

// GET /api/orders/my-orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ orders });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch your orders.' });
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid order ID.' });
    }

    const order = await Order.findById(id).populate('user', 'name email role');
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const isOwner = order.user && order.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Access denied. You cannot view another user\'s order.' });
    }

    return res.status(200).json({ order });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch order details.' });
  }
};

// GET /api/orders (Admin only)
const getAllOrders = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.status = status;
    }

    let orders = await Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      orders = orders.filter((order) => {
        const orderIdMatch = order._id.toString().toLowerCase().includes(q);
        const userNameMatch = order.user?.name?.toLowerCase().includes(q);
        const userEmailMatch = order.user?.email?.toLowerCase().includes(q);
        const recipientMatch = order.shippingAddress?.fullName?.toLowerCase().includes(q);
        return orderIdMatch || userNameMatch || userEmailMatch || recipientMatch;
      });
    }

    return res.status(200).json({ orders, count: orders.length });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch all orders.' });
  }
};

// GET /api/orders/admin/stats (Admin only)
const getAdminStats = async (_req, res) => {
  try {
    const [totalProducts, totalOrders, totalCustomers, pendingOrders, recentOrders, revenueOrders] =
      await Promise.all([
        Product.countDocuments(),
        Order.countDocuments(),
        User.countDocuments({ role: 'customer' }),
        Order.countDocuments({ status: 'Pending' }),
        Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(5),
        Order.find({ status: { $ne: 'Cancelled' } }).select('totalAmount'),
      ]);

    const totalRevenue = Number(
      revenueOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0).toFixed(2)
    );

    return res.status(200).json({
      stats: {
        totalProducts,
        totalOrders,
        totalCustomers,
        pendingOrders,
        totalRevenue,
      },
      recentOrders,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch dashboard statistics.' });
  }
};

// PATCH /api/orders/:id/status (Admin only)
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid order ID.' });
    }

    if (!status || !Order.ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed statuses: ${Order.ORDER_STATUSES.join(', ')}`,
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    ).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    return res.status(200).json({
      message: `Order status updated to ${status}.`,
      order,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update order status.' });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  getAdminStats,
  updateOrderStatus,
};
