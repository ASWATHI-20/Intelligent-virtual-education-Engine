import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/auth/PrivateRoute';
import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CoursesPage from './pages/CoursesPage';
import RoadmapPage from './pages/RoadmapPage';
import ExamsPage from './pages/ExamsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import CommunityPage from './pages/CommunityPage';
import './styles/global.css';

const AppShell = ({ children }) => (
  <div className="app-shell">
    <Sidebar />
    <div className="main-content">
      <TopBar />
      <main className="page-body">{children}</main>
    </div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard"   element={<PrivateRoute><AppShell><DashboardPage /></AppShell></PrivateRoute>} />
          <Route path="/courses"     element={<PrivateRoute><AppShell><CoursesPage /></AppShell></PrivateRoute>} />
          <Route path="/roadmap"     element={<PrivateRoute><AppShell><RoadmapPage /></AppShell></PrivateRoute>} />
          <Route path="/exams"       element={<PrivateRoute><AppShell><ExamsPage /></AppShell></PrivateRoute>} />
          <Route path="/leaderboard" element={<PrivateRoute><AppShell><LeaderboardPage /></AppShell></PrivateRoute>} />
          <Route path="/community"   element={<PrivateRoute><AppShell><CommunityPage /></AppShell></PrivateRoute>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
export default App;