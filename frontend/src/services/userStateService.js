import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const extractErrorMessage = (error) => {
  return error?.response?.data?.message || 'Unable to sync user state.';
};

export const userStateService = {
  getUserState: async (userId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/user-state/${userId}`);
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error));
    }
  },

  updateUserState: async (userId, state) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/user-state/${userId}`, { state });
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error));
    }
  }
};
