import React from 'react';

export function AdminSettings() {
  return (
    <div className="page">
      <div className="page-header">
        <h1>Settings</h1>
        <p className="muted">Database Management Information</p>
      </div>

      <div className="card">
        <div className="settings-grid">
          <div className="settings-item">
            <div className="settings-title">Database Administration</div>
            <div className="settings-sub muted">
              The application is now connected to a live MySQL production database. The legacy local-storage reset tools have been disabled to prevent accidental data loss. To perform data wipes, please interface directly with the MySQL server or backend APIs.
            </div>
            <button type="button" className="btn ghost" disabled>
              Clear feedback (Disabled)
            </button>
          </div>

          <div className="settings-item">
            <div className="settings-title">Full Reset</div>
            <div className="settings-sub muted">
              Reset functions are currently disabled via the frontend for security reasons.
            </div>
            <button type="button" className="btn ghost" disabled>
              Reset all data (Disabled)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

