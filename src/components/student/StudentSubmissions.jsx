import React, { useMemo, useState } from 'react';
import { loadData } from '../../storage.js';
import { useAuth } from '../../AuthProvider.jsx';

export function StudentSubmissions() {
  const { user } = useAuth();
  const [data] = useState(() => loadData());

  const rows = useMemo(() => {
    const mine = (data.feedback || []).filter(f => f.studentId === user?.id);
    return mine
      .slice()
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      .map(f => {
        const course = data.courses.find(c => c.id === f.courseId);
        return {
          id: f.id,
          course: course?.name || 'Unknown course',
          submitted: f.createdAt ? new Date(f.createdAt).toLocaleString() : '—',
          answers: (f.answers || []).length
        };
      });
  }, [data.courses, data.feedback, user?.id]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>My submissions</h1>
        <p className="muted">Your feedback entries stored in this browser.</p>
      </div>

      <div className="card">
        {rows.length === 0 ? (
          <p className="muted">No submissions yet. Submit feedback from the Give Feedback page.</p>
        ) : (
          <div className="table">
            <div className="trow thead">
              <div>Course</div>
              <div>Submitted</div>
              <div>Answers</div>
            </div>
            {rows.map(r => (
              <div className="trow" key={r.id}>
                <div className="tcell strong">{r.course}</div>
                <div className="tcell">{r.submitted}</div>
                <div className="tcell">{r.answers}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

