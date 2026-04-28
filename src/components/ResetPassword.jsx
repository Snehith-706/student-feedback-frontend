import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

export function ResetPassword() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('entering'); // entering, success, error
  const [message, setMessage] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const params = new URLSearchParams(location.search);
  const token = params.get('token');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Invalid reset link. Token is missing.');
    }
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setStatus('error');
      setMessage('Passwords do not match.');
      return;
    }

    setLoading(true);
    setStatus('entering');

    try {
      const res = await api.post(`/auth/reset-password?token=${token}&newPassword=${newPassword}`);
      setStatus('success');
      setMessage(res.data.message || 'Password reset successfully!');
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Error resetting password. Link may be expired.');
    } finally {
      setLoading(false);
    }
  }

  if (status === 'success') {
    return (
      <div className="auth-container">
        <div className="auth-card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>✅</div>
          <h1 className="auth-title">Success!</h1>
          <p className="auth-subtitle">
            {message}
          </p>
          <div className="stack" style={{ marginTop: '2rem' }}>
            <Link to="/login" className="btn primary full">Sign In Now</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Reset Password</h1>
        <p className="auth-subtitle">Please enter your new password below.</p>

        {status === 'error' && <div className="alert danger">{message}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="newPassword">New Password</label>
            <input
              id="newPassword"
              type="password"
              required
              placeholder="••••••••"
              value={newPassword}
              onChange={e => { setNewPassword(e.target.value); if(status==='error') setStatus('entering'); }}
            />
          </div>

          <div className="field">
            <label htmlFor="confirmPassword">Confirm New Password</label>
            <input
              id="confirmPassword"
              type="password"
              required
              placeholder="••••••••"
              value={confirmPassword}
              onChange={e => { setConfirmPassword(e.target.value); if(status==='error') setStatus('entering'); }}
            />
          </div>

          <button className="btn primary full" type="submit" disabled={loading || !token}>
            {loading ? 'Updating password...' : 'Update password'}
          </button>
        </form>

        <p className="auth-footer">
           Looking to sign in? <Link to="/login">Click here</Link>
        </p>
      </div>
    </div>
  );
}
