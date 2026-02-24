import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { loadData, saveData, createEmptyQuestionSet } from '../storage.js';

function useFeedbackData() {
  const [data, setData] = useState(() => loadData());

  useEffect(() => {
    saveData(data);
  }, [data]);

  return [data, setData];
}

function CoursesPage({ data, setData }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', code: '', instructor: '' });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleAddCourse(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    const id = `${Date.now()}`;
    const newCourse = { id, name: form.name.trim(), code: form.code.trim(), instructor: form.instructor.trim() };

    setData(prev => {
      const next = {
        ...prev,
        courses: [...prev.courses, newCourse],
        questionsByCourse: {
          ...prev.questionsByCourse,
          [id]: createEmptyQuestionSet(id)
        }
      };
      return next;
    });
    setForm({ name: '', code: '', instructor: '' });
  }

  function handleOpenCourse(courseId) {
    navigate(`/admin/courses/${courseId}`);
  }

  return (
    <div className="grid-2">
      <div className="card">
        <h2>Courses</h2>
        {data.courses.length === 0 ? (
          <p className="muted">No courses yet. Add your first course.</p>
        ) : (
          <ul className="list">
            {data.courses.map(course => (
              <li key={course.id} className="list-item clickable" onClick={() => handleOpenCourse(course.id)}>
                <div>
                  <div className="list-title">{course.name}</div>
                  <div className="list-subtitle">
                    {course.code ? `${course.code} · ` : ''}
                    {course.instructor || 'Instructor not set'}
                  </div>
                </div>
                <span className="pill">
                  {(data.feedback || []).filter(f => f.courseId === course.id).length} responses
                </span>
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
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Data Structures"
              required
            />
          </label>
          <label className="field">
            <span>Course code (optional)</span>
            <input
              type="text"
              name="code"
              value={form.code}
              onChange={handleChange}
              placeholder="e.g. CS201"
            />
          </label>
          <label className="field">
            <span>Instructor (optional)</span>
            <input
              type="text"
              name="instructor"
              value={form.instructor}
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

function CourseDetail({ data, setData }) {
  const { courseId } = useParams();
  const course = data.courses.find(c => c.id === courseId);
  const [newQuestion, setNewQuestion] = useState({ text: '', type: 'rating' });

  const questions = data.questionsByCourse[courseId] || [];
  const courseFeedback = (data.feedback || []).filter(f => f.courseId === courseId);

  const metrics = useMemo(() => {
    if (courseFeedback.length === 0) return null;

    const ratingTotals = {};
    const ratingCounts = {};
    const comments = [];

    courseFeedback.forEach(fb => {
      fb.answers.forEach(answer => {
        const q = questions.find(q => q.id === answer.questionId);
        if (!q) return;
        if (q.type === 'rating') {
          ratingTotals[q.id] = (ratingTotals[q.id] || 0) + Number(answer.value || 0);
          ratingCounts[q.id] = (ratingCounts[q.id] || 0) + 1;
        } else if (q.type === 'text' && answer.value && answer.value.trim()) {
          comments.push({
            question: q.text,
            text: answer.value.trim(),
            studentName: fb.studentName || 'Anonymous'
          });
        }
      });
    });

    const ratingSummaries = questions
      .filter(q => q.type === 'rating')
      .map(q => ({
        id: q.id,
        question: q.text,
        average:
          ratingCounts[q.id] && ratingCounts[q.id] > 0
            ? (ratingTotals[q.id] / ratingCounts[q.id]).toFixed(1)
            : '–',
        responses: ratingCounts[q.id] || 0
      }));

    return {
      totalResponses: courseFeedback.length,
      ratingSummaries,
      comments
    };
  }, [courseFeedback, questions]);

  function handleQuestionChange(e) {
    const { name, value } = e.target;
    setNewQuestion(prev => ({ ...prev, [name]: value }));
  }

  function handleAddQuestion(e) {
    e.preventDefault();
    if (!newQuestion.text.trim()) return;
    const q = {
      id: `${courseId}-${Date.now()}`,
      text: newQuestion.text.trim(),
      type: newQuestion.type
    };
    setData(prev => ({
      ...prev,
      questionsByCourse: {
        ...prev.questionsByCourse,
        [courseId]: [...(prev.questionsByCourse[courseId] || []), q]
      }
    }));
    setNewQuestion({ text: '', type: 'rating' });
  }

  function handleDeleteQuestion(questionId) {
    setData(prev => ({
      ...prev,
      questionsByCourse: {
        ...prev.questionsByCourse,
        [courseId]: (prev.questionsByCourse[courseId] || []).filter(q => q.id !== questionId)
      }
    }));
  }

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
        <h2>{course.name}</h2>
        <p className="muted">
          {course.code && <span>{course.code} · </span>}
          {course.instructor || 'Instructor not set'}
        </p>
        <h3 className="section-title">Feedback form</h3>
        {questions.length === 0 ? (
          <p className="muted">No questions yet for this course.</p>
        ) : (
          <ul className="list">
            {questions.map(q => (
              <li key={q.id} className="list-item">
                <div>
                  <div className="list-title">{q.text}</div>
                  <div className="list-subtitle">
                    {q.type === 'rating' ? '5-point rating' : 'Open text'}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn link danger"
                  onClick={() => handleDeleteQuestion(q.id)}
                >
                  Remove
                </button>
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
              <option value="rating">Rating (1–5)</option>
              <option value="text">Text</option>
            </select>
          </label>
          <button className="btn primary" type="submit">
            Add question
          </button>
        </form>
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

function OverviewPage({ data }) {
  if (!data.courses.length) {
    return (
      <div className="card">
        <h2>Overview</h2>
        <p className="muted">
          No courses configured yet. Start by adding a course in the Courses tab.
        </p>
      </div>
    );
  }

  const totalResponses = (data.feedback || []).length;

  return (
    <div className="card">
      <h2>Overview</h2>
      <div className="metrics-row">
        <div className="metric-tile">
          <div className="metric-label">Courses</div>
          <div className="metric-value">{data.courses.length}</div>
        </div>
        <div className="metric-tile">
          <div className="metric-label">Total responses</div>
          <div className="metric-value">{totalResponses}</div>
        </div>
      </div>
      <h3 className="section-title">Courses</h3>
      <ul className="list">
        {data.courses.map(course => {
          const responses = (data.feedback || []).filter(f => f.courseId === course.id).length;
          return (
            <li key={course.id} className="list-item">
              <div>
                <div className="list-title">{course.name}</div>
                <div className="list-subtitle">
                  {course.code && <span>{course.code} · </span>}
                  {course.instructor || 'Instructor not set'}
                </div>
              </div>
              <span className="pill">
                {responses} response{responses === 1 ? '' : 's'}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function AdminOverview() {
  const [data] = useFeedbackData();
  return (
    <div className="page">
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p className="muted">
          Overview of institutional feedback and performance metrics.
        </p>
      </div>
      <OverviewPage data={data} />
    </div>
  );
}

export function AdminCourses() {
  const [data, setData] = useFeedbackData();
  return (
    <div className="page">
      <div className="page-header">
        <h1>Create Evaluation</h1>
        <p className="muted">Design feedback forms and assign them to courses.</p>
      </div>
      <CoursesPage data={data} setData={setData} />
    </div>
  );
}

export function AdminCourseDetail() {
  const [data, setData] = useFeedbackData();
  return (
    <div className="page">
      <CourseDetail data={data} setData={setData} />
    </div>
  );
}

// Backwards compat: default export used by older routes
export function AdminDashboard() {
  return <AdminOverview />;
}
