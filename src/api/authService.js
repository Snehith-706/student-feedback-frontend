import api from './axiosConfig';

export const authService = {
  registerStudent: async (data) => {
    const response = await api.post('/auth/register/student', data);
    return response.data;
  },

  registerAdmin: async (data) => {
    const response = await api.post('/auth/register/admin', data);
    return response.data;
  },

  login: async (data) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  verifyEmail: async (token) => {
    const response = await api.get(`/auth/verify-email?token=${token}`);
    return response.data;
  },

  resendVerification: async (email) => {
    const response = await api.post('/auth/resend-verification', null, { params: { email } });
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', null, { params: { email } });
    return response.data;
  },

  resetPassword: async (token, newPassword) => {
    const response = await api.post('/auth/reset-password', null, {
      params: { token, newPassword }
    });
    return response.data;
  }
};