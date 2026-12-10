const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');

const sampleProducts = [
  {
    name: 'Studio ANC Wireless Headphones',
    description:
      'Over-ear active noise-cancelling headphones with 40mm custom acoustic drivers, 38-hour battery life, multipoint Bluetooth 5.3, and memory-foam ear cushions for all-day studio comfort.',
    price: 149.99,
    category: 'Electronics',
    image: '/images/products/headphones.svg',
    stock: 24,
    featured: true,
  },
  {
    name: 'Tactile Mechanical Keyboard 75%',
    description:
      'Compact 75% gasket-mounted mechanical keyboard featuring hot-swappable tactile switches, PBT double-shot keycaps, white LED backlight, and detachable braided USB-C cable.',
    price: 119.0,
    category: 'Electronics',
    image: '/images/products/keyboard.svg',
    stock: 18,
    featured: true,
  },
  {
    name: 'Chrono Minimalist Analog Watch',
    description:
      'Brushed 316L stainless steel 40mm case with sapphire crystal glass, Japanese quartz movement, 5 ATM water resistance, and genuine vegetable-tanned leather strap.',
    price: 165.0,
    category: 'Accessories',
    image: '/images/products/watch.svg',
    stock: 14,
    featured: true,
  },
  {
    name: 'Everyday Canvas Commuter Backpack',
    description:
      'Water-resistant waxed cotton canvas backpack with a padded 16-inch laptop compartment, quick-access front organizer pocket, and breathable contoured shoulder straps.',
    price: 79.5,
    category: 'Accessories',
    image: '/images/products/backpack.svg',
    stock: 30,
    featured: false,
  },
  {
    name: 'Pour-Over Ceramic Kettle & Dripper Set',
    description:
      'Precision gooseneck stainless kettle paired with a hand-glazed stoneware dripper for clean, aromatic filter coffee every morning. Capacity 800ml.',
    price: 64.99,
    category: 'Home & Living',
    image: '/images/products/kettle.svg',
    stock: 22,
    featured: true,
  },
  {
    name: 'Nordic Warm Desk Lamp',
    description:
      'Adjustable matte aluminum and solid oak desk lamp with stepless dimming, 3 color temperature presets (2700K–5000K), and flicker-free eye-care LED diffusion.',
    price: 58.0,
    category: 'Home & Living',
    image: '/images/products/lamp.svg',
    stock: 16,
    featured: false,
  },
  {
    name: 'Merino Knit Crewneck Sweater',
    description:
      'Midweight 100% extra-fine merino wool crewneck sweater designed for breathable layering across seasons. Soft hand-feel with ribbed cuffs and hem.',
    price: 89.0,
    category: 'Apparel',
    image: '/images/products/sweater.svg',
    stock: 20,
    featured: false,
  },
  {
    name: 'Organic Heavyweight Cotton Tee',
    description:
      'Relaxed-fit 260 GSM organic combed cotton t-shirt with reinforced collar ribbing and garment-dyed matte finish for long-lasting color and structure.',
    price: 34.0,
    category: 'Apparel',
    image: '/images/products/tshirt.svg',
    stock: 45,
    featured: false,
  },
  {
    name: 'Insulated Trail Bottle 1L',
    description:
      'Double-wall vacuum-insulated 18/8 stainless steel flask that keeps drinks cold for 24 hours or hot for 12 hours. Powder-coated grip finish with leak-proof loop cap.',
    price: 32.5,
    category: 'Sports & Outdoors',
    image: '/images/products/bottle.svg',
    stock: 38,
    featured: false,
  },
  {
    name: 'Alignment Grip Yoga Mat 6mm',
    description:
      'High-density natural tree rubber and polyurethane top-coat yoga mat delivering superior wet-and-dry traction, joint cushioning, and subtle alignment markers.',
    price: 54.0,
    category: 'Sports & Outdoors',
    image: '/images/products/yogamat.svg',
    stock: 12,
    featured: false,
  },
];

const seedProducts = async () => {
  try {
    await connectDB();

    const forceReset = process.argv.includes('--reset');
    if (forceReset) {
      await Product.deleteMany({});
      console.log('Cleared existing products.');
    }

    let inserted = 0;
    let skipped = 0;

    for (const item of sampleProducts) {
      const exists = await Product.findOne({ name: item.name });
      if (exists) {
        skipped += 1;
      } else {
        await Product.create(item);
        inserted += 1;
      }
    }

    console.log(`Seed complete. Inserted: ${inserted}, Already existed: ${skipped}`);
  } catch (error) {
    console.error('Failed to seed products:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedProducts();
