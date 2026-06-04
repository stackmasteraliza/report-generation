import api, { startTokenRefresh, stopTokenRefresh } from "./api";

export const authService = {
  register: async (userData) => {
    const response = await api.post("/auth/register", userData);
    // Start proactive token refresh after successful registration
    if (response.data.accessToken) {
      startTokenRefresh();
    }
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    // Start proactive token refresh after successful login
    if (response.data.accessToken) {
      startTokenRefresh();
    }
    return response.data;
  },

  logout: async () => {
    // Stop proactive token refresh on logout
    stopTokenRefresh();
    const response = await api.post("/auth/logout");
    return response.data;
  },

  refreshToken: async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    const response = await api.post(
      "/auth/refresh",
      {},
      {
        headers: {
          Authorization: `Bearer ${refreshToken}`,
        },
      },
    );
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.put("/auth/me", profileData);
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  },

  inviteUser: async (userData) => {
    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true, message: "Invitation sent successfully" });
      }, 1500);
    });
  },

  claimAccount: async (token, password) => {
    // Simulate API call
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (token === "invalid") {
          reject({ message: "Invalid or expired token" });
        } else {
          resolve({ success: true, message: "Password set successfully" });
        }
      }, 1500);
    });
  },

  resetPassword: async (token, password) => {
    const response = await api.post("/auth/reset-password", {
      token,
      password,
    });
    return response.data;
  },
};
