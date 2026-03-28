import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './TopBar.css';

const pageTitles = {
  '/dashboard':   { title: 'Dashboard',    subtitle: 'Your learning overview'       },
  '/courses':     { title: 'Courses',      subtitle: 'Browse and enroll in courses' },
  '/roadmap':     { title: 'AI Roadmap',   subtitle: 'Your personalised learning path' },
  '/exams':       { title: 'Exams',        subtitle: 'Test your knowledge'          },
  '/leaderboard': { title: 'Leaderboard',  subtitle: 'See how you rank globally'    },
  '/community':   { title: 'Community',    subtitle: 'Learn together, grow together'},
  '/profile':     { title: 'Profile',      subtitle: 'Manage your account'          },
};

const TopBar = () => {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const base = '/' + pathname.split('/')[1];
  const page = pageTitles[base] || { title: 'IVEE', subtitle: '' };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h2 className="page-title">{page.title}</h2>
        <p className="page-subtitle">{page.subtitle}</p>
      </div>
      <div className="topbar-right">
        <div className="streak-badge">
          🔥 {user?.streak || 0} day streak
        </div>
        <div className="xp-chip">
          ⚡ {user?.xp_points || 0} XP
        </div>
        <div className="user-chip">
          <div className="chip-avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <span>{user?.name?.split(' ')[0]}</span>
        </div>
      </div>
    </header>
  );
};

export default TopBar;