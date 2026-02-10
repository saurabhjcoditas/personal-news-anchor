/**
 * Embedding Service — Generate & store embeddings using Vercel AI SDK
 * Phase 2 Day 3: The News Wire
 */
const { embedMany, embed } = require('ai');
const { openai } = require('@ai-sdk/openai');
const { Article } = require('../models');

const EMBEDDING_MODEL = openai.embedding('text-embedding-3-small');

// ─── Generate embedding for a single text ───
async function generateEmbedding(text) {
  const { embedding } = await embed({
    model: EMBEDDING_MODEL,
    value: text,
  });
  return embedding;
}

// ─── Generate embeddings for multiple texts ───
async function generateEmbeddings(texts) {
  const { embeddings } = await embedMany({
    model: EMBEDDING_MODEL,
    values: texts,
  });
  return embeddings;
}

// ─── Ingest articles: generate embeddings and store in PostgreSQL ───
async function ingestArticles(articles) {
  const texts = articles.map(a => `${a.title}. ${a.content}`);
  const embeddings = await generateEmbeddings(texts);

  const results = [];
  for (let i = 0; i < articles.length; i++) {
    const article = await Article.create({
      title: articles[i].title,
      content: articles[i].content,
      source: articles[i].source || 'manual',
      category: articles[i].category || 'general',
      published_at: articles[i].published_at || new Date(),
      embedding: embeddings[i],
    });
    results.push(article);
  }

  return results;
}

// ─── Update embedding for existing article ───
async function updateArticleEmbedding(articleId) {
  const article = await Article.findByPk(articleId);
  if (!article) throw new Error('Article not found');

  const embedding = await generateEmbedding(`${article.title}. ${article.content}`);
  article.embedding = embedding;
  await article.save();
  return article;
}

module.exports = {
  generateEmbedding,
  generateEmbeddings,
  ingestArticles,
  updateArticleEmbedding,
};





