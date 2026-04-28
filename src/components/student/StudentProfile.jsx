import React, { useEffect, useState } from 'react';
import { useAuth } from '../../AuthProvider.jsx';
import { studentService } from '../../api/studentService';

export function StudentProfile() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    async function loadProfile() {
       try {
         const res = await studentService.getProfile();
         setFormData({
           fullName: res.fullName || '',
           email: res.email || '',
           password: ''
         });
       } catch(err) {
         console.error(err);
       }
    }
    loadProfile();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    
    try {
      // 1. Update basic profile info
      await studentService.updateProfile({ 
        fullName: formData.fullName,
        email: formData.email 
      });

      // 2. Update password if provided
      if (formData.password.trim()) {
        await studentService.changePassword({ 
          newPassword: formData.password 
        });
      }
      
      setFormData(prev => ({ ...prev, password: '' }));
      setMessage('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Profile Settings</h1>
        <p className="muted">Manage your personal information and security.</p>
      </div>

      <div className="card" style={{ maxWidth: '600px' }}>
        <form className="form" onSubmit={handleSave}>
          {message && <div className="alert success">{message}</div>}
          {error && <div className="alert danger">{error}</div>}

          <div className="field">
            <label>Name</label>
            <input 
              type="text" 
              required
              value={formData.fullName} 
              onChange={e => setFormData({ ...formData, fullName: e.target.value })} 
              placeholder="Your full name"
            />
          </div>

          <div className="field">
            <label>Email Address</label>
            <input 
              type="email" 
              required
              value={formData.email} 
              onChange={e => setFormData({ ...formData, email: e.target.value })} 
              placeholder="name@example.com"
            />
          </div>

          <div className="field">
            <label>New Password (leave blank to keep current)</label>
            <input
              type="password"
              value={formData.password}
              onChange={e => setFormData({ ...formData, password: e.target.value })}
              placeholder="Minimum 6 characters"
            />
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <button className="btn primary" type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


