import React, { useMemo, useState } from 'react';
import { loadData, saveData } from '../../storage.js';

export function AdminUsers() {
  const [data, setData] = useState(() => loadData());
  const [form, setForm] = useState({ identifier: '', name: '', password: '' });
  const [message, setMessage] = useState('');

  const students = useMemo(() => (data.users || []).filter(u => u.role === 'student'), [data.users]);

  function update(next) {
    setData(next);
    saveData(next);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleAddStudent(e) {
    e.preventDefault();
    setMessage('');
    if (!form.identifier.trim() || !form.password) return;

    const exists = (data.users || []).some(
      u => u.role === 'student' && String(u.identifier).toLowerCase() === form.identifier.trim().toLowerCase()
    );
    if (exists) {
      setMessage('Student already exists with this ID.');
      return;
    }

    const newUser = {
      id: `student-${Date.now()}`,
      role: 'student',
      identifier: form.identifier.trim(),
      password: form.password,
      name: form.name.trim() || form.identifier.trim()
    };

    update({
      ...data,
      users: [...(data.users || []), newUser]
    });
    setForm({ identifier: '', name: '', password: '' });
    setMessage('Student created.');
  }

  function handleDelete(userId) {
    update({
      ...data,
      users: (data.users || []).filter(u => u.id !== userId)
    });
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Users</h1>
        <p className="muted">
          Manage student accounts. Credentials are stored locally for demo purposes.
        </p>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2>Students</h2>
          {students.length === 0 ? (
            <p className="muted">No students yet.</p>
          ) : (
            <ul className="list">
              {students.map(s => (
                <li key={s.id} className="list-item">
                  <div>
                    <div className="list-title">{s.name}</div>
                    <div className="list-subtitle">ID: {s.identifier}</div>
                  </div>
                  <button type="button" className="btn link danger" onClick={() => handleDelete(s.id)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <h2>Add student</h2>
          <form className="form" onSubmit={handleAddStudent}>
            <label className="field">
              <span>Student ID</span>
              <input
                type="text"
                name="identifier"
                value={form.identifier}
                onChange={handleChange}
                placeholder="e.g. 21CS010"
                required
              />
            </label>
            <label className="field">
              <span>Name (optional)</span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Siva"
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Set a password"
                required
              />
            </label>
            <button className="btn primary" type="submit">
              Create student
            </button>
            {message && <p className="success">{message}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}

