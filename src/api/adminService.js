import api from './axiosConfig';

export const adminService = {
  getDashboard: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  // Courses
  getCourses: async () => {
    const response = await api.get('/admin/courses');
    return response.data;
  },

  createCourse: async (data) => {
    const response = await api.post('/admin/courses', data);
    return response.data;
  },

  updateCourse: async (id, data) => {
    const response = await api.put(`/admin/courses/${id}`, data);
    return response.data;
  },

  deleteCourse: async (id) => {
    const response = await api.delete(`/admin/courses/${id}`);
    return response;
  },

  // Forms
  getForms: async () => {
    const response = await api.get('/admin/forms');
    return response.data;
  },

  createForm: async (data) => {
    const response = await api.post('/admin/forms', data);
    return response.data;
  },

  updateForm: async (id, data) => {
    const response = await api.put(`/admin/forms/${id}`, data);
    return response.data;
  },

  deleteForm: async (id) => {
    const response = await api.delete(`/admin/forms/${id}`);
    return response;
  },

  addQuestion: async (formId, data) => {
    const response = await api.post(`/admin/forms/${formId}/questions`, data);
    return response.data;
  },

  // Responses
  getResponses: async () => {
    const response = await api.get('/admin/responses');
    return response.data;
  },

  getSubmissionDetails: async (submissionId) => {
    const response = await api.get(`/admin/responses/${submissionId}`);
    return response.data;
  },

  // Analytics
  getAnalytics: async () => {
    const response = await api.get('/admin/analytics');
    return response.data;
  },

  // Students
  getStudents: async () => {
    const response = await api.get('/admin/students');
    return response.data;
  },

  // Users
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },

  deleteUser: async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response;
  }
};