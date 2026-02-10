/**
 * Broadcast Routes — Phase 5 Day 8: The Broadcast
 * Now supports real-time news and dynamic queries
 */
const express = require('express');
const router = express.Router();
const { Broadcast, BroadcastSegment, Article, User, UserPreference } = require('../models');
const { runNewsroomPipeline } = require('../services/agentService');
const { generateBroadcastAudio, generateFullBroadcastAudio } = require('../services/ttsService');
const { fetchNewsArticles, extractKeywords } = require('../services/newsService');

// POST /api/broadcast/generate — Generate a full broadcast for a user
router.post('/generate', async (req, res, next) => {
  try {
    const { user_id, query, timeframe } = req.body;

    // Verify user exists
    const user = await User.findByPk(user_id, {
      include: [{ association: 'preferences' }],
    });
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Create broadcast record
    const broadcastTitle = query 
      ? `News Briefing: ${query.substring(0, 50)}`
      : `News Briefing - ${new Date().toLocaleDateString()}`;
    
    const broadcast = await Broadcast.create({
      user_id: user.id,
      title: broadcastTitle,
      status: 'generating',
    });

    try {
      let articles = [];
      let preferences = [];

      // If query provided, fetch real-time news
      if (query && query.trim()) {
        const queryTimeframe = timeframe || '24h';
        console.log(`📰 Fetching real-time news for query: "${query}", timeframe: ${queryTimeframe}`);
        
        // Fetch real-time news articles
        const fetchedArticles = await fetchNewsArticles(query, queryTimeframe, 20);
        
        if (fetchedArticles.length === 0) {
          broadcast.status = 'failed';
          await broadcast.save();
          return res.status(404).json({ 
            error: `No news articles found for "${query}". Please check:
1. Your NEWS_API_KEY is set in .env file
2. The query terms are correct (e.g., "investment stock market India")
3. Try a different search term or timeframe` 
          });
        }

        console.log(`✅ Found ${fetchedArticles.length} articles matching query`);
        articles = fetchedArticles;

        // Convert query to preferences for the agent
        const keywords = extractKeywords(query);
        preferences = keywords.map((keyword, index) => ({
          category: keyword,
          weight: 1 - (index * 0.1),
        }));

        // Also add related categories based on query
        const queryLower = query.toLowerCase();
        const relatedPrefs = [];
        if (queryLower.includes('investment') || queryLower.includes('stock') || queryLower.includes('gold')) {
          relatedPrefs.push(
            { category: 'investment', weight: 1 },
            { category: 'stocks', weight: 0.9 },
            { category: 'finance', weight: 0.8 }
          );
        }
        if (queryLower.includes('crypto')) {
          relatedPrefs.push({ category: 'cryptocurrency', weight: 1 });
        }
        if (queryLower.includes('real estate') || queryLower.includes('property')) {
          relatedPrefs.push({ category: 'real-estate', weight: 1 });
        }
        preferences.push(...relatedPrefs);
      } else {
        // Fallback: Use database articles and user preferences
        articles = await Article.findAll({
          order: [['published_at', 'DESC']],
          limit: 15,
        });

        if (articles.length === 0) {
          broadcast.status = 'failed';
          await broadcast.save();
          return res.status(404).json({ error: 'No articles available. Please provide a query to fetch real-time news.' });
        }

        preferences = user.preferences.length > 0 
          ? user.preferences 
          : [{ category: 'general', weight: 1.0 }];
      }

      // Convert articles to format expected by pipeline
      const articlesForPipeline = articles.map((article, index) => ({
        id: article.id || `temp-${index}`,
        title: article.title,
        content: article.content,
        source: article.source,
        category: article.category,
        published_at: article.published_at || new Date(),
      }));

      // Run the agent pipeline
      const pipelineResult = await runNewsroomPipeline(
        articlesForPipeline,
        preferences
      );

      // Save segments to DB
      const segmentRecords = await BroadcastSegment.bulkCreate(
        pipelineResult.segments.map(seg => ({
          broadcast_id: broadcast.id,
          article_id: seg.article_id,
          order: seg.order,
          headline: seg.headline,
          script_text: seg.script_text,
          voice: 'nova',
        }))
      );

      // Generate TTS audio for the full broadcast
      const audioResult = await generateFullBroadcastAudio(
        pipelineResult.final_script,
        broadcast.id
      );

      // Update broadcast record
      broadcast.script = pipelineResult.final_script;
      broadcast.audio_url = audioResult.url;
      broadcast.status = 'ready';
      await broadcast.save();

      // Also generate individual segment audio
      const segmentAudio = await generateBroadcastAudio(
        segmentRecords.map(s => ({
          ...s.toJSON(),
          broadcast_id: broadcast.id,
        }))
      );

      // Update segments with audio URLs
      for (let i = 0; i < segmentRecords.length; i++) {
        if (segmentAudio[i]) {
          segmentRecords[i].audio_url = segmentAudio[i].url;
          await segmentRecords[i].save();
        }
      }

      res.status(201).json({
        message: 'Broadcast generated successfully',
        broadcast: {
          id: broadcast.id,
          title: broadcast.title,
          status: broadcast.status,
          audio_url: broadcast.audio_url,
          script: broadcast.script,
          segments: segmentRecords.map(s => ({
            id: s.id,
            order: s.order,
            headline: s.headline,
            audio_url: s.audio_url,
            voice: s.voice,
          })),
        },
      });
    } catch (pipelineError) {
      broadcast.status = 'failed';
      await broadcast.save();
      throw pipelineError;
    }
  } catch (error) {
    next(error);
  }
});

// GET /api/broadcast — List broadcasts for a user
router.get('/', async (req, res, next) => {
  try {
    const { user_id } = req.query;
    const where = {};
    if (user_id) where.user_id = user_id;

    const broadcasts = await Broadcast.findAll({
      where,
      order: [['created_at', 'DESC']],
      include: [{
        association: 'segments',
        attributes: ['id', 'order', 'headline', 'audio_url', 'voice'],
      }],
    });

    res.json(broadcasts);
  } catch (error) {
    next(error);
  }
});

// GET /api/broadcast/:id — Get a single broadcast with segments
router.get('/:id', async (req, res, next) => {
  try {
    const broadcast = await Broadcast.findByPk(req.params.id, {
      include: [{
        association: 'segments',
        include: [{ model: Article, attributes: ['id', 'title', 'source', 'category'] }],
      }],
    });

    if (!broadcast) return res.status(404).json({ error: 'Broadcast not found' });
    res.json(broadcast);
  } catch (error) {
    next(error);
  }
});

module.exports = router;




