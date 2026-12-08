const mongoose = require('mongoose');

/**
 * Connect to MongoDB using the MONGO_URI stored in .env.
 */
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error('MONGO_URI is not defined in the .env file.');
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host} (Database: ${conn.connection.name})`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // Stop the application if the database connection fails
    process.exit(1);
  }
};

module.exports = connectDB;
