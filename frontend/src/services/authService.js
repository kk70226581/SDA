/**
 * Authentication Service
 * API calls for login and registration
 */
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const extractErrorMessage = (error) => {
  return error?.response?.data?.message || 'Something went wrong. Please try again.';
};

export const authService = {
  register: async (payload) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/register`, payload);
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error));
    }
  },

  login: async (payload) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, payload);
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error));
    }
  },

  updateSettings: async (userId, settings) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/auth/settings/${userId}`, { settings });
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error));
    }
  },

  getProfile: async (userId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/auth/profile/${userId}`);
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error));
    }
  }
};
