import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../store/slices/authSlice";
import { getMyNotifications } from "../services/notificationService";
import "@fortawesome/fontawesome-free/css/all.min.css";
import NotificationDropdown from "./NotificationDropdown";

const Header = ({ setSidebarOpen, sidebarOpen }) => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationMenuOpen, setNotificationMenuOpen] = useState(false);
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);

  const isNotificationRead = (notification) => {
    if (!notification) return true;
    if (typeof notification.isRead === "boolean") return notification.isRead;
    if (typeof notification.is_read === "boolean") return notification.is_read;
    if (typeof notification.read === "boolean") return notification.read;
    return false;
  };

  const refreshUnreadStatus = async () => {
    try {
      const data = await getMyNotifications(1, 20);
      const list = data?.notifications || data?.data?.notifications || [];
      if (Array.isArray(list)) {
        setHasUnreadNotifications(
          list.some((notification) => !isNotificationRead(notification)),
        );
      } else {
        setHasUnreadNotifications(false);
      }
    } catch {
      setHasUnreadNotifications(false);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuOpen && !event.target.closest(".user-menu-container")) {
        setUserMenuOpen(false);
      }
      if (
        notificationMenuOpen &&
        !event.target.closest(".notification-menu-container")
      ) {
        setNotificationMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [userMenuOpen, notificationMenuOpen]);

  useEffect(() => {
    refreshUnreadStatus();
  }, []);

  useEffect(() => {
    if (notificationMenuOpen) {
      refreshUnreadStatus();
    }
  }, [notificationMenuOpen]);

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
      navigate("/login");
    } catch (error) {
      // Force logout even if API call fails
      localStorage.clear();
      navigate("/login");
    }
  };

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="flex items-center justify-between h-14 sm:h-16 3xl:h-20 4xl:h-24 px-3 sm:px-6 3xl:px-8 4xl:px-10">
        <div className="flex items-center space-x-2 sm:space-x-4">
          {/* Hamburger menu for mobile */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="sm:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <i className="fa-solid fa-bars w-6 h-6"></i>
          </button>
          {/* Responsive title - different text for different screens */}
          <h1 className="hidden sm:block md:hidden text-sm 3xl:text-base 4xl:text-lg font-semibold text-slate-800 truncate">
            Winners Report
          </h1>
          <h1 className="hidden md:block text-xl 3xl:text-2xl 4xl:text-3xl font-bold text-slate-800">
            Winners Report Generation System
          </h1>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-4 3xl:space-x-5 4xl:space-x-6">
          {/* Notification Dropdown */}
          <div className="relative notification-menu-container">
            <button
              onClick={() => setNotificationMenuOpen(!notificationMenuOpen)}
              className={`p-2 rounded-full transition-all duration-200 text-slate-500 relative ${
                notificationMenuOpen ? "bg-slate-100" : "hover:bg-slate-100"
              }`}
            >
              <i className="fa-solid fa-bell w-6 h-6 3xl:w-7 3xl:h-7 4xl:w-8 4xl:h-8"></i>
              {hasUnreadNotifications && (
                <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
              )}
            </button>

            <NotificationDropdown
              isOpen={notificationMenuOpen}
              onUnreadChange={setHasUnreadNotifications}
            />
          </div>

          {/* User Dropdown */}
          <div className="relative user-menu-container">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className={`flex items-center space-x-2 p-1 rounded-lg transition-all duration-200 ${
                userMenuOpen ? "bg-slate-100" : "hover:bg-slate-50"
              }`}
            >
              {user?.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt={user.name}
                  className="w-9 h-9 3xl:w-11 3xl:h-11 4xl:w-12 4xl:h-12 rounded-full object-cover shadow-sm"
                />
              ) : (
                <img
                  src="/default-avatar.jpg"
                  alt={user.name}
                  className="w-9 h-9 3xl:w-11 3xl:h-11 4xl:w-12 4xl:h-12 rounded-full object-cover shadow-sm"
                />
              )}
              <i
                className={`hidden sm:block fa-solid fa-chevron-down text-xs 3xl:text-sm 4xl:text-base text-slate-600 transition-transform duration-200 ${
                  userMenuOpen ? "rotate-180" : ""
                }`}
              ></i>
            </button>

            {/* Backdrop overlay */}
            {userMenuOpen && (
              <div
                className="fixed inset-0 z-10"
                onClick={() => setUserMenuOpen(false)}
              ></div>
            )}

            {/* Dropdown with professional animation */}
            <div
              className={`absolute right-0 mt-3 w-56 bg-white rounded-xl shadow-2xl border border-slate-200/60 overflow-hidden z-20 transition-all duration-300 ease-out ${
                userMenuOpen
                  ? "opacity-100 translate-y-0 visible"
                  : "opacity-0 -translate-y-4 invisible"
              }`}
            >
              {/* User Info Section */}
              <div className="px-4 py-3 bg-gradient-to-br from-slate-50 to-white border-b border-slate-100">
                <div className="flex items-center space-x-3">
                  {user?.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt={user.name}
                      className="w-10 h-10 rounded-full object-cover shadow-sm"
                    />
                  ) : (
                    <img
                      src="/default-avatar.jpg"
                      alt={user.name}
                      className="w-10 h-10 rounded-full object-cover shadow-sm"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {user?.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {user?.email}
                    </p>
                    {user?.role && (
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full ${
                          user.role === "admin"
                            ? "bg-purple-100 text-purple-700"
                            : user.role === "superadmin"
                              ? "bg-red-100 text-red-700"
                              : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Menu Items */}
              <div className="py-2">
                <a
                  href="/profile"
                  className="flex items-center px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors group"
                >
                  <i className="fa-solid fa-user w-5 text-slate-400 group-hover:text-slate-600 transition-colors"></i>
                  <span className="ml-3">My Profile</span>
                </a>
                {/* <a 
                  href="#" 
                  className="flex items-center px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors group"
                >
                  <i className="fa-solid fa-gear w-5 text-slate-400 group-hover:text-slate-600 transition-colors"></i>
                  <span className="ml-3">Settings</span>
                </a> */}
                {/* <a 
                  href="#" 
                  className="flex items-center px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors group"
                >
                  <i className="fa-solid fa-bell w-5 text-slate-400 group-hover:text-slate-600 transition-colors"></i>
                  <span className="ml-3">Notifications</span>
                </a> */}
              </div>

              {/* Logout Section */}
              <div className="border-t border-slate-100 py-2">
                <button
                  onClick={handleLogout}
                  className="flex items-center w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors group"
                >
                  <i className="fa-solid fa-right-from-bracket w-5 text-red-400 group-hover:text-red-600 transition-colors"></i>
                  <span className="ml-3 font-medium">Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
