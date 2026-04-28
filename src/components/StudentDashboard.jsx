import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { studentService } from '../api/studentService';
import { publicService } from '../api/publicService';

export function StudentDashboard() {
  const location = useLocation();
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [activeForm, setActiveForm] = useState(null);
  
  const [studentName, setStudentName] = useState('');
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Initialize and load courses
  useEffect(() => {
    async function loadCourses() {
      try {
        const res = await publicService.getCourses();
        setCourses(res);
        const params = new URLSearchParams(location.search);
        let defaultId = params.get('courseId');
        if (!defaultId && res.length > 0) {
           defaultId = String(res[0].id);
        }
        if (defaultId) setSelectedCourseId(defaultId);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingCourses(false);
      }
    }
    loadCourses();
  }, [location.search]);

  // Load the active feedback form when the selected course changes
  useEffect(() => {
    async function loadActiveForm() {
      if (!selectedCourseId) return;
      try {
        const res = await studentService.getFormForCourse(selectedCourseId);
        setActiveForm(res);
        setAnswers({});
      } catch (err) {
        setActiveForm(null);
      }
    }
    loadActiveForm();
  }, [selectedCourseId]);

  function handleCourseChange(e) {
    setSelectedCourseId(e.target.value);
    setSubmitted(false);
    setSubmitError('');
  }

  function handleAnswerChange(questionId, value) {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedCourseId || !activeForm) return;

    setSubmitError('');
    try {
      const payloadAnswers = activeForm.questions.map(q => ({
        questionId: q.id,
        textAnswer: answers[q.id] ?? (q.questionType === 'RATING' ? '3' : '')
      }));

      await studentService.submitFeedback({
        formId: activeForm.id,
        courseId: parseInt(selectedCourseId, 10),
        anonymousName: studentName.trim() || 'Anonymous',
        isAnonymous: !studentName.trim(),
        answers: payloadAnswers
      });
      
      setSubmitted(true);
      setAnswers({});
    } catch(err) {
      if (err.response?.data?.message) {
        setSubmitError(err.response.data.message);
      } else {
        setSubmitError('Failed to submit feedback. You may have already submitted for this course.');
      }
    }
  }

  const selectedCourse = courses.find(c => String(c.id) === String(selectedCourseId));

  return (
    <div className="page">
      <div className="page-header">
        <h1>Student feedback</h1>
        <p className="muted">
          Choose your course and share honest feedback. Your responses help improve teaching quality.
        </p>
      </div>
      {loadingCourses ? (
        <div className="card"><p className="muted">Loading courses...</p></div>
      ) : courses.length === 0 ? (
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
                {courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.courseName}
                    {course.courseCode ? ` (${course.courseCode})` : ''}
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

            {selectedCourse && (
              <div className="question-group">
                <h3 className="section-title">Feedback for {selectedCourse.courseName}</h3>
                {!activeForm ? (
                  <p className="muted">No active feedback form available for this course right now.</p>
                ) : (
                  activeForm.questions.map(q => (
                    <div key={q.id} className="question">
                      <label className="field">
                        <span>{q.questionText}</span>
                        {q.questionType === 'RATING' ? (
                          <div className="rating-row">
                            {[1, 2, 3, 4, 5].map(val => (
                              <label key={val} className="rating-option">
                                <input
                                  type="radio"
                                  name={String(q.id)}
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
                  ))
                )}
              </div>
            )}

            {submitError && <p className="success" style={{color: 'red'}}>{submitError}</p>}
            {submitted && <p className="success">Thank you! Your feedback has been securely submitted!</p>}
            
            {activeForm && (
                <button className="btn primary" type="submit" disabled={!selectedCourseId}>
                  Submit feedback
                </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
