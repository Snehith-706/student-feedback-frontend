import React, { useEffect, useState } from 'react';
import { studentService } from '../../api/studentService';

export function StudentSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSubmissions() {
      try {
        const res = await studentService.getSubmissions();
        setSubmissions(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchSubmissions();
  }, []);

  const rows = [...submissions].sort((a,b) => String(b.submittedAt || '').localeCompare(String(a.submittedAt || ''))).map(s => ({
    id: s.id,
    course: s.courseId ? `Course ID: ${s.courseId}` : 'Unknown course', // In a real app we would join with courses
    submitted: s.submittedAt ? new Date(s.submittedAt).toLocaleString() : '—',
    answers: (s.answers || []).length
  }));

  if (loading) return <div className="page"><p>Loading submissions...</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>My submissions</h1>
        <p className="muted">Your feedback entries securely retrieved from the database.</p>
      </div>

      <div className="card">
        {rows.length === 0 ? (
          <p className="muted">No submissions yet. Submit feedback from the Give Feedback page.</p>
        ) : (
          <div className="table">
            <div className="trow thead">
              <div>Course Reference</div>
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

