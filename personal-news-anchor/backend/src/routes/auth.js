/**
 * Authentication Routes — Signup & Login
 */
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, UserPreference } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Helper: Generate JWT token
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// POST /api/auth/signup — Create a new user account
router.post('/signup', async (req, res, next) => {
  try {
    const { name, email, password, interests } = req.body;
    console.log('📝 Signup request:', { name, email, hasPassword: !!password, interestsCount: interests?.length });

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });
    console.log('✅ User created:', user.id);

    console.log('✅ User created:', user.id);

    // Create preferences if provided
    if (interests && Array.isArray(interests) && interests.length > 0) {
      const prefs = interests.map((interest, index) => ({
        user_id: user.id,
        category: typeof interest === 'string' ? interest : (interest.category || 'general'),
        weight: typeof interest === 'object' && interest.weight ? interest.weight : (1.0 - (index * 0.1)),
      }));
      await UserPreference.bulkCreate(prefs);
      console.log('✅ Preferences created:', prefs.length);
    } else {
      // Default preferences
      await UserPreference.bulkCreate([
        { user_id: user.id, category: 'technology', weight: 1.0 },
        { user_id: user.id, category: 'business', weight: 0.9 },
        { user_id: user.id, category: 'finance', weight: 0.8 },
        { user_id: user.id, category: 'science', weight: 0.7 },
        { user_id: user.id, category: 'world', weight: 0.6 },
      ]);
      console.log('✅ Default preferences created');
    }

    // Generate token
    const token = generateToken(user);

    // Return user (without password) and token
    res.status(201).json({
      message: 'Account created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login — Authenticate user
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check if user has a password (for backward compatibility)
    if (!user.password) {
      return res.status(401).json({ 
        error: 'This account was created without a password. Please use signup to create a new account.' 
      });
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate token
    const token = generateToken(user);

    // Return user (without password) and token
    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me — Get current user (protected route)
router.get('/me', async (req, res, next) => {
  try {
    // This will be protected by auth middleware
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findByPk(decoded.id, {
        include: [{ association: 'preferences' }],
        attributes: { exclude: ['password'] },
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    } catch (jwtError) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  } catch (error) {
    next(error);
  }
});

module.exports = router;

