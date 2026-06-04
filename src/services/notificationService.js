import api from "./api";

/**
 * Get current user's notifications with pagination
 */
export const getMyNotifications = async (page = 1, limit = 10, isRead) => {
  try {
    const params = { page, limit };
    if (isRead !== undefined) {
      params.isRead = isRead;
    }
    const response = await api.get("/notifications/my", { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Get notification statistics (unread count, etc.)
 */
export const getNotificationStats = async () => {
  try {
    const response = await api.get("/notifications/stats");
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Get single notification by ID
 */
export const getNotificationById = async (id) => {
  try {
    const response = await api.get(`/notifications/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = async (id) => {
  try {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Mark notification as unread
 */
export const markNotificationAsUnread = async (id) => {
  try {
    const response = await api.patch(`/notifications/${id}/unread`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Mark all notifications as read
 */
export const markAllNotificationsAsRead = async () => {
  try {
    const response = await api.patch("/notifications/mark-all-read");
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Delete a notification
 */
export const deleteNotification = async (id) => {
  try {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Delete all notifications for current user
 */
export const deleteAllNotifications = async () => {
  try {
    const response = await api.delete("/notifications/my/all");
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Create a notification (Admin only)
 */
export const createNotification = async (notificationData) => {
  try {
    const response = await api.post("/notifications", notificationData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Update a notification (Admin only)
 */
export const updateNotification = async (id, updateData) => {
  try {
    const response = await api.patch(`/notifications/${id}`, updateData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};
