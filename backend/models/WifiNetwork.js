// models/WifiNetwork.js
const mongoose = require('mongoose');

const wifiNetworkSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    unique: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  departmentDomain: { 
    type: String, 
    required: true,
    lowercase: true
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('WifiNetwork', wifiNetworkSchema);