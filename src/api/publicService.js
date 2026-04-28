import api from './axiosConfig';

export const publicService = {
  getCourses: async () => {
    const response = await api.get('/public/courses');
    return response.data;
  },

  getFormForCourse: async (courseId) => {
    const response = await api.get(`/public/forms/${courseId}`);
    return response.data;
  },

  getCourseResults: async (courseId) => {
    const response = await api.get(`/public/courses/${courseId}/results`);
    return response.data;
  }
};