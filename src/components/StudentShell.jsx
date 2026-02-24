import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthProvider.jsx';

export function StudentShell() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sidebar-head">
          <div className="sidebar-title">Student</div>
          <div className="sidebar-sub">{user?.name || 'Student'}</div>
        </div>
        <nav className="sidebar-nav">
          <NavLink end to="/student" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            Home
          </NavLink>
          <NavLink to="/student/feedback" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            Give Feedback
          </NavLink>
          <NavLink to="/student/results" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            Results
          </NavLink>
          <NavLink to="/student/submissions" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            My Submissions
          </NavLink>
          <NavLink to="/student/profile" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            Profile
          </NavLink>
        </nav>
        <div className="sidebar-foot">
          <Link to="/" className="btn ghost full">
            Back to Home
          </Link>
          <button type="button" className="btn primary full" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>
      <section className="shell-content">
        <Outlet />
      </section>
    </div>
  );
}

