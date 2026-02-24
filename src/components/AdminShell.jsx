import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthProvider.jsx';

export function AdminShell() {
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
          <div className="sidebar-title">Admin</div>
          <div className="sidebar-sub">{user?.name || 'Admin'}</div>
        </div>
        <nav className="sidebar-nav">
          <NavLink end to="/admin" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            Dashboard
          </NavLink>
          <NavLink to="/admin/courses" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            Create Feedback Form
          </NavLink>
          <NavLink to="/admin/responses" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            View Responses
          </NavLink>
          <NavLink to="/admin/users" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            Analytics
          </NavLink>
          <NavLink to="/admin/settings" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            Manage Courses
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

