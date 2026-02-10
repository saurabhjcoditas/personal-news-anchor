import React, { useState, useEffect } from 'react';
import { getUser, setPreferences } from '../api/api';

const CATEGORIES = [
  { id: 'technology', label: 'Technology', icon: '💻' },
  { id: 'science', label: 'Science', icon: '🔬' },
  { id: 'business', label: 'Business', icon: '📈' },
  { id: 'health', label: 'Health', icon: '🏥' },
  { id: 'world', label: 'World News', icon: '🌍' },
  { id: 'sports', label: 'Sports', icon: '⚽' },
  { id: 'politics', label: 'Politics', icon: '🏛️' },
  { id: 'entertainment', label: 'Entertainment', icon: '🎬' },
  { id: 'environment', label: 'Environment', icon: '🌱' },
  { id: 'investment', label: 'Investment', icon: '💰' },
  { id: 'finance', label: 'Finance', icon: '💵' },
  { id: 'stocks', label: 'Stock Market', icon: '📊' },
  { id: 'cryptocurrency', label: 'Cryptocurrency', icon: '₿' },
  { id: 'real-estate', label: 'Real Estate', icon: '🏠' },
  { id: 'personal-finance', label: 'Personal Finance', icon: '💳' },
  { id: 'economy', label: 'Economy', icon: '🌐' },
];

export default function Preferences({ user, onUpdate }) {
  const [selected, setSelected] = useState({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load current preferences on mount
  useEffect(() => {
    loadPreferences();
  }, [user.id]);

  const loadPreferences = async () => {
    setLoading(true);
    try {
      const { data } = await getUser(user.id);
      const prefs = {};
      if (data.preferences) {
        data.preferences.forEach(p => {
          prefs[p.category] = p.weight;
        });
      }
      setSelected(prefs);
    } catch (err) {
      console.error('Failed to load preferences:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (id) => {
    setSelected(prev => {
      const updated = { ...prev };
      if (updated[id] !== undefined) {
        delete updated[id];
      } else {
        updated[id] = 1.0;
      }
      return updated;
    });
  };

  const updateWeight = (id, weight) => {
    setSelected(prev => ({
      ...prev,
      [id]: parseFloat(weight),
    }));
  };

  const handleSave = async () => {
    const categories = Object.keys(selected);
    if (categories.length === 0) {
      showToast('Please select at least one interest', 'error');
      return;
    }

    setSaving(true);
    try {
      const preferences = categories.map(cat => ({
        category: cat,
        weight: selected[cat],
      }));
      await setPreferences(user.id, preferences);
      showToast('Preferences updated! Your next broadcast will reflect these changes.', 'success');
      if (onUpdate) onUpdate();
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to save preferences', 'error');
    } finally {
      setSaving(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        <span className="loading-text">Loading preferences...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">⚙️ Your Interests</h2>
        <button
          className="btn btn-primary btn-sm"
          onClick={handleSave}
          disabled={saving || Object.keys(selected).length === 0}
        >
          {saving ? 'Saving...' : '💾 Save Preferences'}
        </button>
      </div>

      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
        Select your news interests and adjust their priority. Higher weight = more stories from that category in your broadcasts.
      </p>

      <div style={{ display: 'grid', gap: 12 }}>
        {CATEGORIES.map(cat => {
          const isSelected = selected[cat.id] !== undefined;
          const weight = selected[cat.id] || 1.0;

          return (
            <div
              key={cat.id}
              className="card"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '16px 20px',
                cursor: 'pointer',
                borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                background: isSelected ? 'rgba(59, 130, 246, 0.05)' : 'var(--bg-card)',
              }}
              onClick={() => toggleCategory(cat.id)}
            >
              {/* Checkbox */}
              <div style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                border: `2px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                background: isSelected ? 'var(--accent)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                fontSize: 14,
                color: 'white',
                transition: 'all 0.2s ease',
              }}>
                {isSelected && '✓'}
              </div>

              {/* Icon & Label */}
              <span style={{ fontSize: 20 }}>{cat.icon}</span>
              <span style={{
                flex: 1,
                fontWeight: isSelected ? 600 : 400,
                color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}>
                {cat.label}
              </span>

              {/* Weight Slider (only when selected) */}
              {isSelected && (
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                  onClick={e => e.stopPropagation()}
                >
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', width: 30, textAlign: 'right' }}>
                    {weight.toFixed(1)}
                  </span>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.1"
                    value={weight}
                    onChange={e => updateWeight(cat.id, e.target.value)}
                    style={{
                      width: 100,
                      accentColor: 'var(--accent)',
                      cursor: 'pointer',
                    }}
                  />
                  <span style={{
                    fontSize: 11,
                    color: weight >= 0.8 ? 'var(--accent)' : weight >= 0.5 ? 'var(--accent-amber)' : 'var(--text-muted)',
                    fontWeight: 600,
                    width: 40,
                  }}>
                    {weight >= 0.8 ? 'High' : weight >= 0.5 ? 'Med' : 'Low'}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 24, padding: 16, background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
          💡 <strong>Tip:</strong> Selected {Object.keys(selected).length} interest{Object.keys(selected).length !== 1 ? 's' : ''}.
          Stories from categories with higher weight will appear more often in your broadcasts.
          Changes take effect on your next generated broadcast.
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' ? '✅' : '❌'} {toast.message}
        </div>
      )}
    </div>
  );
}

