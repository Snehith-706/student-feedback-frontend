import React, { useState } from 'react';
import { loadData, saveData } from '../../storage.js';

export function AdminSettings() {
  const [data, setData] = useState(() => loadData());
  const [message, setMessage] = useState('');

  function update(next) {
    setData(next);
    saveData(next);
  }

  function resetFeedback() {
    setMessage('');
    update({
      ...data,
      feedback: []
    });
    setMessage('All feedback responses cleared.');
  }

  function resetAll() {
    setMessage('');
    update({
      ...data,
      courses: [],
      questionsByCourse: {},
      feedback: []
    });
    setMessage('All courses, forms, and feedback cleared.');
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Settings</h1>
        <p className="muted">Utilities for demo and maintenance (local-only storage).</p>
      </div>

      <div className="card">
        <div className="settings-grid">
          <div className="settings-item">
            <div className="settings-title">Clear feedback only</div>
            <div className="settings-sub muted">
              Removes all student submissions but keeps courses and question sets.
            </div>
            <button type="button" className="btn ghost" onClick={resetFeedback}>
              Clear feedback
            </button>
          </div>

          <div className="settings-item">
            <div className="settings-title">Reset everything</div>
            <div className="settings-sub muted">
              Clears courses, forms, and all feedback. User accounts remain.
            </div>
            <button type="button" className="btn ghost" onClick={resetAll}>
              Reset all data
            </button>
          </div>
        </div>

        {message && <p className="success">{message}</p>}
      </div>
    </div>
  );
}

