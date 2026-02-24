import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthProvider.jsx';

export function AppShell({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, role, user, logout } = useAuth();

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand-text">Student Feedback System</span>
        </div>
        <nav className="top-nav">
          <Link to="/" className={location.pathname === '/' ? 'nav-link active' : 'nav-link'}>
            Home
          </Link>
          <Link
            to="/admin"
            className={location.pathname.startsWith('/admin') ? 'nav-link active' : 'nav-link'}
          >
            Admin
          </Link>
          <Link
            to="/student"
            className={location.pathname.startsWith('/student') ? 'nav-link active' : 'nav-link'}
          >
            Student
          </Link>
          {!isAuthenticated ? (
            <Link
              to="/login"
              state={{ from: location.pathname }}
              className={location.pathname === '/login' ? 'nav-link active' : 'nav-link'}
            >
              Login
            </Link>
          ) : (
            <button type="button" className="nav-link nav-btn" onClick={handleLogout}>
              Logout ({user?.name || role})
            </button>
          )}
        </nav>
      </header>
      <main className="app-main">{children}</main>
      <footer className="app-footer">
        <span>FSAD-PS33: Student Feedback &amp; Evaluation</span>
      </footer>
    </div>
  );
}

