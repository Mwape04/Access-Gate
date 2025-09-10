// controllers/connectionLogs.js
console.log('✅ connectionLogs.js loaded');

const ConnectionLog = require('../models/ConnectionLog');
const WifiNetwork = require('../models/WifiNetwork');

exports.connectionLogs = async (req, res) => {
  const { network, userEmail } = req.body;

  if (!network || !userEmail) {
    return res.status(400).json({ message: 'Network and email are required' });
  }

  const domain = userEmail.split('@')[1]?.toLowerCase();
  if (!domain) {
    return res.status(400).json({ message: 'Invalid email format' });
  }

  try {
    const wifi = await WifiNetwork.findOne({ name: network });
    if (!wifi) {
      return res.status(404).json({ message: 'Network not found' });
    }

    // ✅ Block if domain doesn't match — AND LOG IT
    if (domain !== wifi.departmentDomain) {
      const blockedLog = new ConnectionLog({ // ✅ Use 'blockedLog'
        network,
        userEmail,
        status: 'failed',
        department: domain,
        reason: 'wrong_department'
      });
      await blockedLog.save(); // ✅ Save with new name

      return res.status(403).json({
        message: `Access denied: You must use a @${wifi.departmentDomain} email for this network.`
      });
    }

    // ✅ If domain matches → success
    const successLog = new ConnectionLog({ // ✅ Use 'successLog'
      network,
      userEmail,
      status: 'success',
      department: domain
    });

    const savedLog = await successLog.save();

    res.status(201).json({
      ...savedLog.toObject(),
      message: 'Access granted'
    });
  } catch (error) {
    console.error('Error saving log:', error); // 🔥 Check terminal for this!
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/logs
exports.getLogs = async (req, res) => {
  try {
    const logs = await ConnectionLog.find().sort({ createdAt: -1 });
    res.status(200).json(logs);
  } catch (error) {
    console.error('Error fetching logs:', error);
    res.status(500).json({ message: 'Fetch failed' });
  }
};

// DELETE /api/logs/clear
exports.clearLogs = async (req, res) => {
  try {
    await ConnectionLog.deleteMany({});
    res.json({ message: 'All logs cleared' });
  } catch (error) {
    console.error('Error clearing logs:', error);
    res.status(500).json({ message: 'Clear failed' });
  }
};