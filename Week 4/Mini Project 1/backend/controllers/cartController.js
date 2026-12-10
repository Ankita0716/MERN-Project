const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const buildCartPayload = async (cart) => {
  if (!cart) {
    return {
      items: [],
      subtotal: 0,
      totalAmount: 0,
      totalItems: 0,
    };
  }

  await cart.populate('items.product');

  const validItems = [];
  let needsCleanup = false;

  for (const item of cart.items) {
    if (!item.product) {
      needsCleanup = true;
      continue;
    }
    validItems.push(item);
  }

  if (needsCleanup) {
    cart.items = validItems.map((i) => ({ product: i.product._id, quantity: i.quantity }));
    await cart.save();
  }

  let subtotal = 0;
  let totalItems = 0;

  const formattedItems = validItems.map((item) => {
    const unitPrice = Number(item.product.price);
    const lineTotal = Number((unitPrice * item.quantity).toFixed(2));
    subtotal += lineTotal;
    totalItems += item.quantity;

    return {
      productId: item.product._id,
      name: item.product.name,
      image: item.product.image,
      category: item.product.category,
      price: unitPrice,
      stock: item.product.stock,
      quantity: item.quantity,
      lineTotal,
    };
  });

  const roundedSubtotal = Number(subtotal.toFixed(2));

  return {
    items: formattedItems,
    subtotal: roundedSubtotal,
    totalAmount: roundedSubtotal,
    totalItems,
  };
};

// GET /api/cart
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    const payload = await buildCartPayload(cart);
    return res.status(200).json(payload);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load shopping cart.' });
  }
};

// POST /api/cart
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Valid productId is required.' });
    }

    const parsedQty = Number(quantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      return res.status(400).json({ message: 'Quantity must be a positive whole number.' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    if (product.stock < 1) {
      return res.status(400).json({ message: 'This product is currently out of stock.' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    const currentQty = existingIndex >= 0 ? cart.items[existingIndex].quantity : 0;
    const desiredQty = currentQty + parsedQty;

    if (desiredQty > product.stock) {
      return res.status(400).json({
        message: `Cannot add ${parsedQty} item(s). Only ${product.stock} unit(s) available in stock (you already have ${currentQty} in cart).`,
      });
    }

    if (existingIndex >= 0) {
      cart.items[existingIndex].quantity = desiredQty;
    } else {
      cart.items.push({ product: product._id, quantity: parsedQty });
    }

    await cart.save();
    const payload = await buildCartPayload(cart);

    return res.status(200).json({
      message: `${product.name} added to cart.`,
      ...payload,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to add product to cart.' });
  }
};

// PUT /api/cart/:productId
const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }

    const parsedQty = Number(quantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 0) {
      return res.status(400).json({ message: 'Quantity must be a non-negative whole number.' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found.' });
    }

    const existingIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (existingIndex === -1) {
      return res.status(404).json({ message: 'Product is not in your cart.' });
    }

    if (parsedQty === 0) {
      cart.items.splice(existingIndex, 1);
      await cart.save();
      const payload = await buildCartPayload(cart);
      return res.status(200).json({ message: 'Item removed from cart.', ...payload });
    }

    const product = await Product.findById(productId);
    if (!product) {
      cart.items.splice(existingIndex, 1);
      await cart.save();
      return res.status(404).json({ message: 'Product no longer exists.' });
    }

    if (parsedQty > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} unit(s) of ${product.name} available in stock.`,
      });
    }

    cart.items[existingIndex].quantity = parsedQty;
    await cart.save();

    const payload = await buildCartPayload(cart);
    return res.status(200).json({
      message: 'Cart quantity updated.',
      ...payload,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update cart item.' });
  }
};

// DELETE /api/cart/:productId
const removeCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(200).json({
        message: 'Cart is already empty.',
        items: [],
        subtotal: 0,
        totalAmount: 0,
        totalItems: 0,
      });
    }

    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
    await cart.save();

    const payload = await buildCartPayload(cart);
    return res.status(200).json({
      message: 'Item removed from cart.',
      ...payload,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to remove item from cart.' });
  }
};

// DELETE /api/cart
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }

    return res.status(200).json({
      message: 'Cart cleared.',
      items: [],
      subtotal: 0,
      totalAmount: 0,
      totalItems: 0,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to clear cart.' });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
