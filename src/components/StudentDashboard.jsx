import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { loadData, saveData } from '../storage.js';
import { useAuth } from '../AuthProvider.jsx';

export function StudentDashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const [data, setDataState] = useState(() => loadData());
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const questions = useMemo(
    () => (selectedCourseId ? data.questionsByCourse[selectedCourseId] || [] : []),
    [data.questionsByCourse, selectedCourseId]
  );

  // Initialize selected course from URL (courseId query) or fallback to first course
  useEffect(() => {
    if (selectedCourseId) return;
    const params = new URLSearchParams(location.search);
    const fromQuery = params.get('courseId');
    const initialId = fromQuery || data.courses[0]?.id || '';
    setSelectedCourseId(initialId);
  }, [selectedCourseId, location.search, data.courses]);

  function updateData(next) {
    setDataState(next);
    saveData(next);
  }

  function handleCourseChange(e) {
    setSelectedCourseId(e.target.value);
    setAnswers({});
    setSubmitted(false);
  }

  function handleAnswerChange(questionId, value) {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!selectedCourseId) return;

    const feedbackEntry = {
      id: `${Date.now()}`,
      courseId: selectedCourseId,
      studentName: studentName.trim() || 'Anonymous',
      studentId: user?.id || null,
      createdAt: new Date().toISOString(),
      answers: questions.map(q => ({
        questionId: q.id,
        value: answers[q.id] ?? (q.type === 'rating' ? '3' : '')
      }))
    };

    updateData({
      ...data,
      feedback: [...(data.feedback || []), feedbackEntry]
    });

    setSubmitted(true);
    setAnswers({});
  }

  const selectedCourse = data.courses.find(c => c.id === selectedCourseId);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Student feedback</h1>
        <p className="muted">
          Choose your course and share honest feedback. Your responses help improve teaching quality.
        </p>
      </div>
      {data.courses.length === 0 ? (
        <div className="card">
          <p className="muted">
            No courses are available yet. Ask your instructor or admin to configure courses first.
          </p>
        </div>
      ) : (
        <div className="card">
          <form className="form" onSubmit={handleSubmit}>
            <label className="field">
              <span>Select course</span>
              <select value={selectedCourseId} onChange={handleCourseChange} required>
                <option value="" disabled>
                  Choose a course
                </option>
                {data.courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                    {course.code ? ` (${course.code})` : ''}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Your name (optional)</span>
              <input
                type="text"
                value={studentName}
                onChange={e => setStudentName(e.target.value)}
                placeholder="You can leave this blank"
              />
            </label>

            {selectedCourse && questions.length > 0 && (
              <div className="question-group">
                <h3 className="section-title">Feedback for {selectedCourse.name}</h3>
                {questions.map(q => (
                  <div key={q.id} className="question">
                    <label className="field">
                      <span>{q.text}</span>
                      {q.type === 'rating' ? (
                        <div className="rating-row">
                          {[1, 2, 3, 4, 5].map(val => (
                            <label key={val} className="rating-option">
                              <input
                                type="radio"
                                name={q.id}
                                value={val}
                                checked={String(answers[q.id] ?? '') === String(val)}
                                onChange={e => handleAnswerChange(q.id, e.target.value)}
                              />
                              <span>{val}</span>
                            </label>
                          ))}
                        </div>
                      ) : (
                        <textarea
                          rows={3}
                          value={answers[q.id] ?? ''}
                          onChange={e => handleAnswerChange(q.id, e.target.value)}
                          placeholder="Write your suggestions..."
                        />
                      )}
                    </label>
                  </div>
                ))}
              </div>
            )}

            <button className="btn primary" type="submit" disabled={!selectedCourseId}>
              Submit feedback
            </button>

            {submitted && (
              <p className="success">
                Thank you! Your feedback has been recorded in this browser (local storage).
              </p>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
