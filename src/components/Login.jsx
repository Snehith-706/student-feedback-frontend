import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthProvider.jsx';

export function Login() {
  const [role, setRole] = useState('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || (role === 'admin' ? '/admin' : '/student');

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    if (location.state?.message) {
      setSuccess(location.state.message);
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      const result = await login({ role, identifier, password });
      if (!result.ok) {
        setError(result.error);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Sign in to continue to Student Feedback System.</p>

        <div className="role-switcher">
          <button 
            type="button"
            className={role === 'student' ? 'active' : ''} 
            onClick={() => { setRole('student'); setError(''); }}
          >
            Student
          </button>
          <button 
            type="button"
            className={role === 'admin' ? 'active' : ''} 
            onClick={() => { setRole('admin'); setError(''); }}
          >
            Administrator
          </button>
        </div>

        {success && <div className="alert success">{success}</div>}
        {error && <div className="alert danger">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="identifier">{role === 'student' ? 'Student ID or Email' : 'Email Address'}</label>
            <input
              id="identifier"
              type="text"
              required
              value={identifier}
              onChange={e => setIdentifier(e.target.value)}
              placeholder={role === 'student' ? 'e.g. 21CS001 or name@edu' : 'admin@college.edu'}
            />
          </div>

          <div className="field">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
               <label htmlFor="password">Password</label>
               <Link to="/forgot-password" style={{ fontSize: '0.875rem', color: 'var(--primary)' }}>Forgot password?</Link>
            </div>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button className="btn primary full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Create one</Link>
        </p>

        <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
          <p className="muted" style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>Demo Credentials:</p>
          <div style={{ fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', color: 'var(--muted)' }}>
            <p><strong>Admin:</strong> admin@college.edu / admin123</p>
            <p><strong>Student:</strong> 21CS001 / student123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
