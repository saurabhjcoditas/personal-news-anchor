/**
 * Search Routes — Phase 2 Day 4: Semantic Discovery
 */
const express = require('express');
const router = express.Router();
const { semanticSearch, ragSearch } = require('../services/searchService');

// POST /api/search — Semantic search for articles
router.post('/', async (req, res, next) => {
  try {
    const { query, top_k = 5 } = req.body;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const results = await semanticSearch(query, top_k);

    res.json({
      query,
      results_count: results.length,
      results: results.map(r => ({
        id: r.id,
        title: r.title,
        category: r.category,
        source: r.source,
        similarity: parseFloat(r.similarity).toFixed(4),
        content_preview: r.content.substring(0, 200) + '...',
      })),
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/search/rag — RAG-powered search with AI summary
router.post('/rag', async (req, res, next) => {
  try {
    const { query, top_k = 3 } = req.body;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const { articles, summary } = await ragSearch(query, top_k);

    res.json({
      query,
      summary,
      sources: articles.map(a => ({
        id: a.id,
        title: a.title,
        source: a.source,
        similarity: parseFloat(a.similarity).toFixed(4),
      })),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;





