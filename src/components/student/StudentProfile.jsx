import React, { useState } from 'react';
import { useAuth } from '../../AuthProvider.jsx';
import { loadData, saveData } from '../../storage.js';
import { saveSession } from '../../auth.js';

export function StudentProfile() {
  const { user, session } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  function handleSave(e) {
    e.preventDefault();
    setMessage('');

    const data = loadData();
    const nextUsers = (data.users || []).map(u => {
      if (u.id !== user?.id) return u;
      return {
        ...u,
        name: name.trim() || u.name,
        password: password ? password : u.password
      };
    });

    saveData({ ...data, users: nextUsers });
    if (session) saveSession(session);
    setPassword('');
    setMessage('Profile updated.');
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Profile</h1>
        <p className="muted">Update your local demo profile details.</p>
      </div>

      <div className="card">
        <form className="form" onSubmit={handleSave}>
          <label className="field">
            <span>Student ID</span>
            <input type="text" value={user?.identifier || ''} disabled />
          </label>
          <label className="field">
            <span>Name</span>
            <input type="text" value={name} onChange={e => setName(e.target.value)} />
          </label>
          <label className="field">
            <span>Change password (optional)</span>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Leave blank to keep current password"
            />
          </label>
          <button className="btn primary" type="submit">
            Save changes
          </button>
          {message && <p className="success">{message}</p>}
        </form>
      </div>
    </div>
  );
}

