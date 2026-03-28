import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import './Dashboard.css';

const StatCard = ({ icon, label, value, color }) => (
  <div className="stat-card" style={{ '--stat-color': color }}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-info">
      <p className="stat-value">{value}</p>
      <p className="stat-label">{label}</p>
    </div>
  </div>
);

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then(res => {
      setData(res.data.dashboard);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!data) return <div className="alert alert-error">Failed to load dashboard.</div>;

  const { user, stats, enrollments, recentExams, notifications } = data;

  return (
    <div className="dashboard-page page-enter">
      {/* Hero welcome */}
      <div className="dashboard-hero">
        <div className="hero-text">
          <h1>Hello, {user.name.split(' ')[0]} 👋</h1>
          <p>You're on a <strong style={{color:'var(--warning)'}}>🔥 {user.streak}-day streak</strong>. Keep it going!</p>
        </div>
        <div className="hero-level">
          <div className="level-ring">
            <svg viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="34" fill="none" stroke="var(--bg-elevated)" strokeWidth="7" />
              <circle
                cx="40" cy="40" r="34"
                fill="none"
                stroke="url(#lvlGrad)"
                strokeWidth="7"
                strokeDasharray={`${2 * Math.PI * 34}`}
                strokeDashoffset={`${2 * Math.PI * 34 * (1 - user.xpProgress / 100)}`}
                strokeLinecap="round"
                transform="rotate(-90 40 40)"
              />
              <defs>
                <linearGradient id="lvlGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--accent)" />
                  <stop offset="100%" stopColor="var(--accent2)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="level-label">
              <span className="level-num">{user.level}</span>
              <span className="level-text">LVL</span>
            </div>
          </div>
          <div className="level-details">
            <p className="xp-total"><span>⚡</span> {user.xp_points} XP</p>
            <p className="rank-badge">🏅 Rank #{user.rank}</p>
            <p className="xp-remaining">{user.nextLevelXp - user.xp_points} XP to next level</p>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="stats-grid">
        <StatCard icon="📚" label="Enrolled Courses" value={stats.totalEnrolled} color="var(--accent)" />
        <StatCard icon="✅" label="Completed"        value={stats.totalCompleted} color="var(--accent2)" />
        <StatCard icon="📝" label="Exams Taken"      value={stats.totalExams}     color="var(--warning)" />
        <StatCard icon="🏆" label="Exams Passed"     value={stats.passedExams}    color="#a855f7" />
      </div>

      <div className="dashboard-grid">
        {/* My Courses */}
        <section className="dash-section">
          <div className="section-header">
            <h3>📚 My Courses</h3>
            <Link to="/courses" className="btn btn-outline btn-sm">Browse All</Link>
          </div>
          {enrollments.length === 0 ? (
            <div className="empty-state">
              <p>No courses yet.</p>
              <Link to="/courses" className="btn btn-primary btn-sm">Explore Courses</Link>
            </div>
          ) : (
            <div className="course-list">
              {enrollments.map(c => (
                <div key={c.id} className="course-item">
                  <div className="course-item-header">
                    <span className="course-item-category">{c.category}</span>
                    <span className={`badge ${c.completed ? 'badge-success' : 'badge-accent'}`}>
                      {c.completed ? '✅ Done' : `${c.progress}%`}
                    </span>
                  </div>
                  <h4 className="course-item-title">{c.title}</h4>
                  <div className="progress-bar-wrap" style={{marginTop:'0.5rem'}}>
                    <div className="progress-bar-fill" style={{width:`${c.progress}%`}} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right column */}
        <div className="dash-right">
          {/* Recent Exams */}
          <section className="dash-section">
            <div className="section-header">
              <h3>📝 Recent Exams</h3>
              <Link to="/exams" className="btn btn-outline btn-sm">View All</Link>
            </div>
            {recentExams.length === 0 ? (
              <p className="text-muted" style={{fontSize:'14px'}}>No exams taken yet.</p>
            ) : (
              <div className="exam-list">
                {recentExams.slice(0,4).map((ex, i) => (
                  <div key={i} className="exam-item">
                    <div className="exam-name">{ex.exam_title}</div>
                    <div className="exam-meta">
                      <span className={`badge ${ex.passed ? 'badge-success' : 'badge-danger'}`}>
                        {ex.passed ? 'Passed' : 'Failed'}
                      </span>
                      <span className="text-muted" style={{fontSize:'13px'}}>{ex.score}/{ex.total_marks}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Notifications */}
          <section className="dash-section">
            <h3>🔔 Notifications</h3>
            <div className="notif-list">
              {notifications.slice(0,5).map(n => (
                <div key={n.id} className={`notif-item notif-${n.type}`}>
                  <p>{n.message}</p>
                  <span className="notif-time">{new Date(n.created_at).toLocaleDateString()}</span>
                </div>
              ))}
              {notifications.length === 0 && <p className="text-muted" style={{fontSize:'14px'}}>All caught up! 🎉</p>}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;