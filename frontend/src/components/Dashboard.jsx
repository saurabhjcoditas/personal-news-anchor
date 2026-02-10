import React, { useState, useEffect } from 'react';
import { generateBroadcast, getBroadcasts } from '../api/api';
import AudioPlayer from './AudioPlayer';
import NewsFeed from './NewsFeed';
import Preferences from './Preferences';

const PIPELINE_STEPS = [
  { label: 'Curator selecting stories', icon: '📋' },
  { label: 'Fact-checking flagged stories', icon: '🔍' },
  { label: 'Journalist writing scripts', icon: '✍️' },
  { label: 'Getting weather data', icon: '🌤️' },
  { label: 'Editor assembling broadcast', icon: '🎙️' },
  { label: 'Generating audio', icon: '🔊' },
];

export default function Dashboard({ user, onLogout }) {
  const [tab, setTab] = useState('broadcast');
  const [broadcasts, setBroadcasts] = useState([]);
  const [activeBroadcast, setActiveBroadcast] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [pipelineStep, setPipelineStep] = useState(-1);
  const [toast, setToast] = useState(null);
  const [query, setQuery] = useState('');
  const [timeframe, setTimeframe] = useState('24h');

  useEffect(() => {
    loadBroadcasts();
  }, [user.id]);

  const loadBroadcasts = async () => {
    try {
      const { data } = await getBroadcasts(user.id);
      setBroadcasts(data || []);
      if (data && data.length > 0) {
        setActiveBroadcast(data[0]);
      }
    } catch (err) {
      // Silently handle errors - user might not have broadcasts yet
      console.error('Failed to load broadcasts:', err);
      setBroadcasts([]);
    }
  };

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    
    if (!query.trim()) {
      showToast('Please enter a news query (e.g., "investment, stocks, gold")', 'error');
      return;
    }

    setGenerating(true);
    setPipelineStep(0);

    // Simulate pipeline progress
    const progressInterval = setInterval(() => {
      setPipelineStep(prev => {
        if (prev >= PIPELINE_STEPS.length - 1) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 1;
      });
    }, 3000);

    try {
      const { data } = await generateBroadcast(user.id, query.trim(), timeframe);
      clearInterval(progressInterval);
      setPipelineStep(PIPELINE_STEPS.length);

      setActiveBroadcast(data.broadcast);
      setBroadcasts(prev => [data.broadcast, ...prev]);
      showToast('Broadcast generated successfully!', 'success');
    } catch (err) {
      clearInterval(progressInterval);
      const msg = err.response?.data?.error || 'Failed to generate broadcast';
      showToast(msg, 'error');
    } finally {
      setGenerating(false);
      setPipelineStep(-1);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const tabs = [
    { id: 'broadcast', label: '🎙️ Broadcast' },
    { id: 'feed', label: '📰 News Feed' },
    { id: 'history', label: '📚 History' },
    { id: 'settings', label: '⚙️ Settings' },
  ];

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <span className="header-icon">🎙️</span>
          <h1>Personal News Anchor</h1>
        </div>
        <div className="header-right">
          <div className="user-badge">
            <div className="avatar">{user.name?.charAt(0)?.toUpperCase()}</div>
            <span>{user.name}</span>
          </div>
          {onLogout && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={onLogout}
              style={{ marginLeft: 12 }}
            >
              Logout
            </button>
          )}
        </div>
      </header>

      {/* Navigation */}
      <nav className="nav-tabs">
        {tabs.map(t => (
          <button
            key={t.id}
            className={`nav-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* Tab Content */}
      {tab === 'broadcast' && (
        <div className="dashboard-grid">
          <div className="main-content">
            {/* Chat Input Section */}
            {!generating && (
              <div className="card" style={{ marginBottom: 24 }}>
                <h3 style={{ marginBottom: 16 }}>🎙️ Request Your News Briefing</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 20, fontSize: 14 }}>
                  Tell us what news you want to hear. We'll fetch the latest stories and create a personalized broadcast.
                </p>
                
                <form onSubmit={handleGenerate}>
                  <div className="form-group">
                    <label className="form-label">What news do you want? (e.g., "investment, stocks, gold", "technology AI", "cryptocurrency bitcoin")</label>
                    <textarea
                      className="form-input"
                      value={query}
                      onChange={e => setQuery(e.target.value)}
                      placeholder="Give me news related to investment, stocks, gold"
                      rows={3}
                      style={{ resize: 'vertical', fontFamily: 'inherit' }}
                      disabled={generating}
                    />
                  </div>

                  <div className="form-group" style={{ marginTop: 16 }}>
                    <label className="form-label">Timeframe</label>
                    <select
                      className="form-input"
                      value={timeframe}
                      onChange={e => setTimeframe(e.target.value)}
                      disabled={generating}
                      style={{ width: '100%' }}
                    >
                      <option value="5min">Last 5 minutes</option>
                      <option value="15min">Last 15 minutes</option>
                      <option value="1hour">Last hour</option>
                      <option value="6hours">Last 6 hours</option>
                      <option value="24h">Last 24 hours</option>
                      <option value="2days">Last 2 days</option>
                      <option value="7days">Last week</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: 16 }}
                    disabled={generating || !query.trim()}
                  >
                    {generating ? '⏳ Generating...' : '🎬 Generate Broadcast'}
                  </button>
                </form>

                <div style={{ marginTop: 16, padding: 12, background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', fontSize: 13, color: 'var(--text-muted)' }}>
                  <strong>💡 Examples:</strong>
                  <ul style={{ margin: '8px 0 0 20px', padding: 0 }}>
                    <li>"investment, stocks, gold" - Financial news</li>
                    <li>"cryptocurrency bitcoin ethereum" - Crypto updates</li>
                    <li>"technology AI artificial intelligence" - Tech news</li>
                    <li>"real estate property market" - Real estate news</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Generating Animation */}
            {generating && (
              <div className="card">
                <div className="loading">
                  <div className="spinner" />
                  <span className="loading-text">Producing your broadcast...</span>
                  <div className="pipeline-steps">
                    {PIPELINE_STEPS.map((step, i) => (
                      <div
                        key={i}
                        className={`pipeline-step ${i === pipelineStep ? 'active' : ''} ${i < pipelineStep ? 'done' : ''}`}
                      >
                        <span>{i < pipelineStep ? '✅' : i === pipelineStep ? '⏳' : '⬜'}</span>
                        <span>{step.icon} {step.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Script Viewer */}
            {activeBroadcast?.script && !generating && (
              <div className="script-viewer">
                <h3>📝 Broadcast Script</h3>
                <div className="script-text">{activeBroadcast.script}</div>
              </div>
            )}

            {/* Generate Another */}
            {activeBroadcast && !generating && (
              <div style={{ textAlign: 'center', marginTop: 16 }}>
                <button
                  className="btn btn-primary"
                  onClick={handleGenerate}
                  disabled={generating}
                >
                  🎬 Generate New Broadcast
                </button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="sidebar">
            <AudioPlayer
              broadcast={activeBroadcast}
              segments={activeBroadcast?.segments || []}
            />
          </div>
        </div>
      )}

      {tab === 'feed' && <NewsFeed />}

      {tab === 'history' && (
        <div>
          <div className="section-header">
            <h2 className="section-title">📚 Broadcast History</h2>
          </div>
          {broadcasts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📻</div>
              <p>No broadcasts yet. Generate your first one!</p>
            </div>
          ) : (
            broadcasts.map(bc => (
              <div
                key={bc.id}
                className="card"
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setActiveBroadcast(bc);
                  setTab('broadcast');
                }}
              >
                <div className="card-header">
                  <div className="card-title">{bc.title}</div>
                  <span className={`card-badge badge-${bc.status === 'ready' ? 'tech' : 'general'}`}>
                    <span className={`status-dot status-${bc.status}`} />
                    {bc.status}
                  </span>
                </div>
                <div className="article-meta">
                  <span>🎙️ {bc.segments?.length || 0} segments</span>
                  <span>•</span>
                  <span>{(() => {
                    const dateStr = bc.created_at || bc.createdAt;
                    if (!dateStr) return 'Unknown date';
                    const date = new Date(dateStr);
                    return isNaN(date.getTime()) ? 'Unknown date' : date.toLocaleString();
                  })()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'settings' && (
        <Preferences user={user} onUpdate={loadBroadcasts} />
      )}

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' ? '✅' : '❌'} {toast.message}
        </div>
      )}
    </div>
  );
}

