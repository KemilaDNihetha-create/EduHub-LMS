require('dotenv').config();
const jwt = require('jsonwebtoken');

const SECRET_KEY = process.env.JWT_SECRET;

/**
 * 1. Generate a Token
 * Used during login to create a "Pass" for the user.
 */
const generateToken = (userId) => {
    // Encrypt the userId into a token that lasts 1 hour
    return jwt.sign({ userId }, SECRET_KEY, { expiresIn: '1h' });
};

/**
 * 2. Validate Token (Middleware)
 * Used to protect routes. It checks if the "Pass" is valid.
 */
const validateToken = (req, res, next) => {
    const authHeader = req.header('Authorization');
    if (!authHeader) {
        return res.status(400).json({ message: 'Authentication failed - No token provided' });
    }

    const token = authHeader.replace('Bearer ', '');

    try {

        const decoded = jwt.verify(token, SECRET_KEY);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        return res.status(400).json({ message: 'Authentication failed - Invalid token' });
    }
};

/**
 * 3. Quick Validity Check
 */
const isTokenValid = (token) => {
    try {
        if (!token) return false;
        jwt.verify(token, SECRET_KEY);
        return true;
    } catch (error) {
        return false;
    }
};

module.exports = {
    generateToken,
    validateToken,
    isTokenValid
};