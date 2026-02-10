/**
 * Summarize Routes — Phase 1 Day 1: The Automator
 */
const express = require('express');
const router = express.Router();
const { summarizeText } = require('../services/aiService');

// POST /api/summarize — Summarize any text
router.post('/', async (req, res, next) => {
  try {
    const { text, max_sentences } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required for summarization' });
    }

    const summary = await summarizeText(text, max_sentences || 3);

    res.json({
      original_length: text.length,
      summary,
      summary_length: summary.length,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;





