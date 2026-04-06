/**
 * Timer Service
 * API calls for timer operations
 */
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const timerService = {
  /**
   * Get timer status
   */
  getStatus: async (userId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/timer/${userId}/status`);
      return response.data;
    } catch (error) {
      console.error('Error getting timer status:', error);
      throw error;
    }
  },

  /**
   * Start timer
   */
  startTimer: async (userId) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/timer/${userId}/start`);
      return response.data;
    } catch (error) {
      console.error('Error starting timer:', error);
      throw error;
    }
  },

  /**
   * Pause timer
   */
  pauseTimer: async (userId) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/timer/${userId}/pause`);
      return response.data;
    } catch (error) {
      console.error('Error pausing timer:', error);
      throw error;
    }
  },

  /**
   * Resume timer
   */
  resumeTimer: async (userId) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/timer/${userId}/resume`);
      return response.data;
    } catch (error) {
      console.error('Error resuming timer:', error);
      throw error;
    }
  },

  /**
   * Reset timer
   */
  resetTimer: async (userId) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/timer/${userId}/reset`);
      return response.data;
    } catch (error) {
      console.error('Error resetting timer:', error);
      throw error;
    }
  },

  /**
   * Get timer statistics
   */
  getStats: async (userId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/timer/${userId}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error getting timer stats:', error);
      throw error;
    }
  }
};
