/**
 * Semantic Search Service — RAG-powered article discovery
 * Phase 2 Day 4: Semantic Discovery
 * 
 * Uses in-memory cosine similarity (SQLite compatible).
 * For production with PostgreSQL, use pgvector for faster vector search.
 */
const { generateText } = require('ai');
const { openai } = require('@ai-sdk/openai');
const { generateEmbedding } = require('./embeddingService');
const { Article } = require('../models');

// ─── Cosine similarity between two vectors ───
function cosineSimilarity(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

// ─── Semantic search using cosine similarity ───
async function semanticSearch(query, topK = 5) {
  // Generate embedding for the search query
  const queryEmbedding = await generateEmbedding(query);

  // Fetch all articles with embeddings
  const articles = await Article.findAll();

  // Compute similarities
  const scored = articles
    .filter(a => a.embedding !== null)
    .map(a => ({
      id: a.id,
      title: a.title,
      content: a.content,
      source: a.source,
      category: a.category,
      published_at: a.published_at,
      summary: a.summary,
      similarity: cosineSimilarity(queryEmbedding, a.embedding),
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);

  return scored;
}

// ─── RAG: Retrieve relevant articles and generate a summary ───
async function ragSearch(query, topK = 3) {
  const relevantArticles = await semanticSearch(query, topK);

  if (relevantArticles.length === 0) {
    return {
      articles: [],
      summary: 'No relevant articles found for your query.',
    };
  }

  const context = relevantArticles.map((a, i) =>
    `[Article ${i + 1}] ${a.title}\nSource: ${a.source}\n${a.content}`
  ).join('\n\n---\n\n');

  const { text: summary } = await generateText({
    model: openai('gpt-4o-mini'),
    system: `You are a news analyst. Based on the provided articles, generate a comprehensive 
summary that addresses the user's query. Cite specific articles when making claims.
Be factual and balanced in your reporting.`,
    prompt: `User query: "${query}"\n\nRelevant articles:\n\n${context}`,
  });

  return {
    articles: relevantArticles,
    summary,
  };
}

module.exports = {
  semanticSearch,
  ragSearch,
};
