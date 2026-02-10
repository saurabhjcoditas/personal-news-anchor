import React, { useState } from 'react';
import { login } from '../api/api';

export default function Login({ onLogin, onSwitchToSignup }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await login(email, password);
      // Token is automatically set by the API client
      localStorage.setItem('newsanchor_token', data.token);
      localStorage.setItem('newsanchor_user', JSON.stringify(data.user));
      onLogin(data.user, data.token);
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.response?.data?.message || err.message || 'Login failed. Please try again.';
      setError(errorMessage);
      console.error('Login error:', err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="onboarding">
      <div className="onboarding-icon">🎙️</div>
      <h2>Welcome Back</h2>
      <p>Sign in to your Personal News Anchor account</p>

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

        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input
            className="form-input"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            autoFocus
          />
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <input
            className="form-input"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            minLength={6}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', marginTop: 8 }}
          disabled={loading || !email || !password}
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div style={{ marginTop: 20, fontSize: 14, color: 'var(--text-secondary)' }}>
        Don't have an account?{' '}
        <button
          className="btn-link"
          onClick={onSwitchToSignup}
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
          Sign up
        </button>
      </div>
    </div>
  );
}

