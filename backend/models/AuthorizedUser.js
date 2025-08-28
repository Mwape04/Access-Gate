// models/AuthorizedUser.js
const mongoose = require('mongoose');

const authorizedUserSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true, 
    lowercase: true,
    match: [/.+@.+\..+/, 'Invalid email format'] 
  }
}, { timestamps: true });

authorizedUserSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model('AuthorizedUser', authorizedUserSchema);