const mongoose = require('mongoose');

/**
 * Establishes the MongoDB connection using MONGO_URI from environment variables.
 */
const connectDatabase = async () => {
  try {
    const uri = process.env.MONGO_URI;

    if (!uri) {
      throw new Error('MONGO_URI is missing in environment configuration.');
    }

    const connection = await mongoose.connect(uri);
    console.log(
      `MongoDB Connected: ${connection.connection.host} (Database: ${connection.connection.name})`
    );
  } catch (error) {
    console.error(`MongoDB Connection Failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDatabase;
