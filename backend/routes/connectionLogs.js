const express = require('express');
const router = express.Router();

const { connectionLogs, getLogs, clearLogs } = require('../controllers/connectionLogs');

router.post('/', connectionLogs);
router.get('/', getLogs);

// ✅ New route: Clear all logs
router.delete('/clear', clearLogs);

module.exports = router;