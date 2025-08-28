// controllers/authorizedUsers.js
console.log('✅ authorizedUsers.js loaded');

const AuthorizedUser = require('../models/AuthorizedUser');

exports.addAuthorizedUser = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email required' });
  try {
    const user = new AuthorizedUser({ email });
    await user.save();
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ message: 'User already exists' });
  }
};

exports.getAuthorizedUsers = async (req, res) => {
  try {
    const users = await AuthorizedUser.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Fetch failed' });
  }
};

exports.deleteAuthorizedUser = async (req, res) => {
  try {
    await AuthorizedUser.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Delete failed' });
  }
};