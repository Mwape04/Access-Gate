const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected');
    return mongoose.connection; // Return the connection
  } catch (err) {
    console.error('MongoDB Connection Error:', err);
    throw err; // Re-throw to be caught in server.js
  }
};

module.exports = connectDB;