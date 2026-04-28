import React, { useEffect, useMemo, useState } from 'react';
import { studentService } from '../api/studentService';
import { publicService } from '../api/publicService';

export function StudentResults() {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [activeForm, setActiveForm] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCourses() {
      try {
        const res = await publicService.getCourses();
        setCourses(res);
        if (res.length > 0) {
          setSelectedCourseId(res[0].id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadCourses();
  }, []);

  useEffect(() => {
    async function fetchCourseData() {
      if (!selectedCourseId) return;
      try {
        const [formRes, resultsRes] = await Promise.all([
          studentService.getFormForCourse(selectedCourseId).catch(() => ({ data: null })),
          studentService.getResults(selectedCourseId)
        ]);
        setActiveForm(formRes);
        setFeedback(resultsRes);
      } catch (err) {
        console.error(err);
      }
    }
    fetchCourseData();
  }, [selectedCourseId]);

  const selectedCourse = courses.find(c => String(c.id) === String(selectedCourseId));
  const questions = activeForm?.questions || [];

  const metrics = useMemo(() => {
    if (!selectedCourseId || feedback.length === 0 || questions.length === 0) return null;

    const ratingTotals = {};
    const ratingCounts = {};

    feedback.forEach(fb => {
      fb.answers.forEach(answer => {
        const q = questions.find(q => String(q.id) === String(answer.questionId));
        if (!q || q.questionType !== 'RATING') return;
        ratingTotals[q.id] = (ratingTotals[q.id] || 0) + Number(answer.textAnswer || 0);
        ratingCounts[q.id] = (ratingCounts[q.id] || 0) + 1;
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
      totalResponses: feedback.length,
      ratingSummaries
    };
  }, [feedback, questions, selectedCourseId]);

  if (loading) return <div className="page"><p>Loading results...</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Aggregated results</h1>
        <p className="muted">
          View overall ratings for each course securely retrieved from the database.
        </p>
      </div>
      {courses.length === 0 ? (
        <div className="card">
          <p className="muted">
            No courses configured yet. Results will appear here once admins and students start using
            the system.
          </p>
        </div>
      ) : (
        <div className="card">
          <label className="field">
            <span>Select course</span>
            <select
              value={selectedCourseId}
              onChange={e => setSelectedCourseId(e.target.value)}
              required
            >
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

          {!selectedCourseId || !metrics ? (
            <p className="muted">No feedback submitted yet for the selected course, or questions unavailable.</p>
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
            </>
          )}
        </div>
      )}
    </div>
  );
}
