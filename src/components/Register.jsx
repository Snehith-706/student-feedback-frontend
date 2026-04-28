import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { authService } from '../api/authService';

export function Register() {
  const location = useLocation();
  const [role, setRole] = useState(() => {
    return location.pathname.includes('/admin') ? 'admin' : 'student';
  });
  const [formData, setFormData] = useState({
    fullName: '',
    studentId: '',
    email: '',
    password: '',
    confirmPassword: '',
    adminSecretKey: ''
  });
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setError('');
    setLoading(true);
    
    try {
      const endpoint = role === 'student' ? authService.registerStudent : authService.registerAdmin;
      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        ...(role === 'student' ? { studentId: formData.studentId } : { adminSecretKey: formData.adminSecretKey })
      };
      const response = await endpoint(payload);
      
      setIsRegistered(true);
      setSuccess(response.message || 'Registration successful! Please check your email to verify your account.');
    } catch (err) {
      console.error(err.response?.data || err);
      if (err.response?.data) {
        const data = err.response.data;
        if (data.message) {
          setError(data.message);
        } else if (typeof data === 'object') {
          const errors = Object.values(data).join(', ');
          setError(errors || 'Registration failed. Try again.');
        } else {
          setError('Registration failed. Try again.');
        }
      } else {
        setError('Network error. Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  }

  if (isRegistered) {
    return (
      <div className="auth-container">
        <div className="auth-card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>📧</div>
          <h1 className="auth-title">Verify Your Email</h1>
          <p className="auth-subtitle">
            {success}
          </p>
          <div className="stack" style={{ marginTop: '2rem' }}>
            <Link to="/login" className="btn primary full">Back to Login</Link>
            <p className="muted" style={{ fontSize: '0.875rem', marginTop: '1rem' }}>
              Didn't receive the email? Check your spam folder or wait a few minutes.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Create an account</h1>
        <p className="auth-subtitle">Join education community to share feedback.</p>
        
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

        {error && <div className="alert danger">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              type="text"
              required
              value={formData.fullName}
              onChange={e => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="Enter your name"
            />
          </div>

          <div className="field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              placeholder="name@example.com"
            />
          </div>

          {role === 'student' ? (
            <div className="field">
              <label htmlFor="studentId">Student ID</label>
              <input
                id="studentId"
                type="text"
                required
                value={formData.studentId}
                onChange={e => setFormData({ ...formData, studentId: e.target.value })}
                placeholder="e.g. 21CS001"
              />
            </div>
          ) : (
            <div className="field">
              <label htmlFor="secretKey">Admin Secret Key</label>
              <input
                id="secretKey"
                type="password"
                required
                value={formData.adminSecretKey}
                onChange={e => setFormData({ ...formData, adminSecretKey: e.target.value })}
                placeholder="Enter secret key"
              />
            </div>
          )}

          <div className="grid-2">
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                required
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>
            <div className="field">
              <label htmlFor="confirmPassword">Confirm</label>
              <input
                id="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="••••••••"
              />
            </div>
          </div>

          <button className="btn primary full" type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
