import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../components/auth/Auth.css';

const LoginPage = () => {
  const { login, loading, error, setError, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [localError, setLocalError] = useState('');

  useEffect(() => { if (user) navigate('/dashboard'); }, [user, navigate]);
  useEffect(() => { setLocalError(error); }, [error]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setLocalError(''); setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { setLocalError('Please fill in all fields.'); return; }
    const result = await login(form.email, form.password);
    if (result?.success) navigate('/dashboard');
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-orb auth-orb-1" />
        <div className="auth-orb auth-orb-2" />
        <div className="auth-grid" />
      </div>

      <div className="auth-container">
        <div className="auth-brand">
          <div className="auth-logo">IV</div>
          <div>
            <h1 className="auth-brand-name">IVEE</h1>
            <p className="auth-brand-tagline">Intelligent Virtual Education Engine</p>
          </div>
        </div>

        <div className="auth-card">
          <h2 className="auth-title">Welcome back</h2>
          <p className="auth-subtitle">Sign in to continue your learning journey</p>

          {localError && <div className="alert alert-error">{localError}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Email address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
            </div>

            <button className="btn btn-primary btn-lg auth-submit" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create one free</Link>
          </p>
        </div>

        <div className="auth-stats">
          {[['10K+','Learners'],['500+','Courses'],['95%','Pass Rate']].map(([num, label]) => (
            <div key={label} className="auth-stat">
              <strong>{num}</strong><span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;