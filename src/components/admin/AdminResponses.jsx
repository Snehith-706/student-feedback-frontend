import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../api/adminService';

export function AdminResponses() {
  const [courses, setCourses] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [loading, setLoading] = useState(true);

  async function fetchResponses() {
    try {
      setLoading(true);
      const [coursesRes, subsRes] = await Promise.all([
         adminService.getCourses(),
         adminService.getResponses()
      ]);
      setCourses(coursesRes);
      setSubmissions(subsRes);
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchResponses();
  }, []);

  const rows = [...submissions]
    .filter(f => (courseId ? String(f.courseId) === String(courseId) : true))
    .sort((a, b) => String(b.submittedAt || '').localeCompare(String(a.submittedAt || '')))
    .map(f => {
      const course = courses.find(c => String(c.id) === String(f.courseId));
      return {
        id: f.id,
        courseName: course?.courseName || 'Unknown course',
        studentName: f.studentName || 'Anonymous',
        createdAt: f.submittedAt ? new Date(f.submittedAt).toLocaleString() : '—',
        answerCount: (f.answers || []).length
      };
    });

  if (loading) return <div className="page"><p>Loading responses...</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Responses</h1>
        <p className="muted">Browse all student submissions retrieved securely from the database.</p>
      </div>

      <div className="card">
        {courses.length === 0 ? (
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
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.courseName}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="btn ghost" onClick={fetchResponses}>
                Refresh data
              </button>
            </div>

            {rows.length === 0 ? (
              <p className="muted">No responses yet for this filter.</p>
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

