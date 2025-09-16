// controllers/connectionLogs.js
console.log('✅ connectionLogs.js loaded');

const ConnectionLog = require('../models/ConnectionLog');
const WifiNetwork = require('../models/WifiNetwork');

exports.connectionLogs = async (req, res) => {
  const { network, userEmail } = req.body;

  // Log incoming request
  console.log('📥 Incoming connection attempt:', { network, userEmail });

  if (!network || !userEmail) {
    console.log('❌ Missing network or email');
    return res.status(400).json({ message: 'Network and email are required' });
  }

  const domain = userEmail.split('@')[1]?.toLowerCase();
  if (!domain) {
    console.log('❌ Invalid email format:', userEmail);
    return res.status(400).json({ message: 'Invalid email format' });
  }

  try {
    const wifi = await WifiNetwork.findOne({ name: network });
    if (!wifi) {
      console.log('❌ Network not found:', network);
      return res.status(404).json({ message: 'Network not found' });
    }

    console.log('🌐 Expected domain:', wifi.departmentDomain);
console.log('📧 User domain:', domain); // ✅ Fixed: was "console = domain"

// ✅ Block if domain doesn't match
if (domain !== wifi.departmentDomain) {
      console.log('❌ Blocking user:', userEmail, 'for wrong domain');

      const blockedLog = new ConnectionLog({
        network,
        userEmail,
        status: 'failed',
        department: domain,
        reason: 'wrong_department'
      });

      try {
        await blockedLog.save();
        console.log('✅ FAILED LOG SAVED:', blockedLog);
      } catch (saveError) {
        console.error('❌ FAILED TO SAVE FAILED ATTEMPT:', saveError);
      }

      return res.status(403).json({
        message: `Access denied: You must use a @${wifi.departmentDomain} email for this network.`
      });
    }

    // 🔐 DEPARTMENT-SPECIFIC EMAIL VALIDATION
    let isValidFormat = false;

    if (domain === 'cs.unza.zm') {
      // ✅ CS: Allows letters and dots only (e.g., mwape.marion@cs.unza.zm)
      const csPattern = /^[a-zA-Z]+\.[a-zA-Z]+@cs\.unza\.zm$/;
      isValidFormat = csPattern.test(userEmail);
    } else if (domain === 'eng.unza.zm') {
      // ✅ Engineering: Requires year (e.g., john2025@eng.unza.zm)
      const engPattern = /^[a-zA-Z]+[0-9]{4}@eng\.unza\.zm$/;
      isValidFormat = engPattern.test(userEmail);
    } else if (domain === 'hss.unza.zm') {
      // ✅ Humanities: Allows simple names (e.g., idah@hss.unza.zm)
      const hssPattern = /^[a-zA-Z]+@hss\.unza\.zm$/;
      isValidFormat = hssPattern.test(userEmail);
    } else {
      // ✅ Default: Only validate domain
      isValidFormat = true;
    }

    if (!isValidFormat) {
      console.log('❌ Blocking: email does not match department format:', userEmail);

      const blockedLog = new ConnectionLog({
        network,
        userEmail,
        status: 'failed',
        department: domain,
        reason: 'invalid_email_format'
      });

      try {
        await blockedLog.save();
        console.log('✅ INVALID FORMAT LOG SAVED:', blockedLog);
      } catch (saveError) {
        console.error('❌ FAILED TO SAVE LOG:', saveError);
      }

      return res.status(403).json({
        message: `Access denied: Email must follow department format`
      });
    }

    // ✅ If both domain and format are valid → success
    console.log('✅ Domain and format match! Granting access...');

    const successLog = new ConnectionLog({
      network,
      userEmail,
      status: 'success',
      department: domain
    });

    const savedLog = await successLog.save();
    console.log('✅ SUCCESS LOG SAVED:', savedLog);

    res.status(201).json({
      ...savedLog.toObject(),
      message: 'Access granted'
    });
  } catch (error) {
    console.error('🚨 Unexpected error in connectionLogs:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/logs
exports.getLogs = async (req, res) => {
  try {
    const logs = await ConnectionLog.find().sort({ createdAt: -1 });
    console.log('📊 Fetched', logs.length, 'logs from database');
    res.status(200).json(logs);
  } catch (error) {
    console.error('❌ Error fetching logs:', error);
    res.status(500).json({ message: 'Fetch failed' });
  }
};

// DELETE /api/logs/clear
exports.clearLogs = async (req, res) => {
  try {
    await ConnectionLog.deleteMany({});
    console.log('🧹 All logs cleared from database');
    res.json({ message: 'All logs cleared' });
  } catch (error) {
    console.error('❌ Error clearing logs:', error);
    res.status(500).json({ message: 'Clear failed' });
  }
};