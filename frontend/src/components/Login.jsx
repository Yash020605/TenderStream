import React, { useState } from 'react';
import { Landmark, AlertCircle } from 'lucide-react';

const API_BASE = "http://localhost:8000/api/v1";

export default function Login({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('resident');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const endpoint = isLogin ? '/auth/login' : '/auth/signup';

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role: isLogin ? null : role })
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || "Authentication failed");
        setSubmitting(false);
        return;
      }

      onLogin(data);
    } catch (err) {
      setError("Unable to reach the server. Please verify the backend is running.");
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="app-topbar-stripe" />
      <div className="auth-wrapper">
        <div className="auth-card">
          <div className="auth-brand">
            <div className="app-brand-mark">
              <Landmark size={20} strokeWidth={2} />
            </div>
            <div>
              <h1 className="app-brand-title" style={{ fontSize: '1.3rem' }}>TenderStream</h1>
              <p className="app-brand-subtitle">Public Procurement &amp; Accountability Portal</p>
            </div>
          </div>

          <div className="segmented-control" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              className={`segmented-tab ${isLogin ? 'active' : ''}`}
              onClick={() => { setIsLogin(true); setError(''); }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLogin}
              className={`segmented-tab ${!isLogin ? 'active' : ''}`}
              onClick={() => { setIsLogin(false); setError(''); }}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="form-stack">
            {error && (
              <div className="notice-banner notice-error" style={{ marginBottom: 0, justifyContent: 'flex-start' }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <div className="field-group">
              <label className="field-label" htmlFor="auth-username">
                {isLogin ? 'Username or User ID' : 'Username'}
              </label>
              <input
                id="auth-username"
                className="form-input"
                type="text"
                placeholder={isLogin ? 'e.g. rajesh.kumar or OFF-123456' : 'Choose a username'}
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                className="form-input"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            {!isLogin && (
              <div className="field-group">
                <label className="field-label" htmlFor="auth-role">Account Role</label>
                <select
                  id="auth-role"
                  className="form-select"
                  value={role}
                  onChange={e => setRole(e.target.value)}
                >
                  <option value="resident">Resident / Citizen Reporter</option>
                  <option value="contractor">Contractor / Bidder</option>
                  <option value="officer">Procurement Officer</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary"
              style={{ marginTop: '0.5rem', width: '100%', padding: '0.7rem 1rem' }}
              disabled={submitting}
            >
              {submitting ? 'Please wait...' : (isLogin ? 'Sign In to Portal' : 'Register Account')}
            </button>
          </form>

          <div className="auth-footer-note">
            Authorized access for procurement officers, registered bidders, and citizens.
          </div>
        </div>
      </div>
    </div>
  );
}
