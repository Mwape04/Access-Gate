// routes/networks.js
const express = require('express');
const router = express.Router();
const { getNetworks, addNetwork, deleteNetwork } = require('../controllers/networks');

router.get('/', getNetworks);
router.post('/', addNetwork);
router.delete('/:id', deleteNetwork);

module.exports = router;