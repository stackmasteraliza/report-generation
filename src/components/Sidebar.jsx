import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import "@fortawesome/fontawesome-free/css/all.min.css";

const Sidebar = ({ sidebarOpen, onClose }) => {
  const location = useLocation();
  const { role } = useSelector((state) => state.auth);

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <aside
        className={`
        fixed inset-y-0 left-0 z-40 
        w-64 3xl:w-72 4xl:w-80 
        bg-white border-r border-slate-200 
        flex flex-col 
        py-4 3xl:py-5 4xl:py-6 
        overflow-y-auto overflow-x-hidden 
        transform transition-transform duration-300 ease-in-out 
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0"}
        sm:static sm:z-auto sm:transform-none 
        sm:w-16 3xl:w-20 4xl:w-24 
        sm:hover:w-64 3xl:hover:w-72 4xl:hover:w-80 
        sm:transition-all group
      `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-10 3xl:h-12 4xl:h-14 px-4 3xl:px-5 4xl:px-6 flex-shrink-0 mb-6">
          <div className="flex items-center space-x-3 3xl:space-x-4 4xl:space-x-5">
            <div className="w-8 h-8 3xl:w-10 3xl:h-10 4xl:w-12 4xl:h-12 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <i className="fa-solid fa-house-chimney text-white text-base 3xl:text-lg 4xl:text-xl"></i>
            </div>
            <span className="text-base 3xl:text-lg 4xl:text-xl font-semibold opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap text-slate-900">
              Winners Report
            </span>
          </div>

          {/* Close button - mobile only */}
          <button
            onClick={onClose}
            className="sm:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
          >
            <i className="fa-solid fa-xmark w-5 h-5"></i>
          </button>
        </div>

        <nav className="flex flex-col px-2 space-y-1 flex-grow">
          {/* Dashboard */}
          <a
            href="/dashboard"
            className={`flex items-center py-2.5 3xl:py-3 4xl:py-3.5 px-3 3xl:px-4 4xl:px-5 rounded-md font-medium transition-colors ${
              isActive("/dashboard")
                ? "bg-primary-50/50 text-primary-600 border-l-2 border-primary-600"
                : "text-slate-500 hover:bg-primary-50 hover:text-primary-700"
            }`}
            title="Dashboard"
          >
            <i
              className={`fa-solid fa-chart-pie w-6 h-6 3xl:w-7 3xl:h-7 4xl:w-8 4xl:h-8 flex items-center justify-center flex-shrink-0 text-center ${
                isActive("/dashboard") ? "" : "text-slate-400"
              }`}
            ></i>
            <span className="ml-3 3xl:ml-4 4xl:ml-5 text-sm 3xl:text-base 4xl:text-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
              Dashboard
            </span>
          </a>

          {/* Winners */}
          <a
            href="/winners"
            className={`flex items-center py-2.5 3xl:py-3 4xl:py-3.5 px-3 3xl:px-4 4xl:px-5 rounded-md font-medium transition-colors ${
              isActive("/winners")
                ? "bg-primary-50/50 text-primary-600 border-l-2 border-primary-600"
                : "text-slate-500 hover:bg-primary-50 hover:text-primary-700"
            }`}
            title="Reports"
          >
            <i
              className={`fa-solid fa-trophy w-6 h-6 3xl:w-7 3xl:h-7 4xl:w-8 4xl:h-8 flex items-center justify-center flex-shrink-0 text-center ${
                isActive("/winners") ? "" : "text-slate-400"
              }`}
            ></i>
            <span className="ml-3 3xl:ml-4 4xl:ml-5 text-sm 3xl:text-base 4xl:text-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
              Reports
            </span>
          </a>

          {/* Reports */}
          {/* <a
          href="#"
          className="flex items-center py-2.5 px-3 rounded-md text-slate-500 hover:bg-primary-50 hover:text-primary-700 font-medium transition-colors"
          title="Reports"
        >
          <i className="fa-solid fa-file-lines w-6 h-6 flex items-center justify-center flex-shrink-0 text-center text-slate-400"></i>
          <span className="ml-3 text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">Reports</span>
        </a> */}

          {/* Templates */}
          {/* <a
          href="#"
          className="flex items-center py-2.5 px-3 rounded-md text-slate-500 hover:bg-primary-50 hover:text-primary-700 font-medium transition-colors"
          title="Templates"
        >
          <i className="fa-solid fa-layer-group w-6 h-6 flex items-center justify-center flex-shrink-0 text-center text-slate-400"></i>
          <span className="ml-3 text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">Templates</span>
        </a> */}

          {/* Divider */}
          {/* <div className="border-t border-slate-100 my-2"></div> */}

          {/* PDF Test (Development) */}
          {/* <a
          href="/pdf-test"
          className={`flex items-center py-2.5 px-3 rounded-md font-medium transition-colors ${isActive('/pdf-test')
              ? 'bg-primary-50/50 text-primary-600 border-l-2 border-primary-600'
              : 'text-slate-500 hover:bg-primary-50 hover:text-primary-700'
            }`}
          title="PDF Test"
        >
          <i className={`fa-solid fa-file-pdf w-6 h-6 flex items-center justify-center flex-shrink-0 text-center ${isActive('/pdf-test') ? '' : 'text-slate-400'
            }`}></i>
          <span className="ml-3 text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">PDF Test</span>
        </a> */}

          {/* Create PDF */}
          <a
            href="/create-pdf"
            className={`flex items-center py-2.5 3xl:py-3 4xl:py-3.5 px-3 3xl:px-4 4xl:px-5 rounded-md font-medium transition-colors ${
              isActive("/create-pdf")
                ? "bg-primary-50/50 text-primary-600 border-l-2 border-primary-600"
                : "text-slate-500 hover:bg-primary-50 hover:text-primary-700"
            }`}
            title="Templates"
          >
            <i
              className={`fa-solid fa-file-circle-plus w-6 h-6 3xl:w-7 3xl:h-7 4xl:w-8 4xl:h-8 flex items-center justify-center flex-shrink-0 text-center ${
                isActive("/create-pdf") ? "" : "text-slate-400"
              }`}
            ></i>
            <span className="ml-3 3xl:ml-4 4xl:ml-5 text-sm 3xl:text-base 4xl:text-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
              Templates
            </span>
          </a>

          {/* User Management - SUPERADMIN only */}
          {role === "SUPERADMIN" && (
            <a
              href="/admin/users"
              className={`flex items-center py-2.5 3xl:py-3 4xl:py-3.5 px-3 3xl:px-4 4xl:px-5 rounded-md font-medium transition-colors ${
                isActive("/admin/users")
                  ? "bg-primary-50/50 text-primary-600 border-l-2 border-primary-600"
                  : "text-slate-500 hover:bg-primary-50 hover:text-primary-700"
              }`}
              title="User Management"
            >
              <i
                className={`fa-solid fa-users-gear w-6 h-6 3xl:w-7 3xl:h-7 4xl:w-8 4xl:h-8 flex items-center justify-center flex-shrink-0 text-center ${
                  isActive("/admin/users") ? "" : "text-slate-400"
                }`}
              ></i>
              <span className="ml-3 3xl:ml-4 4xl:ml-5 text-sm 3xl:text-base 4xl:text-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                User Management
              </span>
            </a>
          )}

          {/* Divider */}
          <div className="border-t border-slate-100 my-2"></div>

          {/* Users */}
          <a
            href="/past-recipients"
            className={`flex items-center py-2.5 3xl:py-3 4xl:py-3.5 px-3 3xl:px-4 4xl:px-5 rounded-md font-medium transition-colors ${
              isActive("/past-recipients")
                ? "bg-primary-50/50 text-primary-600 border-l-2 border-primary-600"
                : "text-slate-500 hover:bg-primary-50 hover:text-primary-700"
            }`}
            title="Past Recipients"
          >
            <i
              className={`fa-solid fa-users w-6 h-6 3xl:w-7 3xl:h-7 4xl:w-8 4xl:h-8 flex items-center justify-center flex-shrink-0 text-center ${
                isActive("/past-recipients") ? "" : "text-slate-400"
              }`}
            ></i>
            <span className="ml-3 3xl:ml-4 4xl:ml-5 text-sm 3xl:text-base 4xl:text-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
              Past Recipients
            </span>
          </a>

          {/* Settings */}
          <a
            href="/profile"
            className="flex items-center py-2.5 3xl:py-3 4xl:py-3.5 px-3 3xl:px-4 4xl:px-5 rounded-md text-slate-500 hover:bg-primary-50 hover:text-primary-700 font-medium transition-colors"
            title="Settings"
          >
            <i className="fa-solid fa-gear w-6 h-6 3xl:w-7 3xl:h-7 4xl:w-8 4xl:h-8 flex items-center justify-center flex-shrink-0 text-center text-slate-400"></i>
            <span className="ml-3 3xl:ml-4 4xl:ml-5 text-sm 3xl:text-base 4xl:text-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
              Settings
            </span>
          </a>
        </nav>

        {/* Bottom Section */}
        <div className="mt-auto pt-4 border-t border-slate-100 px-2">
          <a
            href="/profile"
            className={`flex items-center py-2.5 3xl:py-3 4xl:py-3.5 px-3 3xl:px-4 4xl:px-5 rounded-md font-medium transition-colors ${
              isActive("/profile")
                ? "bg-primary-50/50 text-primary-600 border-l-2 border-primary-600"
                : "text-slate-500 hover:bg-primary-50 hover:text-primary-700"
            }`}
            title="Profile"
          >
            <i
              className={`fa-solid fa-user w-6 h-6 3xl:w-7 3xl:h-7 4xl:w-8 4xl:h-8 flex items-center justify-center flex-shrink-0 text-center ${
                isActive("/profile") ? "" : "text-slate-400"
              }`}
            ></i>
            <span className="ml-3 3xl:ml-4 4xl:ml-5 text-sm 3xl:text-base 4xl:text-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
              Profile
            </span>
          </a>
        </div>
      </aside>

      {/* Mobile overlay - visible only when sidebar is open on mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 z-30 sm:hidden"
          onClick={onClose}
        ></div>
      )}
    </>
  );
};

export default Sidebar;
