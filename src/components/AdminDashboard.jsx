import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminService } from '../api/adminService';
import api from '../api/axiosConfig';

function CoursesPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ courseName: '', courseCode: '', instructorName: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  async function handleDeleteCourse(id) {
    if (!window.confirm('Are you sure you want to delete this course? This will remove all associated feedback forms and responses.')) {
        return;
    }
    try {
      await adminService.deleteCourse(id);
      fetchCourses();
      alert('Course deleted successfully');
    } catch(err) {
      console.error(err);
      alert('Failed to delete course');
    }
  }

  async function fetchCourses() {
    try {
      const res = await adminService.getCourses();
      setCourses(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function handleAddCourse(e) {
    e.preventDefault();
    if (!form.courseName.trim()) return;
    
    try {
      await adminService.createCourse({
        course_name: form.courseName.trim(),
        course_code: form.courseCode.trim(),
        instructor_name: form.instructorName.trim(),
        isActive: true
      });
      setForm({ courseName: '', courseCode: '', instructorName: '' });
      fetchCourses();
    } catch (err) {
      console.error("Failed to add course", err);
    }
  }

  function handleOpenCourse(courseId) {
    navigate(`/admin/courses/${courseId}`);
  }

  if (loading) return <p>Loading courses...</p>;

  return (
    <div className="grid-2">
      <div className="card">
        <h2>Courses</h2>
        {courses.length === 0 ? (
          <p className="muted">No courses yet. Add your first course.</p>
        ) : (
          <ul className="list">
            {courses.map(course => (
              <li key={course.id} className="list-item clickable" onClick={() => handleOpenCourse(course.id)}>
                <div>
                  <div className="list-title">{course.course_name}</div>
                  <div className="list-subtitle">
                    {course.course_code ? `${course.course_code} · ` : ''}
                    {course.instructor_name || 'Instructor not set'}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="card">
        <h2>Add Course</h2>
        <form className="form" onSubmit={handleAddCourse}>
          <label className="field">
            <span>Course name</span>
            <input
              type="text"
              name="courseName"
              value={form.courseName}
              onChange={handleChange}
              placeholder="e.g. Data Structures"
              required
            />
          </label>
          <label className="field">
            <span>Course code (optional)</span>
            <input
              type="text"
              name="courseCode"
              value={form.courseCode}
              onChange={handleChange}
              placeholder="e.g. CS201"
            />
          </label>
          <label className="field">
            <span>Instructor (optional)</span>
            <input
              type="text"
              name="instructorName"
              value={form.instructorName}
              onChange={handleChange}
              placeholder="e.g. Dr. Sharma"
            />
          </label>
          <button className="btn primary" type="submit">
            Save course
          </button>
        </form>
      </div>
    </div>
  );
}

function CourseDetail() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [formConfig, setFormConfig] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [newQuestion, setNewQuestion] = useState({ text: '', type: 'RATING' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourseDetails();
  }, [courseId]);

  async function fetchCourseDetails() {
    try {
      const [courseRes, formsRes, subRes] = await Promise.all([
        adminService.getCourses().then(courses => courses.find(c => String(c.id) === String(courseId))),
        adminService.getForms(),
        adminService.getResponses()
      ]);
      setCourse(courseRes);
      
      const form = formsRes.find(f => String(f.courseId) === String(courseId));
      setFormConfig(form || null);
      
      if (form) {
        setSubmissions(subRes.filter(s => String(s.formId) === String(form.id)));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const metrics = useMemo(() => {
    if (submissions.length === 0 || !formConfig) return null;

    const questions = formConfig.questions || [];
    const ratingTotals = {};
    const ratingCounts = {};
    const comments = [];

    submissions.forEach(fb => {
      fb.answers.forEach(answer => {
        const q = questions.find(q => q.id === answer.questionId);
        if (!q) return;
        if (q.questionType === 'RATING') {
          ratingTotals[q.id] = (ratingTotals[q.id] || 0) + Number(answer.textAnswer || 0); // TextAnswer holds the rating value string
          ratingCounts[q.id] = (ratingCounts[q.id] || 0) + 1;
        } else if (q.questionType === 'TEXT' && answer.textAnswer && answer.textAnswer.trim()) {
          comments.push({
            question: q.questionText,
            text: answer.textAnswer.trim(),
            studentName: fb.studentName || 'Anonymous'
          });
        }
      });
    });

    const ratingSummaries = questions
      .filter(q => q.questionType === 'RATING')
      .map(q => ({
        id: q.id,
        question: q.questionText,
        average:
          ratingCounts[q.id] && ratingCounts[q.id] > 0
            ? (ratingTotals[q.id] / ratingCounts[q.id]).toFixed(1)
            : '–',
        responses: ratingCounts[q.id] || 0
      }));

    return {
      totalResponses: submissions.length,
      ratingSummaries,
      comments
    };
  }, [submissions, formConfig]);

  function handleQuestionChange(e) {
    const { name, value } = e.target;
    setNewQuestion(prev => ({ ...prev, [name]: value }));
  }

  async function handleCreateForm() {
    try {
      await api.post('/admin/forms', {
        courseId: courseId,
        title: `${course.courseName} Feedback`,
        description: 'Standard feedback form',
        isActive: true,
        allowAnonymous: true,
        questions: []
      });
      fetchCourseDetails();
    } catch(err) {
       console.error("Failed to create form", err);
    }
  }

  async function handleAddQuestion(e) {
    e.preventDefault();
    if (!newQuestion.text.trim() || !formConfig) return;
    
    const updatedForm = { ...formConfig };
    updatedForm.questions.push({
      questionText: newQuestion.text.trim(),
      questionType: newQuestion.type,
      isRequired: true,
      displayOrder: updatedForm.questions.length + 1
    });

    try {
      await api.put(`/admin/forms/${formConfig.id}`, updatedForm);
      setNewQuestion({ text: '', type: 'RATING' });
      fetchCourseDetails();
    } catch(err) {
      console.error(err);
    }
  }

  if (loading) return <p>Loading course...</p>;
  if (!course) {
    return (
      <div className="card">
        <p className="muted">Course not found.</p>
        <Link to="/admin" className="btn ghost">
          Back to courses
        </Link>
      </div>
    );
  }

  return (
    <div className="grid-2">
      <div className="card">
        <h2>{course.course_name}</h2>
        <p className="muted">
          {course.course_code && <span>{course.course_code} · </span>}
          {course.instructor_name || 'Instructor not set'}
        </p>
        <h3 className="section-title">Feedback form</h3>
        {!formConfig ? (
           <div style={{ textAlign: 'center', margin: '2rem 0' }}>
               <p className="muted" style={{ marginBottom: '1rem'}}>No feedback form actively exists for this course.</p>
               <button type="button" className="btn primary" onClick={handleCreateForm}>Initialize Form</button>
           </div>
        ) : (
          <>
            {formConfig.questions.length === 0 ? (
              <p className="muted">No questions yet for this course.</p>
            ) : (
              <ul className="list">
                {formConfig.questions.map(q => (
                  <li key={q.id} className="list-item">
                    <div>
                      <div className="list-title">{q.questionText}</div>
                      <div className="list-subtitle">
                        {q.questionType === 'RATING' ? '5-point rating' : 'Open text'}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <form className="form compact" onSubmit={handleAddQuestion}>
              <label className="field">
                <span>New question</span>
                <input
                  type="text"
                  name="text"
                  value={newQuestion.text}
                  onChange={handleQuestionChange}
                  placeholder="Enter the question text"
                />
              </label>
              <label className="field inline">
                <span>Type</span>
                <select name="type" value={newQuestion.type} onChange={handleQuestionChange}>
                  <option value="RATING">Rating (1–5)</option>
                  <option value="TEXT">Text</option>
                </select>
              </label>
              <button className="btn primary" type="submit">
                Add question
              </button>
            </form>
          </>
        )}
      </div>
      <div className="card">
        <h2>Analytics</h2>
        {!metrics || metrics.totalResponses === 0 ? (
          <p className="muted">
            No feedback submitted yet for this course. Ask students to fill out the form.
          </p>
        ) : (
          <>
            <div className="metrics-row">
              <div className="metric-tile">
                <div className="metric-label">Total responses</div>
                <div className="metric-value">{metrics.totalResponses}</div>
              </div>
            </div>
            <h3 className="section-title">Average ratings</h3>
            <ul className="list">
              {metrics.ratingSummaries.map(r => (
                <li key={r.id} className="list-item">
                  <div>
                    <div className="list-title">{r.question}</div>
                    <div className="list-subtitle">
                      {r.responses} response{r.responses === 1 ? '' : 's'}
                    </div>
                  </div>
                  <span className="pill strong">
                    {r.average}
                    {r.average !== '–' && <span className="muted-small"> / 5</span>}
                  </span>
                </li>
              ))}
            </ul>
            <h3 className="section-title">Student comments</h3>
            {metrics.comments.length === 0 ? (
              <p className="muted">No comments yet.</p>
            ) : (
              <ul className="comment-list">
                {metrics.comments.map((c, idx) => (
                  <li key={idx} className="comment">
                    <div className="comment-question">{c.question}</div>
                    <div className="comment-text">{c.text}</div>
                    <div className="comment-meta">– {c.studentName}</div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function OverviewPage() {
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalSubmissions: 0,
    recentSubmissions: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOverview() {
      try {
        const res = await api.get('/admin/dashboard');
        setStats(res.data);
      } catch (err) {
        console.error("Dashboard stats fetch failed", err);
      } finally {
        setLoading(false);
      }
    }
    fetchOverview();
  }, []);

  if (loading) return <p>Loading dashboard stats...</p>;

  return (
    <div className="stack">
      <div className="metrics-row">
        <div className="metric-tile">
          <div className="metric-label">Total Courses</div>
          <div className="metric-value">{stats.totalCourses}</div>
        </div>
        <div className="metric-tile">
          <div className="metric-label">Total Students</div>
          <div className="metric-value">{stats.totalStudents}</div>
        </div>
        <div className="metric-tile">
          <div className="metric-label">Total Responses</div>
          <div className="metric-value">{stats.totalSubmissions}</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2>Recent Activity</h2>
          {stats.recentSubmissions.length === 0 ? (
            <p className="muted">No recent activity found.</p>
          ) : (
            <ul className="list">
              {stats.recentSubmissions.map(sub => (
                <li key={sub.id} className="list-item">
                  <div>
                    <div className="list-title">{sub.Course?.course_name || 'Deleted Course'}</div>
                    <div className="list-subtitle">
                      Submitted by {sub.User?.email || 'Anonymous'} · {new Date(sub.submitted_at).toLocaleDateString()}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <h2>Quick Actions</h2>
          <div className="stack" style={{ gap: '0.75rem' }}>
            <Link to="/admin/courses" className="btn outline" style={{ textAlign: 'center' }}>Manage Courses</Link>
            <Link to="/admin/responses" className="btn outline" style={{ textAlign: 'center' }}>View Full Reports</Link>
            <Link to="/admin/users" className="btn outline" style={{ textAlign: 'center' }}>Manage Users</Link>
          </div>
        </div>
      </div>
    </div>
  );
}


export function AdminOverview() {
  return (
    <div className="page">
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p className="muted">
          Overview of institutional feedback and performance metrics.
        </p>
      </div>
      <OverviewPage />
    </div>
  );
}

export function AdminCourses() {
  return (
    <div className="page">
      <div className="page-header">
        <h1>Create Evaluation</h1>
        <p className="muted">Design feedback forms and assign them to courses.</p>
      </div>
      <CoursesPage />
    </div>
  );
}

export function AdminCourseDetail() {
  return (
    <div className="page">
      <CourseDetail />
    </div>
  );
}

export function AdminDashboard() {
  return <AdminOverview />;
}

