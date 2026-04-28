import React, { useEffect, useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

export function VerifyEmail() {
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');

    if (!token) {
      setStatus('error');
      setMessage('Invalid or missing verification token.');
      return;
    }

    async function verify() {
      try {
        const res = await api.get(`/auth/verify-email?token=${token}`);
        setStatus('success');
        setMessage(res.data.message || 'Email verified successfully!');
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed. The link might be expired or invalid.');
      }
    }

    verify();
  }, [location.search]);

  return (
    <div className="auth-container" style={{ textAlign: 'center', marginTop: '4rem' }}>
      <div className="card" style={{ maxWidth: '450px', margin: '0 auto', padding: '2rem' }}>
        <h1 style={{ marginBottom: '1rem' }}>
            {status === 'verifying' && 'Verifying Your Email...'}
            {status === 'success' && 'Verification Successful! 🎉'}
            {status === 'error' && 'Verification Failed'}
        </h1>
        
        <p className="muted" style={{ marginBottom: '2rem' }}>
          {status === 'verifying' && 'Please wait while we activate your account...'}
          {status !== 'verifying' && message}
        </p>

        {status === 'success' && (
          <Link to="/login" className="btn primary full">
            Go to Login
          </Link>
        )}

        {status === 'error' && (
          <div className="stack">
             <Link to="/register" className="btn primary full">
                Back to Registration
             </Link>
             <p className="muted" style={{ fontSize: '0.875rem', marginTop: '1rem' }}>
                 Need help? Contact support or try registering again.
             </p>
          </div>
        )}
      </div>
    </div>
  );
}
