import { useState, useEffect, useCallback } from "react";
import {
  getMyNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../services/notificationService";
import { formatEnumLabel } from "../utils/textFormat";
import { toast } from "sonner";
import Skeleton from "./skeletons/Skeleton";

const NotificationDropdown = ({ isOpen, onUnreadChange }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isNotificationRead = useCallback((notification) => {
    if (!notification) return true;
    if (typeof notification.isRead === "boolean") return notification.isRead;
    if (typeof notification.is_read === "boolean") return notification.is_read;
    if (typeof notification.read === "boolean") return notification.read;
    return false;
  }, []);

  const updateNotifications = useCallback(
    (nextNotificationsOrUpdater) => {
      setNotifications((prev) => {
        const nextNotifications =
          typeof nextNotificationsOrUpdater === "function"
            ? nextNotificationsOrUpdater(prev)
            : nextNotificationsOrUpdater;

        const hasUnread = Array.isArray(nextNotifications)
          ? nextNotifications.some(
              (notification) => !isNotificationRead(notification),
            )
          : false;

        if (typeof onUnreadChange === "function") {
          onUnreadChange(hasUnread);
        }

        return nextNotifications;
      });
    },
    [onUnreadChange, isNotificationRead],
  );

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMyNotifications(1, 20);
      const notificationsList =
        data?.notifications || data?.data?.notifications || [];
      updateNotifications(notificationsList);
    } catch (err) {
      setError("Failed to load notifications");
      updateNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [updateNotifications]);

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsAsRead();
      updateNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error("Failed to mark all notifications as read");
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      try {
        await markNotificationAsRead(notification.id);
        updateNotifications((prev) =>
          prev.map((n) =>
            n.id === notification.id ? { ...n, isRead: true } : n,
          ),
        );
        toast.success("Notification marked as read");
      } catch (err) {
        toast.error("Failed to mark notification as read");
      }
    }
    // Notification is now read and displayed in the dropdown
    // No navigation occurs - users read notifications here
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "HIGH":
        return "bg-red-500";
      case "MEDIUM":
        return "bg-amber-500";
      case "LOW":
        return "bg-green-500";
      default:
        return "bg-primary-500";
    }
  };

  const simplifyText = (value) => {
    if (typeof value !== "string" || !value.trim()) return value;

    const trimmedValue = value.trim();
    if (/^[A-Z0-9_]+$/.test(trimmedValue)) {
      return formatEnumLabel(trimmedValue);
    }

    return value.replace(/\b[A-Z0-9]+(?:_[A-Z0-9]+)+\b/g, (match) =>
      formatEnumLabel(match),
    );
  };

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const renderNotificationSkeletons = () => (
    <div className="divide-y divide-slate-100">
      {[...Array(5)].map((_, index) => (
        <div key={index} className="px-4 py-3">
          <div className="flex items-start space-x-3">
            <Skeleton variant="circle" className="h-8 w-8 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <Skeleton className="h-4 w-32" />
                <Skeleton variant="circle" className="h-2 w-2 mt-1.5 ml-2" />
              </div>
              <Skeleton className="h-3 w-full mt-2" />
              <div className="flex justify-between items-center mt-2">
                <Skeleton className="h-3 w-14" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  // Fetch notifications when dropdown opens
  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  return (
    <div
      className={`absolute right-0 mt-3 w-80 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden z-20 transition-all duration-300 ease-out ${
        isOpen
          ? "opacity-100 translate-y-0 visible"
          : "opacity-0 -translate-y-4 invisible"
      }`}
    >
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">Notifications</h3>
        <button
          onClick={handleMarkAllRead}
          className="text-xs font-medium text-slate-500 hover:text-slate-700 hover:underline"
        >
          Mark all read
        </button>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {loading ? (
          renderNotificationSkeletons()
        ) : error ? (
          <div className="p-4 text-center text-red-500 text-sm">{error}</div>
        ) : notifications.length === 0 ? (
          <div className="p-4 text-center text-slate-500 text-sm">
            No notifications
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => handleNotificationClick(notification)}
              className={`flex items-start px-4 py-3 hover:bg-slate-50 transition-colors border-b border-slate-50 cursor-pointer ${
                !notification.isRead ? "bg-slate-50/50" : ""
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <p className="text-sm font-medium text-slate-900">
                    {simplifyText(notification.title)}
                  </p>
                  {!notification.isRead && (
                    <span
                      className={`h-2 w-2 rounded-full ml-2 mt-1.5 shrink-0 ${getPriorityColor(notification.priority)}`}
                    ></span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {simplifyText(notification.message)}
                </p>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-xs text-slate-400">
                    {getTimeAgo(notification.createdAt)}
                  </p>
                  {notification.priority && (
                    <p className="text-xs text-slate-400">
                      {simplifyText(notification.priority)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationDropdown;
