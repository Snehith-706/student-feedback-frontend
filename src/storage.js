const STORAGE_KEY = 'sfes_data_v1';

function seedUsers() {
  return [
    {
      id: 'admin-1',
      role: 'admin',
      identifier: 'admin@college.edu',
      password: 'admin123',
      name: 'Admin'
    },
    {
      id: 'student-1',
      role: 'student',
      identifier: '21CS001',
      password: 'student123',
      name: 'Student'
    }
  ];
}

function getInitialData() {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return {
      courses: [],
      questionsByCourse: {},
      feedback: [],
      users: seedUsers()
    };
  }

  try {
    const parsed = JSON.parse(raw);
    const users = Array.isArray(parsed.users) && parsed.users.length ? parsed.users : seedUsers();
    const feedback = Array.isArray(parsed.feedback) ? parsed.feedback : [];

    return {
      courses: parsed.courses || [],
      questionsByCourse: parsed.questionsByCourse || {},
      feedback: feedback.map(entry => ({
        ...entry,
        studentId: entry.studentId || null
      })),
      users
    };
  } catch {
    return {
      courses: [],
      questionsByCourse: {},
      feedback: [],
      users: seedUsers()
    };
  }
}

export function loadData() {
  return getInitialData();
}

export function saveData(data) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      courses: data.courses,
      questionsByCourse: data.questionsByCourse,
      feedback: data.feedback,
      users: data.users
    })
  );
}

export function createEmptyQuestionSet(courseId) {
  return [
    {
      id: `${courseId}-q1`,
      text: 'Overall, how would you rate this course?',
      type: 'rating'
    },
    {
      id: `${courseId}-q2`,
      text: 'How clear were the instructor\'s explanations?',
      type: 'rating'
    },
    {
      id: `${courseId}-q3`,
      text: 'What could be improved in this course?',
      type: 'text'
    }
  ];
}

export function getUserById(data, userId) {
  return (data.users || []).find(u => u.id === userId) || null;
}

export function findUserByIdentifier(data, role, identifier) {
  return (data.users || []).find(
    u => u.role === role && String(u.identifier).toLowerCase() === String(identifier).toLowerCase()
  );
}
