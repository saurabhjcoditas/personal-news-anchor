import React, { useState } from 'react';
import { signup, setAuthToken } from '../api/api';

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

export default function Signup({ onSignup, onSwitchToLogin }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleInterest = (id) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (step === 1) {
      // Validate password
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      setStep(2);
      return;
    }

    // Step 2: Submit signup
    if (selected.length === 0) {
      setError('Please select at least one interest');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const interests = selected.map((cat, i) => ({
        category: cat,
        weight: 1.0 - (i * 0.1),
      }));

      const { data } = await signup(name, email, password, interests);
      
      // Set token and user
      setAuthToken(data.token);
      localStorage.setItem('newsanchor_user', JSON.stringify(data.user));
      onSignup(data.user, data.token);
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.response?.data?.message || err.message || 'Signup failed. Please try again.';
      setError(errorMessage);
      console.error('Signup error:', err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="onboarding">
      <div className="onboarding-icon">🎙️</div>
      <h2>Create Account</h2>
      <p>Join Personal News Anchor and get your personalized news briefing</p>

      <form onSubmit={handleSubmit} className="card" style={{ textAlign: 'left', maxWidth: 400, width: '100%', margin: '0 auto' }}>
        {error && (
          <div style={{
            padding: 12,
            marginBottom: 16,
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid var(--accent-red)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--accent-red)',
            fontSize: 14,
          }}>
            {error}
          </div>
        )}

        {step === 1 && (
          <>
            <div className="form-group">
              <label className="form-label">Your Name</label>
              <input
                className="form-input"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter your name"
                required
                autoFocus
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
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                className="form-input"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
                minLength={6}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                className="form-input"
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                required
                minLength={6}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 8 }}
              disabled={!name || !email || !password || !confirmPassword}
            >
              Continue →
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <p style={{ marginBottom: 20, color: 'var(--text-secondary)', fontSize: 14 }}>
              Select your news interests (choose at least 1):
            </p>
            <div className="interest-grid">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  className={`interest-chip ${selected.includes(cat.id) ? 'selected' : ''}`}
                  onClick={() => toggleInterest(cat.id)}
                >
                  {cat.icon} {cat.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setStep(1)}
                style={{ flex: 1 }}
              >
                ← Back
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={loading || selected.length === 0}
              >
                {loading ? 'Creating Account...' : `Sign Up (${selected.length} interests)`}
              </button>
            </div>
          </>
        )}
      </form>

      <div style={{ marginTop: 20, fontSize: 14, color: 'var(--text-secondary)' }}>
        Already have an account?{' '}
        <button
          className="btn-link"
          onClick={onSwitchToLogin}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent)',
            cursor: 'pointer',
            textDecoration: 'underline',
            padding: 0,
            fontSize: 14,
          }}
        >
          Sign in
        </button>
      </div>
    </div>
  );
}

