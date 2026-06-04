import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const API_URL = import.meta.env.VITE_API_URL || 'https://winner-trophy-backend.vercel.app';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Proactive token refresh - refresh token every 12 minutes (before 15min expiry)
let refreshInterval = null;
let isRefreshing = false;
let refreshPromise = null;

const startTokenRefresh = () => {
  // Clear any existing interval
  if (refreshInterval) {
    clearInterval(refreshInterval);
  }

  // Refresh token every 12 minutes (720000ms) - safer buffer before 15min expiry
  refreshInterval = setInterval(async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    const accessToken = localStorage.getItem('accessToken');

    // Only refresh if we have both tokens and not already refreshing
    if (refreshToken && accessToken && !isRefreshing) {
      try {
        isRefreshing = true;
        console.log('Proactive token refresh started');
        
        // Use axios directly to avoid interceptor interference
        const response = await axios.post(
          `${API_URL}/auth/refresh`,
          {},
          {
            headers: {
              Authorization: `Bearer ${refreshToken}`,
            },
            timeout: 15000, // Increased timeout to 15 seconds
          }
        );

        const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data;
        localStorage.setItem('accessToken', newAccessToken);
        localStorage.setItem('refreshToken', newRefreshToken);
        console.log('Proactive token refresh successful');
      } catch (error) {
        console.error('Proactive token refresh failed:', error);
        
        // Only logout if refresh token is definitively invalid (401/403)
        // Only redirect to login if it's definitely an auth error, not a network error
        if (error.response?.status === 401 || error.response?.status === 403) {
          console.log('Refresh token invalid during proactive refresh, logging out');
          console.log('Error details:', error.response?.data);
          stopTokenRefresh();
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
        } else {
          console.log('Network error during proactive refresh, will retry later');
          console.log('Error details:', error.message);
        }
      } finally {
        isRefreshing = false;
      }
    }
  }, 12 * 60 * 1000); // 12 minutes
};

const stopTokenRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval);
    refreshInterval = null;
  }
};

// Helper to check if tokens are still valid
const isTokenValid = (token) => {
  try {
    if (!token) return false;
    const decoded = jwtDecode(token);
    const currentTime = Date.now() / 1000;
    // Check if token expires in more than 1 minute (buffer for network delays)
    return decoded.exp > (currentTime + 60);
  } catch (error) {
    return false;
  }
};

// Start token refresh when tokens are available and valid
const initializeAuth = () => {
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  
  if (accessToken && refreshToken) {
    // Only start refresh if access token is still valid
    if (isTokenValid(accessToken)) {
      startTokenRefresh();
    } else if (isTokenValid(refreshToken)) {
      // Access token expired but refresh token is valid - try to refresh immediately
      console.log('Access token expired, attempting immediate refresh');
      axios.post(
        `${API_URL}/auth/refresh`,
        {},
        {
          headers: {
            Authorization: `Bearer ${refreshToken}`,
          },
          timeout: 15000, // Increased timeout to 15 seconds
        }
      ).then(response => {
        const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data;
        localStorage.setItem('accessToken', newAccessToken);
        localStorage.setItem('refreshToken', newRefreshToken);
        startTokenRefresh();
        console.log('Immediate token refresh successful');
      }).catch(error => {
        console.error('Immediate token refresh failed:', error);
        // Only clear tokens if it's definitely an auth error
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
        }
      });
    } else {
      // Both tokens are expired
      console.log('Both tokens expired, clearing storage');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  }
};

// Initialize authentication on module load
initializeAuth();

// Refresh tokens when user comes back to the tab (if they've been away for a while)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');
    
    if (accessToken && refreshToken) {
      // Check if access token will expire soon (within 5 minutes)
      try {
        const decoded = jwtDecode(accessToken);
        const currentTime = Date.now() / 1000;
        const timeUntilExpiry = decoded.exp - currentTime;
        
        // If token expires in less than 5 minutes, refresh it proactively
        if (timeUntilExpiry < 300 && timeUntilExpiry > 0) {
          console.log('Access token expires soon, refreshing proactively');
          axios.post(
            `${API_URL}/auth/refresh`,
            {},
            {
              headers: {
                Authorization: `Bearer ${refreshToken}`,
              },
              timeout: 15000, // Increased timeout to 15 seconds
            }
          ).then(response => {
            const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data;
            localStorage.setItem('accessToken', newAccessToken);
            localStorage.setItem('refreshToken', newRefreshToken);
            console.log('Proactive token refresh on visibility change successful');
          }).catch(error => {
            console.error('Proactive token refresh on visibility change failed:', error);
          });
        }
      } catch (error) {
        console.error('Error checking token expiry on visibility change:', error);
      }
    }
  }
});

// Export functions for use in login/logout
export { startTokenRefresh, stopTokenRefresh };

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Don't intercept login/register endpoints - let them handle their own errors
    if (originalRequest.url?.includes('/auth/login') || 
        originalRequest.url?.includes('/auth/register') ||
        originalRequest.url?.includes('/auth/refresh')) {
      return Promise.reject(error);
    }

    // Check if error is 401 and we haven't already tried to refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // If already refreshing, wait for it to complete
      if (refreshPromise) {
        try {
          await refreshPromise;
          // Update the failed request with new access token
          const newToken = localStorage.getItem('accessToken');
          if (newToken) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
          }
        } catch (refreshError) {
          // Refresh failed, redirect to login
          return Promise.reject(refreshError);
        }
      }

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        
        // If no refresh token, redirect to login
        if (!refreshToken) {
          console.log('No refresh token available, redirecting to login');
          stopTokenRefresh();
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
          return Promise.reject(error);
        }
        
        // Create refresh promise to prevent multiple simultaneous refresh attempts
        refreshPromise = axios.post(
          `${API_URL}/auth/refresh`,
          {},
          {
            headers: {
              Authorization: `Bearer ${refreshToken}`,
            },
            timeout: 15000, // Increased timeout to 15 seconds
          }
        );

        const response = await refreshPromise;
        const { accessToken, refreshToken: newRefreshToken } = response.data;
        
        // Save new tokens
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRefreshToken);

        // Clear refresh promise
        refreshPromise = null;

        // Update the failed request with new access token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        
        console.log('Token refreshed successfully, retrying original request');
        
        // Retry the original request
        return api(originalRequest);
      } catch (refreshError) {
        // Clear refresh promise
        refreshPromise = null;
        
        console.error('Token refresh failed:', refreshError);
        
        // Only redirect to login if it's definitely an auth error, not a network error
        if (refreshError.response?.status === 401 || refreshError.response?.status === 403) {
          console.log('Refresh token invalid during API interceptor, redirecting to login');
          console.log('Error details:', refreshError.response?.data);
          stopTokenRefresh();
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
        } else {
          console.log('Network error during token refresh, not redirecting to login');
          console.log('Error details:', refreshError.message);
        }
        
        return Promise.reject(refreshError);
      }
    }

    // For non-401 errors or if retry already attempted, just reject
    return Promise.reject(error);
  }
);

export default api;
