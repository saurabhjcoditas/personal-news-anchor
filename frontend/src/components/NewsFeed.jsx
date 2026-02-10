import React, { useState, useEffect } from 'react';
import { getArticles } from '../api/api';

const BADGE_MAP = {
  technology: 'badge-tech',
  science: 'badge-science',
  business: 'badge-business',
  health: 'badge-health',
  world: 'badge-world',
  sports: 'badge-sports',
};

export default function NewsFeed() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadArticles();
  }, [filter]);

  const loadArticles = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter !== 'all') params.category = filter;
      const { data } = await getArticles(params);
      setArticles(data.articles);
    } catch (err) {
      console.error('Failed to load articles:', err);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', 'technology', 'science', 'business', 'health', 'world', 'sports'];

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">📰 News Wire</h2>
        <button className="btn btn-sm btn-secondary" onClick={loadArticles}>
          ↻ Refresh
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {categories.map(cat => (
          <button
            key={cat}
            className={`btn btn-sm ${filter === cat ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(cat)}
          >
            {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner" />
          <span className="loading-text">Loading articles...</span>
        </div>
      ) : articles.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <p>No articles found. Seed the database with sample articles.</p>
        </div>
      ) : (
        articles.map((article, i) => (
          <div key={article.id} className="card article-card">
            <div className="article-number">{String(i + 1).padStart(2, '0')}</div>
            <div className="article-body">
              <div className="card-header" style={{ marginBottom: 8 }}>
                <h4 style={{ margin: 0 }}>{article.title}</h4>
                <span className={`card-badge ${BADGE_MAP[article.category] || 'badge-general'}`}>
                  {article.category}
                </span>
              </div>
              <p>{article.content?.substring(0, 200)}...</p>
              {article.summary && (
                <p style={{ marginTop: 8, fontStyle: 'italic', color: 'var(--accent)' }}>
                  Summary: {article.summary}
                </p>
              )}
              <div className="article-meta">
                <span>📡 {article.source || 'Unknown'}</span>
                <span>•</span>
                <span>{(() => {
                  const dateStr = article.published_at || article.createdAt;
                  if (!dateStr) return 'Unknown date';
                  const date = new Date(dateStr);
                  return isNaN(date.getTime()) ? 'Unknown date' : date.toLocaleDateString();
                })()}</span>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

