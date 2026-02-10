/**
 * Agent Routes — Phase 3 Days 5-6: Tools & Newsroom Architecture
 */
const express = require('express');
const router = express.Router();
const { verifyFact, batchVerify } = require('../services/tools/factChecker');
const { getWeather, generateWeatherSegment } = require('../services/tools/weatherEnricher');
const { runNewsroomPipeline } = require('../services/agentService');
const { Article, UserPreference } = require('../models');

// POST /api/agents/fact-check — Verify a claim
router.post('/fact-check', async (req, res, next) => {
  try {
    const { claim, category } = req.body;
    if (!claim) return res.status(400).json({ error: 'Claim is required' });

    const result = await verifyFact(claim, category);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// POST /api/agents/fact-check/batch — Batch verify claims
router.post('/fact-check/batch', async (req, res, next) => {
  try {
    const { claims } = req.body;
    if (!claims || !Array.isArray(claims)) {
      return res.status(400).json({ error: 'Claims array is required' });
    }
    const results = await batchVerify(claims);
    res.json({ results });
  } catch (error) {
    next(error);
  }
});

// GET /api/agents/weather/:city — Get weather for a city
router.get('/weather/:city', async (req, res, next) => {
  try {
    const weather = await getWeather(req.params.city);
    res.json(weather);
  } catch (error) {
    next(error);
  }
});

// POST /api/agents/weather — Get weather segment for multiple cities
router.post('/weather', async (req, res, next) => {
  try {
    const { cities } = req.body;
    if (!cities || !Array.isArray(cities)) {
      return res.status(400).json({ error: 'Cities array is required' });
    }
    const segment = await generateWeatherSegment(cities);
    res.json(segment);
  } catch (error) {
    next(error);
  }
});

// POST /api/agents/pipeline — Run the full newsroom pipeline
router.post('/pipeline', async (req, res, next) => {
  try {
    const { user_id } = req.body;

    // Fetch articles from DB
    const articles = await Article.findAll({
      order: [['published_at', 'DESC']],
      limit: 15,
      attributes: { exclude: ['embedding'] },
    });

    if (articles.length === 0) {
      return res.status(404).json({ error: 'No articles available. Ingest articles first.' });
    }

    // Get user preferences
    let preferences = [];
    if (user_id) {
      preferences = await UserPreference.findAll({ where: { user_id } });
    }
    if (preferences.length === 0) {
      preferences = [
        { category: 'technology', weight: 1.0 },
        { category: 'science', weight: 0.8 },
        { category: 'world', weight: 0.7 },
      ];
    }

    const result = await runNewsroomPipeline(
      articles.map(a => a.toJSON()),
      preferences
    );

    res.json({
      message: 'Newsroom pipeline completed successfully',
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;





