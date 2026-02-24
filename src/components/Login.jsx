import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthProvider.jsx';

export function Login() {
  const { login, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from;
  const [activeRole, setActiveRole] = useState('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const helper = useMemo(() => {
    if (activeRole === 'admin') {
      return {
        label: 'Admin email',
        placeholder: 'admin@college.edu',
        demo: 'Demo: admin@college.edu / admin123'
      };
    }
    return {
      label: 'Student ID',
      placeholder: '21CS001',
      demo: 'Demo: 21CS001 / student123'
    };
  }, [activeRole]);

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const res = login({ role: activeRole, identifier, password });
    if (!res.ok) {
      setError(res.error || 'Login failed');
      return;
    }

    const fallback = activeRole === 'admin' ? '/admin' : '/student';
    navigate(from || fallback, { replace: true });
  }

  if (isAuthenticated) {
    return (
      <div className="auth-wrap">
        <div className="card auth-card">
          <h1>Already signed in</h1>
          <p className="muted">You are signed in as {role}.</p>
          <div className="auth-actions">
            <Link to={role === 'admin' ? '/admin' : '/student'} className="btn primary">
              Continue
            </Link>
            <Link to="/" className="btn ghost">
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <div className="auth-head">
          <div className="login-badge">🔒</div>
          <div className="auth-title">
            <h1>System Authentication</h1>
            <p className="muted">Access your institutional dashboard and course evaluations.</p>
          </div>
        </div>

        <div className="segmented">
          <button
            type="button"
            className={activeRole === 'student' ? 'seg-btn active' : 'seg-btn'}
            onClick={() => setActiveRole('student')}
          >
            Student
          </button>
          <button
            type="button"
            className={activeRole === 'admin' ? 'seg-btn active' : 'seg-btn'}
            onClick={() => setActiveRole('admin')}
          >
            Administrator
          </button>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Institutional email</span>
            <input
              type="text"
              value={identifier}
              onChange={e => setIdentifier(e.target.value)}
              placeholder={helper.placeholder}
              required
              autoComplete="username"
            />
          </label>
          <label className="field">
            <span>Security key</span>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter password"
              required
              autoComplete="current-password"
            />
          </label>
          {error && <div className="error-banner">{error}</div>}
          <button className="btn primary full" type="submit">
            {activeRole === 'admin' ? 'SIGN IN TO ADMIN PORTAL' : 'SIGN IN TO STUDENT PORTAL'}
          </button>
          <p className="muted-small">{helper.demo}</p>
        </form>
      </div>
    </div>
  );
}

