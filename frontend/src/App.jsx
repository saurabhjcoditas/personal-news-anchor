import React, { useState, useEffect } from 'react';
import Onboarding from './components/Onboarding';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import { getCurrentUser, healthCheck, setAuthToken } from './api/api';
import './styles/App.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [serverOnline, setServerOnline] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup' | 'onboarding'

  useEffect(() => {
    checkServer();
  }, []);

  const checkServer = async () => {
    try {
      await healthCheck();
      setServerOnline(true);

      // Check if we have a token and validate it
      const token = localStorage.getItem('newsanchor_token');
      if (token) {
        try {
          setAuthToken(token);
          const { data: currentUser } = await getCurrentUser();
          if (currentUser && currentUser.id) {
            setUser(currentUser);
            localStorage.setItem('newsanchor_user', JSON.stringify(currentUser));
            return;
          }
        } catch {
          // Token invalid or expired — clear it
          console.log('Token invalid, clearing...');
          setAuthToken(null);
          localStorage.removeItem('newsanchor_token');
          localStorage.removeItem('newsanchor_user');
        }
      }

      // No valid token — require login
      const stored = localStorage.getItem('newsanchor_user');
      if (stored) {
        try {
          JSON.parse(stored);
          // Legacy user exists but no token — require login
          setAuthMode('login');
        } catch {
          localStorage.removeItem('newsanchor_user');
          setAuthMode('login');
        }
      } else {
        // No user at all — show login
        setAuthMode('login');
      }
    } catch (error) {
      console.error('Server check failed:', error);
      setServerOnline(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData, token) => {
    setUser(userData);
    setAuthToken(token);
  };

  const handleSignup = (userData, token) => {
    setUser(userData);
    setAuthToken(token);
  };

  const handleOnboardComplete = (newUser) => {
    setUser(newUser);
    localStorage.setItem('newsanchor_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    setAuthToken(null);
    localStorage.removeItem('newsanchor_token');
    localStorage.removeItem('newsanchor_user');
    setAuthMode('login');
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading" style={{ minHeight: '100vh' }}>
          <div className="spinner" />
          <span className="loading-text">Connecting to News Anchor...</span>
        </div>
      </div>
    );
  }

  if (serverOnline === false) {
    return (
      <div className="app">
        <div className="onboarding">
          <div className="onboarding-icon">📡</div>
          <h2>Server Offline</h2>
          <p>
            The backend server is not running. Please start it:
          </p>
          <div className="card" style={{ textAlign: 'left' }}>
            <code style={{ color: 'var(--accent)', fontSize: 14 }}>
              cd personal-news-anchor/backend<br />
              npm install<br />
              cp env.example .env<br />
              # Add your OPENAI_API_KEY to .env<br />
              npm run seed<br />
              npm run dev
            </code>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={checkServer}>
            ↻ Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    // Show auth screens (login/signup) or legacy onboarding
    return (
      <div className="app">
        {authMode === 'login' && (
          <Login
            onLogin={handleLogin}
            onSwitchToSignup={() => setAuthMode('signup')}
          />
        )}
        {authMode === 'signup' && (
          <Signup
            onSignup={handleSignup}
            onSwitchToLogin={() => setAuthMode('login')}
          />
        )}
        {authMode === 'onboarding' && (
          <Onboarding onComplete={handleOnboardComplete} />
        )}
      </div>
    );
  }

  return <Dashboard user={user} onLogout={handleLogout} />;
}




