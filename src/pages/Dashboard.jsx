import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setCredentials } from "../store/slices/authSlice";
import { authService } from "../services/authService";
import { dashboardService } from "../services/dashboardService";
import { formatEnumLabel } from "../utils/textFormat";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import DashboardSkeletonLoader from "../components/skeletons/DashboardSkeletonLoader";
import TemplateSelectionModal from "../components/TemplateSelectionModal";
import "@fortawesome/fontawesome-free/css/all.min.css";

const Dashboard = () => {
  const { user, accessToken, role } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  useEffect(() => {
    const date = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    setCurrentDate(date);
  }, []);

  // Fetch latest user profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profile = await authService.getProfile();
        dispatch(setCredentials({ user: profile, accessToken }));
      } catch (error) {
        // Failed to fetch profile
      }
    };

    if (accessToken) {
      fetchProfile();
    }
  }, [dispatch, accessToken]);

  useEffect(() => {
    const loadDashboardData = async () => {
      setIsLoading(true);
      try {
        const [statsData, activityData] = await Promise.all([
          dashboardService.getDashboardStats(),
          dashboardService.getRecentActivity(20), // Fetch more to filter
        ]);
        setStats(statsData);
        // Filter to only show winners, not notifications
        const winnersOnly = activityData.filter(
          (item) => item.type === "winner",
        );
        setRecentActivity(winnersOnly.slice(0, 10)); // Take first 10 winners
      } catch (error) {
        // Failed to load dashboard data
      } finally {
        setIsLoading(false);
      }
    };

    if (accessToken) {
      loadDashboardData();
    }
  }, [accessToken]);

  const getStatusColor = (status) => {
    switch (status) {
      case "APPROVED":
        return "bg-green-500";
      case "PENDING":
        return "bg-yellow-500";
      case "DRAFT":
        return "bg-slate-400";
      case "CONTENT_GENERATED":
        return "bg-blue-500";
      case "IN_REVIEW":
        return "bg-amber-500";
      default:
        return "bg-slate-400";
    }
  };

  const getStatusLabel = (status) => {
    if (!status) return "Draft"; // Default to Draft instead of Unknown
    return status
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const handleTemplateSelect = (templateType) => {
    setShowTemplateModal(false);
    navigate(`/winners/new?template=${templateType}`);
  };

  return (
    <div className="flex min-h-screen text-slate-700 bg-slate-50 overflow-x-hidden max-w-full">
      <Sidebar
        sidebarOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8 2xl:p-10 3xl:p-12 4xl:p-16 bg-slate-50">
          <div className="w-full max-w-7xl 2xl:max-w-[1600px] 3xl:max-w-[1800px] 4xl:max-w-[2200px] mx-auto">
            {/* Welcome Header */}
            <div className="mb-5 sm:mb-6 3xl:mb-8 4xl:mb-10">
              <p className="text-sm 3xl:text-base 4xl:text-lg text-slate-500">
                {currentDate}
              </p>
              <h2 className="text-xl sm:text-2xl 3xl:text-3xl 4xl:text-4xl font-bold text-slate-800 break-words">
                Welcome back, {user?.name}!{" "}
              </h2>
            </div>

            {/* Stats Section - Enterprise Data Ribbon */}
            {isLoading ? (
              <DashboardSkeletonLoader />
            ) : (
              <>
                <div className="bg-white border border-slate-200 rounded-lg mb-8 3xl:mb-10 4xl:mb-12 overflow-hidden">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                    {/* Total Reports */}
                    <div className="relative p-4 sm:p-6 3xl:p-8 4xl:p-10">
                      <div className="absolute top-4 right-4 3xl:top-6 3xl:right-6 4xl:top-8 4xl:right-8">
                        <i className="fa-solid fa-file-lines text-sm 3xl:text-base 4xl:text-lg text-slate-400"></i>
                      </div>
                      <p className="text-[11px] 3xl:text-xs 4xl:text-sm font-bold text-slate-500 uppercase tracking-widest mb-2 3xl:mb-3 4xl:mb-4">
                        {role === "SUPERADMIN"
                          ? "Total Reports (All)"
                          : "My Reports"}
                      </p>
                      <p className="text-2xl 3xl:text-3xl 4xl:text-4xl font-bold text-slate-900 mb-1 3xl:mb-2">
                        {stats?.totalReports?.count || 0}
                      </p>
                      <p className="text-[11px] 3xl:text-xs 4xl:text-sm text-slate-600">
                        <span
                          className={
                            stats?.totalReports?.trend === "up"
                              ? "text-emerald-600"
                              : "text-slate-600"
                          }
                        >
                          {stats?.totalReports?.description || "Loading..."}
                        </span>
                      </p>
                    </div>

                    {/* Pending Approvals */}
                    <div className="relative p-4 sm:p-6 3xl:p-8 4xl:p-10">
                      <div className="absolute top-4 right-4 3xl:top-6 3xl:right-6 4xl:top-8 4xl:right-8">
                        <i className="fa-solid fa-robot text-sm 3xl:text-base 4xl:text-lg text-slate-400"></i>
                      </div>
                      <p className="text-[11px] 3xl:text-xs 4xl:text-sm font-bold text-slate-500 uppercase tracking-widest mb-2 3xl:mb-3 4xl:mb-4">
                        AI-Powered Reports
                      </p>
                      <p className="text-2xl 3xl:text-3xl 4xl:text-4xl font-bold text-slate-900 mb-1 3xl:mb-2">
                        {stats?.aiPoweredReports?.count || 0}
                      </p>
                      <p className="text-[11px] 3xl:text-xs 4xl:text-sm text-slate-600">
                        {stats?.aiPoweredReports?.description || "Loading..."}
                      </p>
                    </div>

                    {/* Recent Activity */}
                    <div className="relative p-4 sm:p-6 3xl:p-8 4xl:p-10">
                      <div className="absolute top-4 right-4 3xl:top-6 3xl:right-6 4xl:top-8 4xl:right-8">
                        <i className="fa-solid fa-chart-line text-sm 3xl:text-base 4xl:text-lg text-slate-400"></i>
                      </div>
                      <p className="text-[11px] 3xl:text-xs 4xl:text-sm font-bold text-slate-500 uppercase tracking-widest mb-2 3xl:mb-3 4xl:mb-4">
                        Recent Activity
                      </p>
                      <p className="text-2xl 3xl:text-3xl 4xl:text-4xl font-bold text-slate-900 mb-1 3xl:mb-2">
                        {stats?.recentActivity?.count || 0}
                      </p>
                      <p className="text-[11px] 3xl:text-xs 4xl:text-sm text-slate-600">
                        {stats?.recentActivity?.description || "Loading..."}
                      </p>
                    </div>

                    {/* Total Templates */}
                    <div className="relative p-4 sm:p-6 3xl:p-8 4xl:p-10">
                      <div className="absolute top-4 right-4 3xl:top-6 3xl:right-6 4xl:top-8 4xl:right-8">
                        <i className="fa-solid fa-layer-group text-sm 3xl:text-base 4xl:text-lg text-slate-400"></i>
                      </div>
                      <p className="text-[11px] 3xl:text-xs 4xl:text-sm font-bold text-slate-500 uppercase tracking-widest mb-2 3xl:mb-3 4xl:mb-4">
                        Total Templates
                      </p>
                      <p className="text-2xl 3xl:text-3xl 4xl:text-4xl font-bold text-slate-900 mb-1 3xl:mb-2">
                        {stats?.totalTemplates?.count || 0}
                      </p>
                      <p className="text-[11px] 3xl:text-xs 4xl:text-sm text-slate-600">
                        {stats?.totalTemplates?.description ||
                          "Available for use"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Actions Grid - 4 Essential Links */}
                <div className="mb-8 3xl:mb-10 4xl:mb-12">
                  <h3 className="text-lg 3xl:text-xl 4xl:text-2xl font-semibold text-slate-900 mb-4 3xl:mb-5 4xl:mb-6">
                    Quick Actions
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 3xl:grid-cols-4 4xl:grid-cols-4 gap-3 sm:gap-4 3xl:gap-5 4xl:gap-6">
                    <button
                      onClick={() => setShowTemplateModal(true)}
                      className="group bg-white border border-slate-200 rounded-lg p-4 3xl:p-5 4xl:p-6 hover:bg-slate-50/50 transition-colors w-full text-left"
                    >
                      <div className="flex items-center space-x-3 3xl:space-x-4 4xl:space-x-5">
                        <i className="fa-solid fa-plus text-base 3xl:text-lg 4xl:text-xl text-slate-600"></i>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm 3xl:text-base 4xl:text-lg font-semibold text-slate-800">
                            Add Winner
                          </h4>
                          <p className="text-xs 3xl:text-sm 4xl:text-base text-slate-500 mt-0.5">
                            Create new winner
                          </p>
                        </div>
                      </div>
                    </button>

                    <a
                      href="/winners"
                      className="group bg-white border border-slate-200 rounded-lg p-4 3xl:p-5 4xl:p-6 hover:bg-slate-50/50 transition-colors"
                    >
                      <div className="flex items-center space-x-3 3xl:space-x-4 4xl:space-x-5">
                        <i className="fa-solid fa-trophy text-base 3xl:text-lg 4xl:text-xl text-slate-600"></i>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm 3xl:text-base 4xl:text-lg font-semibold text-slate-800">
                            Manage Winners
                          </h4>
                          <p className="text-xs 3xl:text-sm 4xl:text-base text-slate-500 mt-0.5">
                            View and edit winners
                          </p>
                        </div>
                      </div>
                    </a>

                    <a
                      href="/create-pdf"
                      className="group bg-white border border-slate-200 rounded-lg p-4 3xl:p-5 4xl:p-6 hover:bg-slate-50/50 transition-colors"
                    >
                      <div className="flex items-center space-x-3 3xl:space-x-4 4xl:space-x-5">
                        <i className="fa-solid fa-file-pdf text-base 3xl:text-lg 4xl:text-xl text-slate-600"></i>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm 3xl:text-base 4xl:text-lg font-semibold text-slate-800">
                            Create PDF
                          </h4>
                          <p className="text-xs 3xl:text-sm 4xl:text-base text-slate-500 mt-0.5">
                            Generate reports
                          </p>
                        </div>
                      </div>
                    </a>

                    <a
                      href="/past-recipients"
                      className="group bg-white border border-slate-200 rounded-lg p-4 3xl:p-5 4xl:p-6 hover:bg-slate-50/50 transition-colors"
                    >
                      <div className="flex items-center space-x-3 3xl:space-x-4 4xl:space-x-5">
                        <i className="fa-solid fa-users text-base 3xl:text-lg 4xl:text-xl text-slate-600"></i>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm 3xl:text-base 4xl:text-lg font-semibold text-slate-800">
                            Past Recipients
                          </h4>
                          <p className="text-xs 3xl:text-sm 4xl:text-base text-slate-500 mt-0.5">
                            View history
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>

                {/* Recent Reports Table - Winners Only */}
                <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                  <div className="px-4 sm:px-6 3xl:px-8 4xl:px-10 py-4 3xl:py-5 4xl:py-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h2 className="text-lg 3xl:text-xl 4xl:text-2xl font-semibold text-slate-900">
                        Recent Winners
                      </h2>
                      <p className="text-xs 3xl:text-sm 4xl:text-base text-slate-500 mt-0.5">
                        Latest winner reports and updates
                      </p>
                    </div>
                    <a
                      href="/winners"
                      className="text-sm 3xl:text-base 4xl:text-lg font-medium text-teal-600 hover:text-teal-700 transition-colors flex items-center gap-1"
                    >
                      View All
                      <i className="fa-solid fa-arrow-right text-xs 3xl:text-sm 4xl:text-base"></i>
                    </a>
                  </div>

                  <div className="p-4 sm:p-6 3xl:p-8 4xl:p-10">
                    {recentActivity.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12">
                        <div className="w-16 h-16 3xl:w-20 3xl:h-20 4xl:w-24 4xl:h-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                          <i className="fa-solid fa-trophy text-slate-400 text-2xl 3xl:text-3xl 4xl:text-4xl"></i>
                        </div>
                        <p className="text-sm 3xl:text-base 4xl:text-lg font-medium text-slate-900 mb-1">
                          No winners yet
                        </p>
                        <p className="text-xs 3xl:text-sm 4xl:text-base text-slate-500 mb-4">
                          Winners will appear here once you start creating them
                        </p>
                        <button
                          onClick={() => setShowTemplateModal(true)}
                          className="inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm 3xl:text-base 4xl:text-lg font-medium rounded-lg hover:bg-teal-700 transition-colors"
                        >
                          <i className="fa-solid fa-plus mr-2"></i>
                          Add Winner
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 3xl:gap-5 4xl:gap-6">
                        {recentActivity.slice(0, 5).map((item) => (
                          <div
                            key={item.id}
                            className="group relative bg-slate-50 hover:bg-slate-100 rounded-lg p-4 3xl:p-5 4xl:p-6 transition-all border border-slate-200 hover:border-teal-200 hover:shadow-sm"
                          >
                            <div className="flex items-start gap-3 sm:gap-4 3xl:gap-5 4xl:gap-6">
                              {/* Icon */}
                              <div className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 3xl:w-12 3xl:h-12 4xl:w-14 4xl:h-14 rounded-lg flex items-center justify-center bg-teal-100 group-hover:bg-teal-200 transition-colors">
                                <i className="fa-solid fa-trophy text-teal-600 text-lg 3xl:text-xl 4xl:text-2xl"></i>
                              </div>

                              {/* Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-4 mb-2 3xl:mb-3">
                                  <div className="flex-1 min-w-0">
                                    <h3 className="text-sm 3xl:text-base 4xl:text-lg font-semibold text-slate-900 truncate">
                                      {item.title.replace("Winner Added: ", "")}
                                    </h3>
                                    <p className="text-xs 3xl:text-sm 4xl:text-base text-slate-500 mt-0.5 truncate">
                                      {formatEnumLabel(
                                        item.description
                                          .replace("New winner in ", "")
                                          .replace(" category", ""),
                                      )}
                                    </p>
                                  </div>
                                  <div className="flex-shrink-0 text-left sm:text-right">
                                    <div className="text-xs 3xl:text-sm 4xl:text-base font-medium text-slate-600">
                                      {new Date(
                                        item.timestamp,
                                      ).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                      })}
                                    </div>
                                    <div className="text-xs 3xl:text-sm 4xl:text-base text-slate-400 mt-0.5">
                                      {new Date(
                                        item.timestamp,
                                      ).toLocaleTimeString("en-US", {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </div>
                                  </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-wrap items-center gap-2 sm:gap-3 3xl:gap-4 mt-3 3xl:mt-4">
                                  <a
                                    href={`/create-pdf?winnerId=${item.id}`}
                                    className="inline-flex items-center text-xs 3xl:text-sm 4xl:text-base font-medium text-teal-600 hover:text-teal-700 transition-colors"
                                  >
                                    <i className="fa-solid fa-file-pdf mr-1.5"></i>
                                    View PDF
                                  </a>
                                  <span className="text-slate-300">•</span>
                                  <a
                                    href={`/winners/edit/${item.id}`}
                                    className="inline-flex items-center text-xs 3xl:text-sm 4xl:text-base font-medium text-slate-600 hover:text-slate-900 transition-colors"
                                  >
                                    <i className="fa-solid fa-pen mr-1.5"></i>
                                    Edit
                                  </a>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}

                        {recentActivity.length > 5 && (
                          <a
                            href="/winners"
                            className="block text-center py-3 text-sm 3xl:text-base 4xl:text-lg font-medium text-teal-600 hover:text-teal-700 transition-colors"
                          >
                            View {recentActivity.length - 5} more winners
                            <i className="fa-solid fa-arrow-right ml-2 text-xs 3xl:text-sm 4xl:text-base"></i>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      {/* Template Selection Modal */}
      <TemplateSelectionModal
        isOpen={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        onSelectTemplate={handleTemplateSelect}
      />
    </div>
  );
};

export default Dashboard;
