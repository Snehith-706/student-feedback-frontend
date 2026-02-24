import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadData } from '../../storage.js';

export function AdminResponses() {
  const [version, setVersion] = useState(0);
  const data = useMemo(() => loadData(), [version]);
  const [courseId, setCourseId] = useState('');

  const rows = useMemo(() => {
    const feedback = (data.feedback || []).filter(f => (courseId ? f.courseId === courseId : true));
    return feedback
      .slice()
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      .map(f => {
        const course = data.courses.find(c => c.id === f.courseId);
        return {
          id: f.id,
          courseName: course?.name || 'Unknown course',
          studentName: f.studentName || 'Anonymous',
          createdAt: f.createdAt ? new Date(f.createdAt).toLocaleString() : '—',
          answerCount: (f.answers || []).length
        };
      });
  }, [courseId, data.courses, data.feedback]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Responses</h1>
        <p className="muted">Browse all student submissions stored in this browser.</p>
      </div>

      <div className="card">
        {data.courses.length === 0 ? (
          <p className="muted">
            No courses configured yet. Go to <Link to="/admin/courses">Courses &amp; Forms</Link> to
            add a course first.
          </p>
        ) : (
          <>
            <div className="responses-header-row">
              <label className="field">
                <span>Filter by course</span>
                <select value={courseId} onChange={e => setCourseId(e.target.value)}>
                  <option value="">All courses</option>
                  {data.courses.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="btn ghost" onClick={() => setVersion(v => v + 1)}>
                Refresh data
              </button>
            </div>

            {rows.length === 0 ? (
              <p className="muted">No responses yet for this course.</p>
            ) : (
              <div className="table">
                <div className="trow thead">
                  <div>Course</div>
                  <div>Student</div>
                  <div>Submitted</div>
                  <div>Answers</div>
                </div>
                {rows.map(r => (
                  <div className="trow" key={r.id}>
                    <div className="tcell strong">{r.courseName}</div>
                    <div className="tcell">{r.studentName}</div>
                    <div className="tcell">{r.createdAt}</div>
                    <div className="tcell">{r.answerCount}</div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

