/**
 * Stories Routes — Phase 1 Day 2: The Editor
 */
const express = require('express');
const router = express.Router();
const { selectStories } = require('../services/aiService');
const { Article, UserPreference } = require('../models');

// POST /api/stories/select — Select top stories for a user
router.post('/select', async (req, res, next) => {
  try {
    const { user_id, articles: manualArticles } = req.body;

    // If manual articles provided, use those; otherwise fetch from DB
    let articles;
    if (manualArticles && manualArticles.length > 0) {
      articles = manualArticles;
    } else {
      articles = await Article.findAll({
        order: [['published_at', 'DESC']],
        limit: 20,
      });
    }

    if (articles.length === 0) {
      return res.status(404).json({ error: 'No articles available' });
    }

    // Get user preferences or use defaults
    let preferences;
    if (user_id) {
      preferences = await UserPreference.findAll({ where: { user_id } });
    }
    if (!preferences || preferences.length === 0) {
      preferences = [
        { category: 'technology', weight: 1.0 },
        { category: 'science', weight: 0.8 },
        { category: 'business', weight: 0.6 },
      ];
    }

    const selectedStories = await selectStories(articles, preferences);

    res.json({
      total_articles: articles.length,
      selected: selectedStories,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;





