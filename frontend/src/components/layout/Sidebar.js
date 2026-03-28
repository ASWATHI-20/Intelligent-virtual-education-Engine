import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

const navItems = [
  { to: '/dashboard',    icon: '⚡', label: 'Dashboard'  },
  { to: '/courses',      icon: '📚', label: 'Courses'     },
  { to: '/roadmap',      icon: '🗺️',  label: 'AI Roadmap'  },
  { to: '/exams',        icon: '📝', label: 'Exams'       },
  { to: '/leaderboard',  icon: '🏆', label: 'Leaderboard' },
  { to: '/community',    icon: '💬', label: 'Community'   },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const levelColors = ['#6c63ff','#00d4aa','#f5a623','#ff5c5c','#a855f7'];
  const levelColor = levelColors[(user?.level || 1) % levelColors.length];

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-mark">IV</div>
        {!collapsed && <span className="logo-text">IVEE</span>}
        <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? '›' : '‹'}
        </button>
      </div>

      {/* User card */}
      {!collapsed && user && (
        <div className="sidebar-user">
          <div className="user-avatar" style={{ borderColor: levelColor }}>
            {user.avatar ? <img src={user.avatar} alt="" /> : user.name?.charAt(0).toUpperCase()}
          </div>
          <div className="user-info">
            <p className="user-name">{user.name}</p>
            <span className="user-level" style={{ color: levelColor }}>Level {user.level}</span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            title={collapsed ? label : ''}
          >
            <span className="nav-icon">{icon}</span>
            {!collapsed && <span className="nav-label">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* XP bar */}
      {!collapsed && user && (
        <div className="sidebar-xp">
          <div className="xp-header">
            <span>XP</span>
            <span className="xp-value">{user.xp_points || 0}</span>
          </div>
          <div className="progress-bar-wrap">
            <div
              className="progress-bar-fill"
              style={{ width: `${Math.min(((user.xp_points || 0) % 500) / 500 * 100, 100)}%` }}
            />
          </div>
          <p className="xp-next">{500 - ((user.xp_points || 0) % 500)} XP to Level {(user.level || 1) + 1}</p>
        </div>
      )}

      {/* Logout */}
      <button className="sidebar-logout" onClick={handleLogout} title="Logout">
        <span>🚪</span>
        {!collapsed && <span>Logout</span>}
      </button>
    </aside>
  );
};

export default Sidebar;