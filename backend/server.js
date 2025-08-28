// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/networks', require('./routes/networks'));
app.use('/api/logs', require('./routes/connectionLogs'));
app.use('/api/authorized-users', require('./routes/authorizedUsers'));

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/accessgate')
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
  });