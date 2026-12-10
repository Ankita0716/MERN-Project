const mongoose = require('mongoose');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

// GET /api/products
const getProducts = async (req, res) => {
  try {
    const { search, category, sort, featured } = req.query;
    const filter = {};

    if (search && String(search).trim()) {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    if (category && category !== 'All' && String(category).trim()) {
      filter.category = String(category).trim();
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') {
      sortOption = { price: 1, createdAt: -1 };
    } else if (sort === 'price_desc') {
      sortOption = { price: -1, createdAt: -1 };
    } else if (sort === 'name_asc') {
      sortOption = { name: 1 };
    }

    const [products, categories] = await Promise.all([
      Product.find(filter).sort(sortOption),
      Product.distinct('category'),
    ]);

    return res.status(200).json({
      products,
      categories: categories.sort(),
      count: products.length,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch products.' });
  }
};

// GET /api/products/:id
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    return res.status(200).json({ product });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch product details.' });
  }
};

// POST /api/products (Admin only)
const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, image, stock, featured } = req.body;

    if (!name || !description || price === undefined || !category || !image || stock === undefined) {
      return res.status(400).json({
        message: 'Name, description, price, category, image, and stock are required.',
      });
    }

    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ message: 'Price must be a valid non-negative number.' });
    }

    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      return res.status(400).json({ message: 'Stock must be a valid non-negative whole number.' });
    }

    const product = await Product.create({
      name: String(name).trim(),
      description: String(description).trim(),
      price: parsedPrice,
      category: String(category).trim(),
      image: String(image).trim(),
      stock: parsedStock,
      featured: Boolean(featured),
    });

    return res.status(201).json({
      message: 'Product created successfully.',
      product,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMsg = Object.values(error.errors)[0]?.message || 'Invalid product data.';
      return res.status(400).json({ message: firstMsg });
    }
    return res.status(500).json({ message: 'Failed to create product.' });
  }
};

// PUT /api/products/:id (Admin only)
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }

    const existing = await Product.findById(id);
    if (!existing) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const { name, description, price, category, image, stock, featured } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = String(name).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (category !== undefined) updates.category = String(category).trim();
    if (image !== undefined) updates.image = String(image).trim();
    if (featured !== undefined) updates.featured = Boolean(featured);

    if (price !== undefined) {
      const parsedPrice = Number(price);
      if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ message: 'Price must be a valid non-negative number.' });
      }
      updates.price = parsedPrice;
    }

    if (stock !== undefined) {
      const parsedStock = Number(stock);
      if (!Number.isInteger(parsedStock) || parsedStock < 0) {
        return res.status(400).json({ message: 'Stock must be a valid non-negative whole number.' });
      }
      updates.stock = parsedStock;
    }

    const product = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      message: 'Product updated successfully.',
      product,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMsg = Object.values(error.errors)[0]?.message || 'Invalid product data.';
      return res.status(400).json({ message: firstMsg });
    }
    return res.status(500).json({ message: 'Failed to update product.' });
  }
};

// DELETE /api/products/:id (Admin only)
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    // Remove deleted product references from all user carts
    await Cart.updateMany({}, { $pull: { items: { product: id } } });

    return res.status(200).json({ message: 'Product deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete product.' });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
