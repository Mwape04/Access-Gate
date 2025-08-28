// controllers/networks.js
console.log('✅ networks.js loaded');

const WifiNetwork = require('../models/WifiNetwork');

exports.getNetworks = async (req, res) => {
  try {
    const networks = await WifiNetwork.find();
    res.json(networks);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch networks' });
  }
};
exports.addNetwork = async (req, res) => {
  const { name, password, departmentDomain } = req.body;

  if (!name || !password || !departmentDomain) {
    return res.status(400).json({ message: 'All fields required' });
  }

  try {
    const network = new WifiNetwork({ name, password, departmentDomain });
    const saved = await network.save();
    res.status(201).json(saved);
  } catch (error) {
    console.error('Error saving network:', error);
    res.status(500).json({ message: 'Save failed' });
  }
};

exports.deleteNetwork = async (req, res) => {
  try {
    await WifiNetwork.findByIdAndDelete(req.params.id);
    res.json({ message: 'Network deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Delete failed' });
  }
};