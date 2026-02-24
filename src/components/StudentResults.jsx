import React, { useMemo, useState } from 'react';
import { loadData } from '../storage.js';

export function StudentResults() {
  const [data] = useState(() => loadData());
  const [selectedCourseId, setSelectedCourseId] = useState(data.courses[0]?.id || '');

  const selectedCourse = data.courses.find(c => c.id === selectedCourseId);
  const questions = selectedCourse ? data.questionsByCourse[selectedCourse.id] || [] : [];
  const feedback = (data.feedback || []).filter(f => f.courseId === selectedCourseId);

  const metrics = useMemo(() => {
    if (!selectedCourseId || feedback.length === 0) return null;

    const ratingTotals = {};
    const ratingCounts = {};

    feedback.forEach(fb => {
      fb.answers.forEach(answer => {
        const q = questions.find(q => q.id === answer.questionId);
        if (!q || q.type !== 'rating') return;
        ratingTotals[q.id] = (ratingTotals[q.id] || 0) + Number(answer.value || 0);
        ratingCounts[q.id] = (ratingCounts[q.id] || 0) + 1;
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
      totalResponses: feedback.length,
      ratingSummaries
    };
  }, [feedback, questions, selectedCourseId]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Aggregated results</h1>
        <p className="muted">
          View overall ratings for each course based on feedback stored in this browser.
        </p>
      </div>
      {data.courses.length === 0 ? (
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
              {data.courses.map(course => (
                <option key={course.id} value={course.id}>
                  {course.name}
                  {course.code ? ` (${course.code})` : ''}
                </option>
              ))}
            </select>
          </label>

          {!selectedCourseId || !metrics ? (
            <p className="muted">No feedback submitted yet for the selected course.</p>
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
