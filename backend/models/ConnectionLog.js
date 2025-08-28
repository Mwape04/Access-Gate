// models/ConnectionLog.js
const mongoose = require('mongoose');

const connectionLogSchema = new mongoose.Schema({
  network: { type: String, required: true },
  userEmail: { type: String, required: true },
  status: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('ConnectionLog', connectionLogSchema);