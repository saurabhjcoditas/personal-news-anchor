/**
 * User & Preferences Routes — Phase 4 Day 7
 */
const express = require('express');
const router = express.Router();
const { User, UserPreference } = require('../models');

// POST /api/users — Create a new user
router.post('/', async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'User with this email already exists', user: existing });
    }

    const user = await User.create({ name, email });
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
});

// GET /api/users/:id — Get user with preferences
router.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [{ association: 'preferences' }],
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    next(error);
  }
});

// POST /api/users/:id/preferences — Set user preferences (MCP-style update)
router.post('/:id/preferences', async (req, res, next) => {
  try {
    const { preferences } = req.body;
    if (!preferences || !Array.isArray(preferences)) {
      return res.status(400).json({ error: 'Preferences array is required' });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Clear existing preferences and replace (MCP-style full update)
    await UserPreference.destroy({ where: { user_id: user.id } });

    const created = await UserPreference.bulkCreate(
      preferences.map(p => ({
        user_id: user.id,
        category: p.category,
        weight: p.weight || 1.0,
      }))
    );

    res.json({
      message: 'Preferences updated',
      preferences: created,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/users/:id/preferences/:prefId — Update a single preference weight
router.put('/:id/preferences/:prefId', async (req, res, next) => {
  try {
    const { weight } = req.body;
    const pref = await UserPreference.findOne({
      where: { id: req.params.prefId, user_id: req.params.id },
    });
    if (!pref) return res.status(404).json({ error: 'Preference not found' });

    pref.weight = weight;
    await pref.save();
    res.json(pref);
  } catch (error) {
    next(error);
  }
});

// GET /api/users — List all users
router.get('/', async (req, res, next) => {
  try {
    const users = await User.findAll({
      include: [{ association: 'preferences' }],
    });
    res.json(users);
  } catch (error) {
    next(error);
  }
});

module.exports = router;





