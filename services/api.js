import axios from 'axios';

// Base URL for the API - adjust for your environment
const API_BASE_URL = __DEV__
  ? 'http://192.168.1.10:3001/api'  // Replace with your computer's IP for Android emulator
  : 'https://your-production-api.com/api'; // Production URL

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth tokens if needed
api.interceptors.request.use(
  (config) => {
    // Add auth token here if you implement authentication
    // const token = await AsyncStorage.getItem('authToken');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common errors
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;

      switch (status) {
        case 400:
          console.error('Bad Request:', data.message);
          break;
        case 401:
          console.error('Unauthorized:', data.message);
          // Handle token expiration here
          break;
        case 403:
          console.error('Forbidden:', data.message);
          break;
        case 404:
          console.error('Not Found:', data.message);
          break;
        case 500:
          console.error('Internal Server Error:', data.message);
          break;
        default:
          console.error('API Error:', data.message);
      }
    } else if (error.request) {
      // Network error
      console.error('Network Error: Please check your internet connection');
    } else {
      // Other error
      console.error('Request Error:', error.message);
    }

    return Promise.reject(error);
  }
);

// ==================== GYM API METHODS ====================

/**
 * Get all gyms
 * @returns {Promise} Response with gyms array
 */
export const getAllGyms = async () => {
  try {
    const response = await api.get('/gyms');
    return response.data;
  } catch (error) {
    throw error;
  }
};

// ==================== BRANCH API METHODS ====================

/**
 * Get branches for a specific gym
 * @param {number} gymId - The gym ID
 * @returns {Promise} Response with branches array
 */
export const getBranchesByGym = async (gymId) => {
  try {
    const response = await api.get(`/branches/${gymId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// ==================== GRADING API METHODS ====================

/**
 * Get grading scales for a specific gym
 * @param {number} gymId - The gym ID
 * @returns {Promise} Response with grading scales array
 */
export const getGradingScalesByGym = async (gymId) => {
  try {
    const response = await api.get(`/grading/${gymId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// ==================== CLIMB SESSION API METHODS ====================

/**
 * Create a new climb session
 * @param {Object} sessionData - Session data
 * @param {number} sessionData.user_id - User ID
 * @param {number} sessionData.branch_id - Branch ID
 * @param {string} sessionData.date_time - ISO date string (optional)
 * @returns {Promise} Response with created session data
 */
export const createClimbSession = async (sessionData) => {
  try {
    const response = await api.post('/sessions', sessionData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get all climbs for a user
 * @param {number} userId - The user ID
 * @returns {Promise} Response with user's climbs array
 */
export const getClimbsByUser = async (userId) => {
  try {
    const response = await api.get(`/climbs/${userId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get user sessions with nested logs
 * @param {number} userId - The user ID
 * @returns {Promise} Response with sessions array
 */
export const getUserSessions = async (userId) => {
  try {
    const response = await api.get(`/user-sessions/${userId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// ==================== CLIMB LOG API METHODS ====================

/**
 * Create a new climb log entry
 * @param {Object} logData - Log data
 * @param {number} logData.climb_id - Climb session ID
 * @param {string} logData.grade_value - Grade value (e.g., "5")
 * @param {string} logData.status - Status ("Send", "Flash", "Projecting")
 * @param {number} logData.attempt - Number of attempts (optional, defaults to 1)
 * @param {string} logData.image - Image URI (optional)
 * @param {string} logData.note - Notes (optional)
 * @returns {Promise} Response with created log data
 */
export const createClimbLog = async (logData) => {
  try {
    const response = await api.post('/logs', logData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// ==================== UTILITY METHODS ====================

/**
 * Test API connection
 * @returns {Promise} Response from health check
 */
export const testConnection = async () => {
  try {
    // Try to hit the root endpoint (assuming it exists)
    const response = await axios.get(API_BASE_URL.replace('/api', '/'));
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update API base URL (useful for switching between dev/prod)
 * @param {string} newBaseUrl - New base URL
 */
export const updateApiBaseUrl = (newBaseUrl) => {
  api.defaults.baseURL = newBaseUrl;
};

/**
 * Get current API base URL
 * @returns {string} Current base URL
 */
export const getApiBaseUrl = () => {
  return api.defaults.baseURL;
};

// ==================== ERROR HANDLING HELPERS ====================

/**
 * Check if error is a network error
 * @param {Error} error - Error object
 * @returns {boolean} True if network error
 */
export const isNetworkError = (error) => {
  return !error.response && error.request;
};

/**
 * Check if error is an API error (4xx/5xx)
 * @param {Error} error - Error object
 * @returns {boolean} True if API error
 */
export const isApiError = (error) => {
  return !!error.response;
};

/**
 * Get error message from API error
 * @param {Error} error - Error object
 * @returns {string} Error message
 */
export const getErrorMessage = (error) => {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }
  return error.message || 'An unknown error occurred';
};

// Export the axios instance for advanced usage
export { api };
export default api;
