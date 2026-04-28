import api from './axiosConfig';

export const studentService = {
  getDashboard: async () => {
    const response = await api.get('/student/dashboard');
    return response.data;
  },

  getCourses: async () => {
    const response = await api.get('/student/courses');
    return response.data;
  },

  getFormForCourse: async (courseId) => {
    const response = await api.get(`/student/forms/${courseId}`);
    return response.data;
  },

  submitFeedback: async (data) => {
    const response = await api.post('/student/feedback/submit', data);
    return response;
  },

  getResults: async (courseId) => {
    const response = await api.get(`/student/results/${courseId}`);
    return response.data;
  },

  getSubmissions: async () => {
    const response = await api.get('/student/submissions');
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/student/profile');
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await api.put('/student/profile', data);
    return response;
  },

  changePassword: async (data) => {
    const response = await api.put('/student/change-password', data);
    return response;
  }
};