/**
 * Session Service
 * API calls for session history
 */
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const extractErrorMessage = (error) => {
  return error?.response?.data?.message || 'Unable to save session.';
};

export const sessionService = {
  createSession: async (payload) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/sessions`, payload);
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error));
    }
  },

  getUserSessions: async (userId, params = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/sessions/${userId}`, { params });
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error));
    }
  }
};
