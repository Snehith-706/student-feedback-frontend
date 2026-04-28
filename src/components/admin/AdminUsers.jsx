import React, { useEffect, useState } from 'react';
import { adminService } from '../../api/adminService';

export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    try {
      setLoading(true);
      const res = await adminService.getUsers();
      setUsers(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(userId) {
    if (!window.confirm("Are you sure you want to remove this user?")) return;
    try {
      await adminService.deleteUser(userId);
      setMessage('User removed successfully.');
      fetchUsers();
    } catch(err) {
      console.error(err);
      setMessage('Failed to remove user.');
    }
  }

  const students = users.filter(u => u.role === 'ROLE_STUDENT');

  if (loading) return <div className="page"><p>Loading users...</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Users</h1>
        <p className="muted">
          Manage registered student accounts via the live backend connection.
        </p>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2>Registered Students</h2>
          {message && <p className="success">{message}</p>}
          {students.length === 0 ? (
            <p className="muted">No students have registered yet.</p>
          ) : (
            <ul className="list">
              {students.map(s => (
                <li key={s.id} className="list-item">
                  <div>
                    <div className="list-title">{s.fullName}</div>
                    <div className="list-subtitle">Email: {s.email}</div>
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
          <p className="muted">
             Students can now register themselves from the public Registration page using the new full authentication flow. Ensure users sign up with their respective email accounts.
          </p>
        </div>
      </div>
    </div>
  );
}

