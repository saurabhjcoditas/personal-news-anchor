import React, { useState } from 'react';
import { createUser, setPreferences } from '../api/api';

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

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleInterest = (id) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    if (selected.length === 0) {
      setError('Please select at least one interest');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data: user } = await createUser(name, email);
      const preferences = selected.map((cat, i) => ({
        category: cat,
        weight: 1.0 - (i * 0.1), // Decreasing weight by selection order
      }));
      await setPreferences(user.id, preferences);
      onComplete(user);
    } catch (err) {
      // If user already exists, try to find them
      if (err.response?.status === 409) {
        const existingUser = err.response.data.user;
        const preferences = selected.map((cat, i) => ({
          category: cat,
          weight: 1.0 - (i * 0.1),
        }));
        await setPreferences(existingUser.id, preferences);
        onComplete(existingUser);
      } else {
        setError(err.response?.data?.error || 'Something went wrong');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="onboarding">
      <div className="onboarding-icon">🎙️</div>
      <h2>Personal News Anchor</h2>
      <p>Your AI-powered newsroom. Get personalized audio briefings tailored to your interests.</p>

      {step === 1 && (
        <>
          <div className="card" style={{ textAlign: 'left' }}>
            <div className="form-group">
              <label className="form-label">Your Name</label>
              <input
                className="form-input"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter your name"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                className="form-input"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setStep(2)}
            disabled={!name || !email}
          >
            Continue →
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <p style={{ marginBottom: 20, color: 'var(--text-secondary)' }}>
            Select your news interests (choose at least 1):
          </p>
          <div className="interest-grid">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                className={`interest-chip ${selected.includes(cat.id) ? 'selected' : ''}`}
                onClick={() => toggleInterest(cat.id)}
              >
                {cat.icon} {cat.label}
              </button>
            ))}
          </div>
          {error && <p style={{ color: 'var(--accent-red)', marginBottom: 16 }}>{error}</p>}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={loading || selected.length === 0}
            >
              {loading ? 'Setting up...' : `Start Listening (${selected.length} interests)`}
            </button>
          </div>
        </>
      )}
    </div>
  );
}




