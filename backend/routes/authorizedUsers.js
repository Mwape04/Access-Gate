// routes/authorizedUsers.js
const express = require('express');
const router = express.Router();
const {
  addAuthorizedUser,
  getAuthorizedUsers,
  deleteAuthorizedUser
} = require('../controllers/authorizedUsers');

router.post('/', addAuthorizedUser);
router.get('/', getAuthorizedUsers);
router.delete('/:id', deleteAuthorizedUser);

module.exports = router;