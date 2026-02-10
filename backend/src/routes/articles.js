/**
 * Articles Routes — Phase 2 Day 3: The News Wire
 */
const express = require('express');
const router = express.Router();
const { Article } = require('../models');
const { ingestArticles, updateArticleEmbedding } = require('../services/embeddingService');
const { summarizeText } = require('../services/aiService');

// GET /api/articles — List all articles
router.get('/', async (req, res, next) => {
  try {
    const { category, limit = 20, offset = 0 } = req.query;
    const where = {};
    if (category) where.category = category;

    const articles = await Article.findAndCountAll({
      where,
      order: [['published_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
      attributes: { exclude: ['embedding'] }, // Don't send embeddings to client
    });

    res.json({
      articles: articles.rows,
      total: articles.count,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/articles/:id — Get single article
router.get('/:id', async (req, res, next) => {
  try {
    const article = await Article.findByPk(req.params.id, {
      attributes: { exclude: ['embedding'] },
    });

    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    res.json(article);
  } catch (error) {
    next(error);
  }
});

// POST /api/articles/ingest — Ingest new articles with embeddings
router.post('/ingest', async (req, res, next) => {
  try {
    const { articles } = req.body;

    if (!articles || !Array.isArray(articles) || articles.length === 0) {
      return res.status(400).json({ error: 'Articles array is required' });
    }

    // Validate each article
    for (const article of articles) {
      if (!article.title || !article.content) {
        return res.status(400).json({ error: 'Each article must have title and content' });
      }
    }

    const ingested = await ingestArticles(articles);

    // Generate summaries for each
    for (const article of ingested) {
      article.summary = await summarizeText(article.content);
      await article.save();
    }

    res.status(201).json({
      message: `Successfully ingested ${ingested.length} articles`,
      articles: ingested.map(a => ({
        id: a.id,
        title: a.title,
        category: a.category,
        summary: a.summary,
        has_embedding: !!a.embedding,
      })),
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/articles/:id/embed — Regenerate embedding for an article
router.post('/:id/embed', async (req, res, next) => {
  try {
    const article = await updateArticleEmbedding(req.params.id);
    res.json({
      message: 'Embedding updated',
      article_id: article.id,
      title: article.title,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;





