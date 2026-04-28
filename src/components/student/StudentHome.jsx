import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../AuthProvider.jsx';
import { studentService } from '../../api/studentService';
import { publicService } from '../../api/publicService';

export function StudentHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    enrolledCourses: 0,
    pendingFeedback: 0,
    mySubmissionsCount: 0
  });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
        try {
            const [dashboardRes, coursesRes] = await Promise.all([
               studentService.getDashboard(),
               publicService.getCourses()
            ]);
            setStats(dashboardRes);
            setCourses(coursesRes);
        } catch(err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }
    fetchData();
  }, []);

  if (loading) return <div className="page"><p>Loading student dashboard...</p></div>;


  return (
    <div className="page">
      <div className="page-header">
        <h1>Available Feedback Forms</h1>
        <p className="muted">
          Welcome back, {user?.name || 'Student'}. Review your pending course evaluations below.
        </p>
      </div>

      <div className="card">
        <div className="student-summary-row" style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
          <div>
            <div className="metric-label">Enrolled Courses</div>
            <div className="metric-value">{stats.enrolledCourses}</div>
          </div>
          <div>
            <div className="metric-label">Pending Feedback</div>
            <div className="metric-value" style={{ color: 'var(--primary)' }}>{stats.pendingFeedback}</div>
          </div>
          <div>
            <div className="metric-label">Completed</div>
            <div className="metric-value" style={{ color: 'var(--success)' }}>{stats.mySubmissionsCount}</div>
          </div>
        </div>


        <div className="course-card-grid">
          {courses.length === 0 ? (
            <p className="muted">No feedback forms are available yet.</p>
          ) : (
            courses.map(course => (
              <div key={course.id} className="course-card">
                <div className="course-tag">{course.courseCode || 'COURSE'}</div>
                <h3 className="course-title">{course.courseName}</h3>
                <p className="course-meta">{course.instructorName || 'Instructor TBA'}</p>
                <p className="course-status">Evaluation active</p>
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

