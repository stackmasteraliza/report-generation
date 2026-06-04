import { useState, useEffect } from "react";
import {
  getMyNotifications,
  getNotificationStats,
  markNotificationAsRead,
  markNotificationAsUnread,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
} from "../services/notificationService";
import { toast } from "sonner";
import Skeleton from "../components/skeletons/Skeleton";
import "@fortawesome/fontawesome-free/css/all.min.css";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({ total: 0, unreadCount: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // 'all', 'unread', 'read'
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);

  // Fetch notifications
  const fetchNotifications = async (pageNum = 1, filterType = filter) => {
    try {
      setLoading(true);
      const isReadParam =
        filterType === "all" ? undefined : filterType === "read";
      const response = await getMyNotifications(pageNum, 20, isReadParam);

      if (pageNum === 1) {
        setNotifications(response.data || []);
      } else {
        setNotifications((prev) => [...prev, ...(response.data || [])]);
      }

      setHasMore(response.pagination?.hasNextPage || false);
      setPage(pageNum);
    } catch (error) {
      // Error fetching notifications
    } finally {
      setLoading(false);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const statsData = await getNotificationStats();
      setStats(statsData);
    } catch (error) {
      // Error fetching stats
    }
  };

  // Initial load
  useEffect(() => {
    fetchNotifications(1);
    fetchStats();
  }, []);

  // Handle filter change
  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setPage(1);
    setSelectedIds([]);
    fetchNotifications(1, newFilter);
  };

  // Mark as read
  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((notif) =>
          notif.id === id ? { ...notif, isRead: true } : notif,
        ),
      );
      fetchStats();
      toast.success("Notification marked as read");
    } catch (error) {
      toast.error("Failed to mark notification as read");
    }
  };

  // Mark as unread
  const handleMarkAsUnread = async (id) => {
    try {
      await markNotificationAsUnread(id);
      setNotifications((prev) =>
        prev.map((notif) =>
          notif.id === id ? { ...notif, isRead: false } : notif,
        ),
      );
      fetchStats();
    } catch (error) {
      // Error marking as unread
    }
  };

  // Mark all as read
  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead();
      setNotifications((prev) =>
        prev.map((notif) => ({ ...notif, isRead: true })),
      );
      fetchStats();
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error("Failed to mark all notifications as read");
    }
  };

  // Delete notification
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this notification?")) return;

    try {
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((notif) => notif.id !== id));
      fetchStats();
    } catch (error) {
      // Error deleting notification
    }
  };

  // Delete all notifications
  const handleDeleteAll = async () => {
    if (
      !confirm(
        "Are you sure you want to delete all notifications? This action cannot be undone.",
      )
    )
      return;

    try {
      await deleteAllNotifications();
      setNotifications([]);
      fetchStats();
    } catch (error) {
      // Error deleting all notifications
    }
  };

  // Toggle selection
  const toggleSelection = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  // Select all
  const toggleSelectAll = () => {
    if (selectedIds.length === notifications.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(notifications.map((n) => n.id));
    }
  };

  // Bulk actions
  const handleBulkMarkAsRead = async () => {
    try {
      await Promise.all(selectedIds.map((id) => markNotificationAsRead(id)));
      setNotifications((prev) =>
        prev.map((notif) =>
          selectedIds.includes(notif.id) ? { ...notif, isRead: true } : notif,
        ),
      );
      setSelectedIds([]);
      fetchStats();
    } catch (error) {
      // Error in bulk mark as read
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selectedIds.length} notifications?`)) return;

    try {
      await Promise.all(selectedIds.map((id) => deleteNotification(id)));
      setNotifications((prev) =>
        prev.filter((notif) => !selectedIds.includes(notif.id)),
      );
      setSelectedIds([]);
      fetchStats();
    } catch (error) {
      // Error in bulk delete
    }
  };

  // Load more
  const handleLoadMore = () => {
    if (!loading && hasMore) {
      fetchNotifications(page + 1);
    }
  };

  // Format time
  const formatTime = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const seconds = Math.floor(diff / 1000);

    if (seconds < 60) return "Just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;

    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Get icon
  const getIcon = (type) => {
    switch (type) {
      case "SUCCESS":
        return {
          icon: "fa-check-circle",
          color: "text-green-500",
          bg: "bg-green-100",
        };
      case "WARNING":
        return {
          icon: "fa-exclamation-triangle",
          color: "text-yellow-500",
          bg: "bg-yellow-100",
        };
      case "ERROR":
        return {
          icon: "fa-times-circle",
          color: "text-red-500",
          bg: "bg-red-100",
        };
      case "INFO":
      default:
        return {
          icon: "fa-info-circle",
          color: "text-blue-500",
          bg: "bg-blue-100",
        };
    }
  };

  const renderNotificationSkeletons = () => (
    <div className="divide-y divide-gray-100">
      {[...Array(6)].map((_, index) => (
        <div key={index} className="px-6 py-4">
          <div className="flex items-start space-x-4">
            <Skeleton className="mt-1 h-4 w-4" />
            <Skeleton variant="circle" className="w-10 h-10 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-full max-w-lg" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <Skeleton variant="circle" className="h-8 w-8" />
                  <Skeleton variant="circle" className="h-8 w-8" />
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <p className="mt-2 text-sm text-gray-600">
            {stats.total} total notifications, {stats.unreadCount} unread
          </p>
        </div>

        {/* Actions Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Filters */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleFilterChange("all")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === "all"
                    ? "bg-teal-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                All
              </button>
              <button
                onClick={() => handleFilterChange("unread")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === "unread"
                    ? "bg-teal-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Unread ({stats.unreadCount})
              </button>
              <button
                onClick={() => handleFilterChange("read")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === "read"
                    ? "bg-teal-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Read
              </button>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              {selectedIds.length > 0 ? (
                <>
                  <span className="text-sm text-gray-600">
                    {selectedIds.length} selected
                  </span>
                  <button
                    onClick={handleBulkMarkAsRead}
                    className="px-3 py-2 text-sm font-medium text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                  >
                    <i className="fas fa-check mr-2"></i>
                    Mark as read
                  </button>
                  <button
                    onClick={handleBulkDelete}
                    className="px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <i className="fas fa-trash mr-2"></i>
                    Delete
                  </button>
                </>
              ) : (
                <>
                  {stats.unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllAsRead}
                      className="px-3 py-2 text-sm font-medium text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                    >
                      <i className="fas fa-check-double mr-2"></i>
                      Mark all as read
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      onClick={handleDeleteAll}
                      className="px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <i className="fas fa-trash-alt mr-2"></i>
                      Delete all
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {loading && notifications.length === 0 ? (
            renderNotificationSkeletons()
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4">
              <i className="fas fa-bell-slash text-5xl text-gray-300 mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No notifications
              </h3>
              <p className="text-sm text-gray-500">
                {filter === "unread"
                  ? "You have no unread notifications"
                  : "You have no notifications yet"}
              </p>
            </div>
          ) : (
            <>
              {/* Select All */}
              {notifications.length > 0 && (
                <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === notifications.length}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">
                      Select all
                    </span>
                  </label>
                </div>
              )}

              {/* Notifications */}
              {notifications.map((notification) => {
                const iconData = getIcon(notification.type);
                return (
                  <div
                    key={notification.id}
                    className={`px-6 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                      !notification.isRead ? "bg-blue-50" : ""
                    }`}
                  >
                    <div className="flex items-start space-x-4">
                      {/* Checkbox */}
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(notification.id)}
                        onChange={() => toggleSelection(notification.id)}
                        className="mt-1 w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                      />

                      {/* Icon */}
                      <div
                        className={`shrink-0 w-10 h-10 ${iconData.bg} rounded-full flex items-center justify-center`}
                      >
                        <i
                          className={`fas ${iconData.icon} ${iconData.color}`}
                        ></i>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4
                              className={`text-sm ${!notification.isRead ? "font-semibold text-gray-900" : "font-medium text-gray-700"}`}
                            >
                              {notification.title}
                            </h4>
                            {notification.message && (
                              <p className="mt-1 text-sm text-gray-600">
                                {notification.message}
                              </p>
                            )}
                            <p className="mt-2 text-xs text-gray-400">
                              {formatTime(notification.createdAt)}
                            </p>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center space-x-2 ml-4">
                            {!notification.isRead ? (
                              <button
                                onClick={() =>
                                  handleMarkAsRead(notification.id)
                                }
                                className="p-2 text-gray-400 hover:text-teal-600 transition-colors"
                                title="Mark as read"
                              >
                                <i className="fas fa-check"></i>
                              </button>
                            ) : (
                              <button
                                onClick={() =>
                                  handleMarkAsUnread(notification.id)
                                }
                                className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                                title="Mark as unread"
                              >
                                <i className="fas fa-envelope"></i>
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(notification.id)}
                              className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                              title="Delete"
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Load More */}
              {hasMore && (
                <div className="px-6 py-4 text-center bg-gray-50">
                  <button
                    onClick={handleLoadMore}
                    disabled={loading}
                    className="px-6 py-2 text-sm font-medium text-teal-600 hover:text-teal-700 disabled:opacity-50 transition-colors"
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-circle-notch fa-spin mr-2"></i>
                        Loading...
                      </>
                    ) : (
                      "Load more notifications"
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;
