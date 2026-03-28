import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../components/auth/Auth.css';

const RegisterPage = () => {
  const { register, loading, error, setError, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [localError, setLocalError] = useState('');

  useEffect(() => { if (user) navigate('/dashboard'); }, [user, navigate]);
  useEffect(() => { setLocalError(error); }, [error]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setLocalError(''); setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { setLocalError('All fields are required.'); return; }
    if (form.password !== form.confirm) { setLocalError('Passwords do not match.'); return; }
    if (form.password.length < 6) { setLocalError('Password must be at least 6 characters.'); return; }
    const result = await register(form.name, form.email, form.password);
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
          <h2 className="auth-title">Create account</h2>
          <p className="auth-subtitle">Start your learning journey for free</p>

          {localError && <div className="alert alert-error">{localError}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Full Name</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="John Doe" />
            </div>
            <div className="form-group">
              <label>Email address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Password</label>
                <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min 6 characters" />
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input type="password" name="confirm" value={form.confirm} onChange={handleChange} placeholder="Repeat password" />
              </div>
            </div>

            <button className="btn btn-primary btn-lg auth-submit" type="submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account →'}
            </button>
          </form>

          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </div>

        <div className="auth-perks">
          {['🚀 AI-powered learning roadmaps','🏆 Gamified XP & leaderboards','📝 Proctored online exams','💬 Active learning community'].map(perk => (
            <div key={perk} className="auth-perk">{perk}</div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;