const express = require('express');
const router = express.Router();
const { validateToken } = require('../authUtils');
const {
    getUserByEmailAndPassword,
    addUser,
    getUserById
} = require('../controllers/userController');

// Public routes
router.post('/login', getUserByEmailAndPassword);
router.post('/signup', addUser);

// Protected routes
router.get('/:id', validateToken, getUserById);

module.exports = router;
