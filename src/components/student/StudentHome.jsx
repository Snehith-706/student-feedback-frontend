import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../AuthProvider.jsx';
import { loadData } from '../../storage.js';

export function StudentHome() {
  const { user } = useAuth();
  const [data] = useState(() => loadData());

  const myCount = useMemo(() => {
    if (!user?.id) return 0;
    return (data.feedback || []).filter(f => f.studentId === user.id).length;
  }, [data.feedback, user?.id]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Available Feedback Forms</h1>
        <p className="muted">
          Welcome back, {user?.name || 'Student'}. Review your pending course evaluations below.
        </p>
      </div>

      <div className="card">
        <div className="student-summary-row">
          <div>
            <div className="metric-label">Pending forms</div>
            <div className="metric-value">{data.courses.length}</div>
          </div>
          <div>
            <div className="metric-label">Completed</div>
            <div className="metric-value">{myCount}</div>
          </div>
        </div>

        <div className="course-card-grid">
          {data.courses.length === 0 ? (
            <p className="muted">No feedback forms are available yet.</p>
          ) : (
            data.courses.map(course => (
              <div key={course.id} className="course-card">
                <div className="course-tag">{course.code || 'COURSE'}</div>
                <h3 className="course-title">{course.name}</h3>
                <p className="course-meta">{course.instructor || 'Instructor TBA'}</p>
                <p className="course-status">Evaluation pending</p>
                <Link className="btn primary full" to={`/student/feedback?courseId=${course.id}`}>
                  Give Feedback
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

