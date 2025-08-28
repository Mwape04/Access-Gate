// middleware/rateLimit.js
const ConnectionLog = require('../models/ConnectionLog'); // We'll use logs to track
const blockedUsers = new Map(); // In-memory block list (use Redis in production)

const MAX_ATTEMPTS = 5;
const BLOCK_DURATION = 15 * 60 * 1000; // 15 minutes

const rateLimit = async (req, res, next) => {
  const { userEmail } = req.body;

  if (!userEmail) return next();

  const now = Date.now();

  // 1. Check if user is already blocked
  const blockedUntil = blockedUsers.get(userEmail);
  if (blockedUntil && blockedUntil > now) {
    return res.status(403).json({
      message: `Too many failed attempts. Try again in ${Math.ceil((blockedUntil - now) / 60000)} minutes.`
    });
  }

  // 2. Count recent failed attempts (last 30 mins)
  try {
    const recentFailed = await ConnectionLog.countDocuments({
      userEmail: userEmail,
      status: 'failed',
      createdAt: { $gte: new Date(now - 30 * 60 * 1000) } // Last 30 mins
    });

    if (recentFailed >= MAX_ATTEMPTS) {
      // Block the user
      const until = now + BLOCK_DURATION;
      blockedUsers.set(userEmail, until);

      // Optional: Log brute-force alert
      await ConnectionLog.create({
        network: 'Security Alert',
        userEmail,
        status: 'blocked',
        type: 'brute-force'
      });

      return res.status(403).json({
        message: 'Access temporarily blocked due to too many failed attempts.'
      });
    }
  } catch (error) {
    console.error('Rate limit check failed:', error);
    // Continue even if DB fails (don't break login flow)
  }

  next();
};

// 🔁 Clean up expired blocks every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [email, blockedUntil] of blockedUsers) {
    if (blockedUntil < now) {
      blockedUsers.delete(email);
    }
  }
}, 5 * 60 * 1000);

module.exports = rateLimit;