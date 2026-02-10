/**
 * Personal News Anchor — Backend Server
 * Express + Sequelize + PostgreSQL + Vercel AI SDK
 */
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const path = require('path');

const { sequelize } = require('./models');
const errorHandler = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/auth');
const summarizeRoutes = require('./routes/summarize');
const storiesRoutes = require('./routes/stories');
const articlesRoutes = require('./routes/articles');
const searchRoutes = require('./routes/search');
const agentsRoutes = require('./routes/agents');
const usersRoutes = require('./routes/users');
const broadcastRoutes = require('./routes/broadcast');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));

// ─── Serve generated audio files ───
app.use('/audio', express.static(path.join(__dirname, '../audio')));

// ─── Health Check ───
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Personal News Anchor API',
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ───
app.use('/api/auth', authRoutes);
app.use('/api/summarize', summarizeRoutes);
app.use('/api/stories', storiesRoutes);
app.use('/api/articles', articlesRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/agents', agentsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/broadcast', broadcastRoutes);

// ─── Error Handler ───
app.use(errorHandler);

// ─── Start Server ───
async function start() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connected successfully');

    // Sync models (create missing tables only — SQLite doesn't handle alter well)
    if (process.env.NODE_ENV !== 'production') {
      try {
        await sequelize.sync(); // Creates tables if they don't exist
        console.log('✅ Database models synced');
      } catch (syncError) {
        console.warn('⚠️ Schema sync issue (non-fatal):', syncError.message);
        console.log('✅ Continuing with existing schema...');
      }
    }

    app.listen(PORT, () => {
      console.log(`
╔══════════════════════════════════════════╗
║     🎙️  Personal News Anchor API        ║
║     Running on http://localhost:${PORT}     ║
╚══════════════════════════════════════════╝

📋 Available Endpoints:
  POST /api/auth/signup        — Sign up new user
  POST /api/auth/login         — Login user
  GET  /api/auth/me            — Get current user
  POST /api/summarize          — Summarize text (Day 1)
  POST /api/stories/select     — Select top stories (Day 2)
  POST /api/articles/ingest    — Ingest articles with embeddings (Day 3)
  GET  /api/articles           — List articles
  POST /api/search             — Semantic search (Day 4)
  POST /api/search/rag         — RAG-powered search (Day 4)
  POST /api/agents/fact-check  — Fact check claims (Day 5)
  GET  /api/agents/weather/:city — Get weather (Day 5)
  POST /api/agents/pipeline    — Full newsroom pipeline (Day 6)
  POST /api/users              — Create user (Day 7)
  POST /api/users/:id/preferences — Set preferences (Day 7)
  POST /api/broadcast/generate — Generate broadcast (Day 8)
  GET  /api/broadcast          — List broadcasts
  GET  /api/health             — Health check
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

start();




