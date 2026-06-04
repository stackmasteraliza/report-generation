import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import Dropdown from "../../components/Dropdown";
import Modal from "../../components/Modal";
import Pagination from "../../components/Pagination";
import Skeleton from "../../components/skeletons/Skeleton";
import TemplateSelectionModal from "../../components/TemplateSelectionModal";
import useModal from "../../hooks/useModal";
import {
  getWinners,
  deleteWinner,
  generateWinnerAiContent,
} from "../../services/winnersService";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { formatEnumLabel } from "../../utils/textFormat";
import { useSelector } from "react-redux";
import { toast } from "sonner";

const WinnersList = () => {
  const navigate = useNavigate();
  const { role } = useSelector((state) => state.auth);
  const { isOpen, modalConfig, showModal, hideModal } = useModal();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [winners, setWinners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generatingContent, setGeneratingContent] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [filters, setFilters] = useState({
    category: "",
    templateType: "",
    status: "",
    year: "ALL YEARS",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Reset pagination to page 1 when filters or search changes
  useEffect(() => {
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, [filters.templateType, filters.year, searchTerm]);

  // Reset pagination to page 1 when filters or search term change
  useEffect(() => {
    setPagination((prev) => ({
      ...prev,
      page: 1,
    }));
  }, [filters.templateType, filters.year, searchTerm]);

  // Load winners from API
  useEffect(() => {
    loadWinners();
  }, [filters, pagination.page, searchTerm]);

  const loadWinners = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getWinners({
        ...filters,
        search: searchTerm,
        page: pagination.page,
        limit: pagination.limit,
      });

      setWinners(response.winners || []);
      setPagination((prev) => ({
        ...prev,
        total: response.total || 0,
        totalPages: response.totalPages || 0,
      }));
    } catch (err) {
      setError("Failed to load winners. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id, name) => {
    showModal({
      title: "Delete Winner",
      message: `Are you sure you want to delete this winner? This action cannot be undone.`,
      type: "error",
      showCancel: true,
      confirmText: "Delete",
      onConfirm: async () => {
        try {
          await deleteWinner(id);
          toast.success("Winner deleted successfully");
          loadWinners(); // Reload list
        } catch (err) {
          toast.error("Failed to delete winner. Please try again.");
        }
      },
    });
  };

  const handleGenerateAiContent = (id, name) => {
    showModal({
      title: "Generate AI Content",
      message: `Generate AI content for "${name}"? This will overwrite existing content.`,
      type: "confirm",
      showCancel: true,
      confirmText: "Generate",
      onConfirm: () => {
        // Don't make this async - let the modal close immediately
        // Start the generation process after modal closes
        setGeneratingContent((prev) => ({ ...prev, [id]: true }));

        // Use setTimeout to ensure modal closes first
        setTimeout(async () => {
          try {
            await generateWinnerAiContent(id);
            showModal({
              title: "Success",
              message: "AI content generated successfully!",
              type: "success",
            });
            loadWinners(); // Reload list to show updated status
          } catch (err) {
            showModal({
              title: "Error",
              message: "Failed to generate AI content. Please try again.",
              type: "error",
            });
          } finally {
            setGeneratingContent((prev) => ({ ...prev, [id]: false }));
          }
        }, 0);
      },
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "APPROVED":
        return "bg-green-500";
      case "IN_REVIEW":
        return "bg-yellow-500";
      case "DRAFT":
        return "bg-slate-400";
      case "CONTENT_GENERATED":
        return "bg-blue-500";
      default:
        return "bg-slate-400";
    }
  };

  const getStatusText = (status) => {
    return status
      .replace("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const getTemplateTypeText = (type) => {
    return type.charAt(0) + type.slice(1).toLowerCase();
  };

  const handleTemplateSelect = (templateType) => {
    setShowTemplateModal(false);
    navigate(`/winners/new?template=${templateType}`);
  };

  return (
    <div className="flex h-screen text-slate-700 bg-slate-50">
      <Sidebar sidebarOpen={sidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            {/* Page Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-slate-900">
                Winners Management
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Manage award winners and generate reports
              </p>
            </div>

            {/* Add Winner Button */}
            <div className="mb-6 flex justify-end">
              <button
                onClick={() => setShowTemplateModal(true)}
                className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
              >
                <i className="fa-solid fa-plus mr-2"></i>
                Add New Report
              </button>
            </div>

            {/* Search and Filters */}
            <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center">
                    <i className="fa-solid fa-circle-exclamation text-red-500 mr-2"></i>
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Search */}
                <div className="lg:col-span-2">
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                    Search
                  </label>
                  <div className="relative">
                    <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                    <input
                      type="text"
                      placeholder="Search by name or company..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Template Type Filter */}
                <Dropdown
                  label="Template Type"
                  value={filters.templateType}
                  onChange={(value) =>
                    setFilters({ ...filters, templateType: value })
                  }
                  options={[
                    { value: "", label: "All Types" },
                    { value: "LEADERSHIP", label: "Leadership" },
                    { value: "ENTERPRISE", label: "Enterprise" },
                    { value: "SUSTAINABILITY", label: "Sustainability" },
                    { value: "NON_WINNER", label: "Non-Winner" },
                  ]}
                  placeholder="All Types"
                />

                {/* Status Filter */}
                {/* <Dropdown
                  label="Status"
                  value={filters.status}
                  onChange={(value) =>
                    setFilters({ ...filters, status: value })
                  }
                  options={[
                    { value: "", label: "All Status" },
                    { value: "DRAFT", label: "Draft" },
                    { value: "CONTENT_GENERATED", label: "Content Generated" },
                    { value: "IN_REVIEW", label: "In Review" },
                    { value: "APPROVED", label: "Approved" },
                  ]}
                  placeholder="All Status"
                /> */}

                {/* Year Filter */}
                <Dropdown
                  label="Year"
                  value={filters.year}
                  onChange={(value) => setFilters({ ...filters, year: value })}
                  options={[
                    { value: "", label: "All Years" },
                    { value: "2026", label: "2026" },
                    { value: "2025", label: "2025" },
                    { value: "2024", label: "2024" },
                  ]}
                  placeholder="All Years"
                />
              </div>

              {/* Results count */}
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-sm text-slate-600">
                  Showing{" "}
                  <span className="font-semibold">{winners.length}</span> of{" "}
                  <span className="font-semibold">{pagination.total}</span>{" "}
                  winners
                </p>
              </div>
            </div>

            {/* Winners Table */}
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              {loading ? (
                <div className="bg-white">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-white">
                        <tr className="border-b border-slate-200">
                          <th className="px-6 py-3 text-left">
                            <Skeleton className="h-4 w-20" />
                          </th>
                          {role === "SUPERADMIN" && (
                            <th className="px-6 py-3 text-left">
                              <Skeleton className="h-4 w-24" />
                            </th>
                          )}
                          <th className="px-6 py-3 text-left">
                            <Skeleton className="h-4 w-24" />
                          </th>
                          <th className="px-6 py-3 text-left">
                            <Skeleton className="h-4 w-24" />
                          </th>
                          <th className="px-6 py-3 text-left">
                            <Skeleton className="h-4 w-16" />
                          </th>
                          <th className="px-6 py-3 text-left">
                            <Skeleton className="h-4 w-12" />
                          </th>
                          <th className="px-6 py-3 text-left">
                            <Skeleton className="h-4 w-20" />
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...Array(5)].map((_, index) => (
                          <tr key={index} className="border-b border-slate-100">
                            <td className="px-6 py-3">
                              <div className="space-y-2">
                                <Skeleton className="h-5 w-32" />
                                <Skeleton className="h-3 w-48" />
                              </div>
                            </td>
                            {role === "SUPERADMIN" && (
                              <td className="px-6 py-3">
                                <Skeleton className="h-4 w-24" />
                              </td>
                            )}
                            <td className="px-6 py-3">
                              <Skeleton className="h-4 w-24" />
                            </td>
                            <td className="px-6 py-3">
                              <Skeleton className="h-4 w-20" />
                            </td>
                            <td className="px-6 py-3">
                              <div className="flex items-center space-x-2">
                                <Skeleton
                                  variant="circle"
                                  className="h-2 w-2"
                                />
                                <Skeleton className="h-4 w-16" />
                              </div>
                            </td>
                            <td className="px-6 py-3">
                              <Skeleton className="h-4 w-12" />
                            </td>
                            <td className="px-6 py-3">
                              <div className="flex items-center space-x-3">
                                <Skeleton
                                  variant="circle"
                                  className="h-8 w-8"
                                />
                                <Skeleton
                                  variant="circle"
                                  className="h-8 w-8"
                                />
                                <Skeleton
                                  variant="circle"
                                  className="h-8 w-8"
                                />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : winners.length === 0 ? (
                <div className="text-center py-12">
                  <i className="fa-solid fa-inbox text-4xl text-slate-300 mb-4"></i>
                  <p className="text-slate-500">No winners found</p>
                  <button
                    onClick={() => navigate("/winners/new")}
                    className="mt-4 text-teal-600 hover:text-teal-700 font-medium"
                  >
                    Add your first winner
                  </button>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-white">
                        <tr className="border-b border-slate-200">
                          <th className="px-6 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                            Winner
                          </th>
                          {role === "SUPERADMIN" && (
                            <th className="px-6 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                              Created By
                            </th>
                          )}
                          <th className="px-6 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                            Category
                          </th>
                          <th className="px-6 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                            Template
                          </th>
                          <th className="px-6 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                            Year
                          </th>
                          <th className="px-6 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white">
                        {winners.map((winner) => (
                          <tr
                            key={winner.id}
                            className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors"
                          >
                            <td className="px-6 py-3">
                              <div>
                                <div className="text-sm font-semibold text-slate-900">
                                  {winner.name}
                                </div>
                                <div className="text-xs text-slate-500">
                                  {winner.title} • {winner.companyName}
                                </div>
                              </div>
                            </td>
                            {role === "SUPERADMIN" && (
                              <td className="px-6 py-3">
                                <div className="text-sm text-slate-700">
                                  {winner.createdBy?.name || 
                                   (winner.createdBy?.email ? winner.createdBy.email.split('@')[0] : null) ||
                                   "Legacy Entry"}
                                </div>
                              </td>
                            )}
                            <td className="px-6 py-3">
                              <div className="text-sm text-slate-700">
                                {formatEnumLabel(winner.category) ||
                                  winner.category?.replace(/_/g, " ") ||
                                  "—"}
                              </div>
                            </td>
                            <td className="px-6 py-3">
                              <div className="text-sm text-slate-700">
                                {getTemplateTypeText(winner.templateType)}
                              </div>
                            </td>
                            <td className="px-6 py-3">
                              <div className="flex items-center space-x-2">
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${getStatusColor(winner.status)}`}
                                ></span>
                                <span className="text-sm text-slate-700">
                                  {getStatusText(winner.status)}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-3">
                              <div className="text-sm text-slate-700">
                                {winner.year}
                              </div>
                            </td>
                            <td className="px-6 py-3">
                              <div className="flex items-center space-x-3">
                                <button
                                  onClick={() =>
                                    navigate(
                                      `/create-pdf?winnerId=${winner.id}`,
                                    )
                                  }
                                  className="text-sm font-medium text-teal-600 hover:text-teal-700 transition-colors"
                                  title="Generate PDF"
                                >
                                  <i className="fa-solid fa-file-pdf mr-1"></i>
                                  PDF
                                </button>
                                <button
                                  onClick={() =>
                                    navigate(`/winners/edit/${winner.id}`)
                                  }
                                  className="text-sm font-medium text-[#009689] hover:text-[#00796b] transition-colors"
                                  title="Edit"
                                >
                                  <i className="fa-solid fa-pen mr-1"></i>
                                  Edit
                                </button>
                                {/* AI Button - Commented out, use Regenerate Content in PDF Create page instead */}
                                {/* <button
                                  onClick={() =>
                                    handleGenerateAiContent(
                                      winner.id,
                                      winner.name,
                                    )
                                  }
                                  disabled={generatingContent[winner.id]}
                                  className="text-sm font-medium text-teal-600 hover:text-teal-700 transition-colors disabled:opacity-50"
                                  title="Generate AI Content"
                                >
                                  {generatingContent[winner.id] ? (
                                    <>
                                      <i className="fa-solid fa-spinner fa-spin mr-1"></i>
                                      AI
                                    </>
                                  ) : (
                                    <>
                                      <i className="fa-solid fa-magic mr-1"></i>
                                      AI
                                    </>
                                  )}
                                </button> */}
                                <button
                                  onClick={() =>
                                    handleDelete(winner.id, winner.name)
                                  }
                                  className="text-sm font-medium text-red-600 hover:text-red-700 transition-colors"
                                  title="Delete"
                                >
                                  <i className="fa-solid fa-trash"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.totalPages}
                    onPageChange={(page) =>
                      setPagination((prev) => ({
                        ...prev,
                        page,
                      }))
                    }
                  />
                </>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Modal */}
      <Modal
        isOpen={isOpen}
        onClose={hideModal}
        onConfirm={modalConfig.onConfirm}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        confirmText={modalConfig.confirmText}
        cancelText={modalConfig.cancelText}
        showCancel={modalConfig.showCancel}
      />

      {/* Template Selection Modal */}
      <TemplateSelectionModal
        isOpen={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        onSelectTemplate={handleTemplateSelect}
      />
    </div>
  );
};

export default WinnersList;
