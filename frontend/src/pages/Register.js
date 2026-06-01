import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      return setError('Passwords do not match');
    }
    setError('');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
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
          <blockquote>"Financial freedom is available to those who learn about it and work for it."</blockquote>
          <cite>— Robert Kiyosaki</cite>
        </div>

        <div className="auth-decorative" />
      </div>

      <div className="auth-right">
        <div className="auth-form-container fade-in">
          <h1 className="auth-form-title">Create account</h1>
          <p className="auth-form-subtitle">Start tracking your expenses today</p>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full name</label>
              <input
                type="text" name="name" className="form-input"
                placeholder="John Doe" value={form.name}
                onChange={handleChange} required autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email address</label>
              <input
                type="email" name="email" className="form-input"
                placeholder="you@example.com" value={form.email}
                onChange={handleChange} required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password" name="password" className="form-input"
                placeholder="Min. 6 characters" value={form.password}
                onChange={handleChange} required minLength={6}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm password</label>
              <input
                type="password" name="confirm" className="form-input"
                placeholder="Repeat password" value={form.confirm}
                onChange={handleChange} required
              />
            </div>

            <button type="submit" className="btn btn-primary w-full" style={{ justifyContent: 'center' }} disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <div className="auth-divider" style={{ marginTop: 24 }}>
            Already have an account? <Link to="/login" className="auth-link">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
