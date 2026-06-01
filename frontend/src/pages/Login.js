import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div className="logo-icon" style={{ fontSize: 24 }}>💰</div>
            <span className="logo-text" style={{ fontSize: 28 }}>Ledger</span>
          </div>
          <div className="logo-sub">Personal Finance, Refined</div>
        </div>

        <div className="auth-quote">
          <blockquote>"A budget is telling your money where to go instead of wondering where it went."</blockquote>
          <cite>— Dave Ramsey</cite>
        </div>

        <div className="auth-decorative" />
      </div>

      <div className="auth-right">
        <div className="auth-form-container fade-in">
          <h1 className="auth-form-title">Welcome back</h1>
          <p className="auth-form-subtitle">Sign in to your Ledger account</p>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input
                type="email" name="email" className="form-input"
                placeholder="you@example.com" value={form.email}
                onChange={handleChange} required autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password" name="password" className="form-input"
                placeholder="••••••••" value={form.password}
                onChange={handleChange} required minLength={6}
              />
            </div>

            <button type="submit" className="btn btn-primary w-full" style={{ marginTop: 4, justifyContent: 'center' }} disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider" style={{ marginTop: 24 }}>
            Don't have an account? <Link to="/register" className="auth-link">Create one</Link>
          </div>

          <div style={{ marginTop: 20, padding: '14px', background: 'var(--bg-tertiary)', borderRadius: 8, fontSize: 13, color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--text-secondary)' }}>Demo account:</strong><br />
            demo@ledger.app / password123
          </div>
        </div>
      </div>
    </div>
  );
}
