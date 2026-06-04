import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import Dropdown from '../components/Dropdown';
import Modal from '../components/Modal';
import { pastRecipientsService, getCategoryRequirements, getCategoryType, formatRecipientDisplay, normalizeRecipientData } from '../services/pastRecipientsService';
import { getAwardCategories } from '../services/winnersService';
import ImportPastRecipientsModal from '../components/ImportPastRecipientsModal';
import RecipientModal from '../components/RecipientModal';
import Pagination from '../components/Pagination';
import Skeleton from '../components/skeletons/Skeleton';
import { 
  updatePastRecipient as updatePastRecipientRedux,
  createPastRecipient as createPastRecipientRedux,
  deletePastRecipient as deletePastRecipientRedux
} from '../store/slices/pastRecipientsSlice';

const PastRecipients = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { role } = useSelector((state) => state.auth);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Filters and Pagination State
    const [filters, setFilters] = useState({
        search: '',
        category: '',
        year: ''
    });
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
    });

    // Data State
    const [recipients, setRecipients] = useState([]);
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [statistics, setStatistics] = useState(null);
    const [statsLoading, setStatsLoading] = useState(false);

    // Modal States
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [recipientToDelete, setRecipientToDelete] = useState(null);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
    const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
    const [isSeeding, setIsSeeding] = useState(false);
    const [showTemplateDropdown, setShowTemplateDropdown] = useState(false);

    // Recipient Modal State
    const [isRecipientModalOpen, setIsRecipientModalOpen] = useState(false);
    const [selectedRecipient, setSelectedRecipient] = useState(null);

    // Selection State for Bulk Actions
    const [selectedIds, setSelectedIds] = useState([]);

    useEffect(() => {
        fetchCategories();
        fetchStatistics();
    }, []);

    // Close template dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showTemplateDropdown && !event.target.closest('.relative')) {
                setShowTemplateDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showTemplateDropdown]);

    const fetchStatistics = async () => {
        setStatsLoading(true);
        try {
            const stats = await pastRecipientsService.getStatistics();
            setStatistics(stats);
        } catch (err) {
            // Failed to fetch statistics
        } finally {
            setStatsLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await getAwardCategories();
            // API returns { categories: [...], total: ... }
            if (response && Array.isArray(response.categories)) {
                setCategories(response.categories);
            } else if (Array.isArray(response)) {
                // Fallback if it is just an array
                setCategories(response.map(cat => (typeof cat === 'string' ? { value: cat, label: cat.replace(/_/g, ' ') } : cat)));
            } else {
                setCategories([]);
            }
        } catch (err) {
            // Failed to fetch categories
        }
    };

    const fetchRecipients = async () => {
        setIsLoading(true);
        setError('');
        try {
            const response = await pastRecipientsService.getPastRecipients({
                ...filters,
                page: pagination.page,
                limit: pagination.limit
            });

            // Robust data parsing
            let data = [];
            let meta = { total: 0, totalPages: 0 };

            if (Array.isArray(response)) {
                // If response is just the array
                data = response;
                meta.total = response.length;
                meta.totalPages = 1;
            } else if (response.data && Array.isArray(response.data)) {
                // Standard structure: { data: [...], meta: {...} } OR { data: [...], totalPages: N }
                data = response.data;
                meta = response.meta || response.pagination || {
                    total: response.total || response.count || 0,
                    totalPages: response.totalPages || response.pages || 0
                };
            } else if (response.recipients && Array.isArray(response.recipients)) {
                // Alternate structure: { recipients: [...], ... }
                data = response.recipients;
                meta = response.meta || response.pagination || {
                    total: response.total || response.count || 0,
                    totalPages: response.totalPages || response.pages || 0
                };
            }

            // Fallback totalPages if missing but total exists
            if (meta.total > 0 && (!meta.totalPages || meta.totalPages === 0)) {
                meta.totalPages = Math.ceil(meta.total / pagination.limit);
            }
            // Absolute fallback: if data exists, show at least 1 page
            if (data.length > 0 && (!meta.totalPages || meta.totalPages === 0)) {
                meta.totalPages = 1;
                meta.total = data.length;
            }

            // Apply data normalization to handle inconsistent data structures
            const normalizedData = data.map(normalizeRecipientData);

            setRecipients(normalizedData);
            setPagination(prev => ({
                ...prev,
                total: meta.total,
                totalPages: meta.totalPages
            }));
        } catch (err) {
            setError('Failed to fetch recipients');
        } finally {
            setIsLoading(false);
        }
    };

    // Fetch on mount and when filters/page change
    useEffect(() => {
        // Debounce search slightly to avoid too many requests
        const timeoutId = setTimeout(() => {
            fetchRecipients();
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [filters, pagination.page, pagination.limit]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        
        // Year validation: only allow 4-digit numbers between 1900 and current year
        if (name === 'year') {
            const currentYear = new Date().getFullYear();
            
            // Allow empty string for clearing
            if (value === '') {
                setFilters(prev => ({
                    ...prev,
                    [name]: value
                }));
                // Reset to page 1 on filter change
                setPagination(prev => ({ ...prev, page: 1 }));
                return;
            }
            
            // Only allow numeric input
            if (!/^\d+$/.test(value)) {
                return; // Don't update if non-numeric
            }
            
            // Limit to 4 digits maximum
            if (value.length > 4) {
                return; // Don't update if more than 4 digits
            }
            
            // If exactly 4 digits, validate range
            if (value.length === 4) {
                const yearNum = parseInt(value, 10);
                if (yearNum < 1900 || yearNum > currentYear) {
                    return; // Don't update if out of valid range (1900-current year)
                }
            }
            
            // Allow partial input (1-3 digits) while typing
            setFilters(prev => ({
                ...prev,
                [name]: value
            }));
            // Reset to page 1 on filter change
            setPagination(prev => ({ ...prev, page: 1 }));
            return;
        }
        
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
        // Reset to page 1 on filter change
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    const handleCreateClick = () => {
        setSelectedRecipient(null);
        setIsRecipientModalOpen(true);
    };

    const handleEditClick = (recipient) => {
        setSelectedRecipient(recipient);
        setIsRecipientModalOpen(true);
    };

    const handleSaveRecipient = async (recipientData) => {
        try {
            if (selectedRecipient) {
                // Update using Redux
                await dispatch(updatePastRecipientRedux({ 
                    id: selectedRecipient.id, 
                    data: recipientData 
                })).unwrap();
                
                toast.success('Recipient updated successfully', {
                    description: `${recipientData.name || recipientData.company} has been updated`,
                    duration: 3000,
                });
            } else {
                // Create using Redux
                await dispatch(createPastRecipientRedux(recipientData)).unwrap();
                
                toast.success('Recipient created successfully', {
                    description: `${recipientData.name || recipientData.company} has been added`,
                    duration: 3000,
                });
            }
            setIsRecipientModalOpen(false);
            fetchRecipients();
            fetchStatistics(); // Refresh statistics
        } catch (err) {
            // Extract error message
            let errorMessage = 'Failed to save recipient';
            let errorDescription = 'Please check the form and try again';
            
            console.log('Full error object:', err);
            console.log('Error response:', err.response);
            console.log('Error response data:', err.response?.data);
            
            // Helper function to convert enum values to readable text
            const formatEnumToReadable = (text) => {
                if (!text || typeof text !== 'string') return text;
                return text
                    .replace(/_/g, ' ')
                    .toLowerCase()
                    .replace(/\b\w/g, char => char.toUpperCase());
            };
            
            if (err.response?.data) {
                const errorData = err.response.data;
                console.log('Server error data:', errorData);
                
                // Use the message from the API if available
                if (errorData.message) {
                    console.log('Error message:', errorData.message, 'Type:', typeof errorData.message);
                    errorMessage = formatEnumToReadable(errorData.message);
                }
                
                // Build description from field errors if available
                if (errorData.errors && typeof errorData.errors === 'object') {
                    const fieldErrorMessages = Object.values(errorData.errors).map(formatEnumToReadable);
                    if (fieldErrorMessages.length > 0) {
                        errorDescription = fieldErrorMessages.join(', ');
                    }
                } else if (Array.isArray(errorData.errors)) {
                    const fieldErrorMessages = errorData.errors.map(e => formatEnumToReadable(e.message || e));
                    if (fieldErrorMessages.length > 0) {
                        errorDescription = fieldErrorMessages.join(', ');
                    }
                }
            } else if (err.message) {
                errorMessage = formatEnumToReadable(err.message);
                errorDescription = err.message;
            }
            
            // Ensure errorMessage is a string before calling toLowerCase
            const errorMessageStr = String(errorMessage || 'Unknown error');
            
            // Check if it's a duplicate error - ensure errorMessage is a string
            if (errorMessageStr.toLowerCase().includes('already exists') || 
                errorMessageStr.toLowerCase().includes('duplicate')) {
                toast.error('Duplicate Recipient', {
                    description: errorMessageStr,
                    duration: 5000,
                });
            } else {
                toast.error(errorMessageStr, {
                    description: errorDescription,
                    duration: 5000,
                });
            }
            
            // Re-throw to keep modal open
            throw err;
        }
    };

    const handleDeleteClick = (recipient) => {
        setRecipientToDelete(recipient);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!recipientToDelete) return;

        try {
            // Use Redux action for delete
            await dispatch(deletePastRecipientRedux({ 
                id: recipientToDelete.id, 
                category: recipientToDelete.category 
            })).unwrap();
            
            toast.success('Recipient deleted', {
                description: `Recipient has been removed successfully`,
                duration: 3000,
            });
            setIsDeleteModalOpen(false);
            setRecipientToDelete(null);
            // Refresh the list
            fetchRecipients();
            fetchStatistics(); // Refresh statistics
        } catch (err) {
            toast.error('Failed to delete recipient', {
                description: err.message || 'Please try again',
                duration: 4000,
            });
            setIsDeleteModalOpen(false);
        }
    };

    // Bulk selection handlers
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIds(recipients.map(r => r.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id) => {
        setSelectedIds(prev => {
            if (prev.includes(id)) {
                return prev.filter(selectedId => selectedId !== id);
            } else {
                return [...prev, id];
            }
        });
    };

    const handleBulkDeleteClick = () => {
        if (selectedIds.length === 0) {
            toast.warning('No recipients selected', {
                description: 'Please select at least one recipient to delete',
                duration: 3000,
            });
            return;
        }
        setIsBulkDeleteModalOpen(true);
    };

    const handleConfirmBulkDelete = async () => {
        if (selectedIds.length === 0) return;

        try {
            const result = await pastRecipientsService.bulkDeletePastRecipients(selectedIds);
            toast.success('Recipients deleted', {
                description: `Successfully deleted ${result.count || selectedIds.length} recipient${selectedIds.length !== 1 ? 's' : ''}`,
                duration: 3000,
            });
            setIsBulkDeleteModalOpen(false);
            setSelectedIds([]);
            // Refresh the list
            fetchRecipients();
            fetchStatistics(); // Refresh statistics
        } catch (err) {
            toast.error('Failed to delete recipients', {
                description: err.response?.data?.message || err.message || 'Please try again',
                duration: 4000,
            });
            setIsBulkDeleteModalOpen(false);
        }
    };

    // Seeding and template handlers
    const handleSeedData = async () => {
        setIsSeeding(true);
        try {
            const result = await pastRecipientsService.seedSampleData();
            toast.success(result.message || 'Sample data seeded successfully');
            fetchRecipients();
            fetchStatistics();
        } catch (err) {
            toast.error('Failed to seed sample data');
        } finally {
            setIsSeeding(false);
        }
    };

    const handleDownloadTemplate = (templateType) => {
        pastRecipientsService.downloadCsvTemplate(templateType);
        setShowTemplateDropdown(false);
        toast.success(`CSV template downloaded: ${templateType}`);
    };

    const handleDeleteAllClick = () => {
        setIsDeleteAllModalOpen(true);
    };

    const handleConfirmDeleteAll = async () => {
        try {
            const result = await pastRecipientsService.deleteAllPastRecipients();
            toast.success('All recipients deleted', {
                description: result.message || `Successfully deleted all past recipients`,
                duration: 4000,
            });
            setIsDeleteAllModalOpen(false);
            // Refresh the list and statistics
            fetchRecipients();
            fetchStatistics();
        } catch (err) {
            toast.error('Failed to delete all recipients', {
                description: err.response?.data?.message || err.message || 'Please try again',
                duration: 4000,
            });
            setIsDeleteAllModalOpen(false);
        }
    };

    return (
        <div className="flex h-screen text-slate-700 bg-slate-50">
            <Sidebar sidebarOpen={sidebarOpen} />

            <div className="flex-1 flex flex-col overflow-hidden">
                <Header setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />

                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50">
                    <div className="max-w-7xl mx-auto space-y-6">

                        {/* Header Section */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">Past Recipients</h1>
                                <p className="text-slate-500 mt-1">Manage and view past award recipients.</p>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={handleCreateClick}
                                    className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-colors"
                                >
                                    <i className="fas fa-plus mr-2"></i>
                                    New Recipient
                                </button>
                                <button
                                    onClick={() => setIsImportModalOpen(true)}
                                    className="inline-flex items-center justify-center px-4 py-2 border border-slate-300 rounded-lg shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-colors"
                                >
                                    <i className="fas fa-file-csv mr-2 text-green-600"></i>
                                    Import CSV
                                </button>
                                
                                {/* CSV Templates Dropdown */}
                                <div className="relative">
                                    <button
                                        onClick={() => setShowTemplateDropdown(!showTemplateDropdown)}
                                        className="inline-flex items-center justify-center px-4 py-2 border border-slate-300 rounded-lg shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                                    >
                                        <i className="fas fa-download mr-2 text-blue-600"></i>
                                        CSV Templates
                                        <i className="fas fa-chevron-down ml-2 text-xs"></i>
                                    </button>
                                    
                                    {showTemplateDropdown && (
                                        <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 z-10">
                                            <div className="p-2">
                                                <div className="text-xs font-medium text-slate-500 px-3 py-2 border-b border-slate-100">
                                                    Download CSV Templates
                                                </div>
                                                <button
                                                    onClick={() => handleDownloadTemplate('individual')}
                                                    className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded flex items-center"
                                                >
                                                    <i className="fas fa-user mr-2 text-blue-500"></i>
                                                    <div>
                                                        <div className="font-medium">Individual Awards</div>
                                                        <div className="text-xs text-slate-500">Person name required</div>
                                                    </div>
                                                </button>
                                                <button
                                                    onClick={() => handleDownloadTemplate('company')}
                                                    className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded flex items-center"
                                                >
                                                    <i className="fas fa-building mr-2 text-green-500"></i>
                                                    <div>
                                                        <div className="font-medium">Company Awards</div>
                                                        <div className="text-xs text-slate-500">Company name required</div>
                                                    </div>
                                                </button>
                                                <button
                                                    onClick={() => handleDownloadTemplate('organization')}
                                                    className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded flex items-center"
                                                >
                                                    <i className="fas fa-users mr-2 text-purple-500"></i>
                                                    <div>
                                                        <div className="font-medium">Organization Awards</div>
                                                        <div className="text-xs text-slate-500">Organization name required</div>
                                                    </div>
                                                </button>
                                                <button
                                                    onClick={() => handleDownloadTemplate('mixed')}
                                                    className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded flex items-center"
                                                >
                                                    <i className="fas fa-layer-group mr-2 text-orange-500"></i>
                                                    <div>
                                                        <div className="font-medium">Mixed Template</div>
                                                        <div className="text-xs text-slate-500">Shows all formats</div>
                                                    </div>
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Delete All Button - SUPERADMIN only */}
                                {role === 'SUPERADMIN' && (
                                    <button
                                        onClick={handleDeleteAllClick}
                                        className="inline-flex items-center justify-center px-4 py-2 border border-red-300 rounded-lg shadow-sm text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                                        title="Delete all past recipients (SUPERADMIN only)"
                                    >
                                        <i className="fas fa-trash-alt mr-2"></i>
                                        Delete All
                                    </button>
                                )}

                                {/* Seed Sample Data Button */}
                           
                            </div>
                        </div>

                        {/* Statistics Ribbon - Dashboard Style */}
                        {statsLoading ? (
                            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                                    {[...Array(4)].map((_, index) => (
                                        <div key={index} className="relative p-6">
                                            <div className="absolute top-4 right-4">
                                                <Skeleton variant="circle" className="h-4 w-4" />
                                            </div>
                                            <Skeleton className="h-3 w-24 mb-2" />
                                            <Skeleton className="h-8 w-16 mb-1" />
                                            <Skeleton className="h-3 w-32" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : statistics ? (
                            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                                    {/* Total Recipients */}
                                    <div className="relative p-6">
                                        <div className="absolute top-4 right-4">
                                            <i className="fa-solid fa-users text-sm text-slate-400"></i>
                                        </div>
                                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                                            Total Recipients
                                        </p>
                                        <p className="text-2xl font-bold text-slate-900 mb-1">
                                            {statistics.total.toLocaleString()}
                                        </p>
                                        <p className="text-[11px] text-slate-600">
                                            All award recipients
                                        </p>
                                    </div>

                                    {/* Categories */}
                                    <div className="relative p-6">
                                        <div className="absolute top-4 right-4">
                                            <i className="fa-solid fa-layer-group text-sm text-slate-400"></i>
                                        </div>
                                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                                            Categories
                                        </p>
                                        <p className="text-2xl font-bold text-slate-900 mb-1">
                                            {statistics.byCategory.length}
                                        </p>
                                        <p className="text-[11px] text-slate-600">
                                            {statistics.byCategory.length > 0 
                                                ? `Top: ${statistics.byCategory[0].category.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}`
                                                : 'No categories yet'
                                            }
                                        </p>
                                    </div>

                                    {/* Recent Years */}
                                    <div className="relative p-6">
                                        <div className="absolute top-4 right-4">
                                            <i className="fa-solid fa-calendar-alt text-sm text-slate-400"></i>
                                        </div>
                                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                                            Years Tracked
                                        </p>
                                        <p className="text-2xl font-bold text-slate-900 mb-1">
                                            {statistics.byYear.length}
                                        </p>
                                        <p className="text-[11px] text-slate-600">
                                            {statistics.byYear.length > 0 
                                                ? `Latest: ${statistics.byYear[0].year}`
                                                : 'No years yet'
                                            }
                                        </p>
                                    </div>

                                    {/* Recently Added */}
                                    <div className="relative p-6">
                                        <div className="absolute top-4 right-4">
                                            <i className="fa-solid fa-clock text-sm text-slate-400"></i>
                                        </div>
                                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                                            Recently Added
                                        </p>
                                        <p className="text-2xl font-bold text-slate-900 mb-1">
                                            {statistics.recentlyAdded.toLocaleString()}
                                        </p>
                                        <p className="text-[11px] text-teal-600">
                                            Last 30 days
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : null}

                        {/* Filters Section */}
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {/* Search */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Search</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <i className="fas fa-search text-slate-400"></i>
                                        </div>
                                        <input
                                            type="text"
                                            name="search"
                                            value={filters.search}
                                            onChange={handleFilterChange}
                                            placeholder="Name or Company..."
                                            className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-teal-500 focus:border-teal-500 text-sm"
                                        />
                                    </div>
                                </div>

                                {/* Category */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                                    <Dropdown
                                        value={filters.category}
                                        onChange={(value) => handleFilterChange({ target: { name: 'category', value } })}
                                        options={[
                                            { label: 'All Categories', value: '' },
                                            ...categories.map(cat => ({
                                                label: cat.label,
                                                value: cat.value
                                            }))
                                        ]}
                                        placeholder="All Categories"
                                        className="block w-full"
                                    />
                                </div>

                                {/* Year */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Year</label>
                                    <input
                                        type="number"
                                        name="year"
                                        value={filters.year}
                                        onChange={handleFilterChange}
                                        onWheel={(e) => e.target.blur()}
                                        min="1900"
                                        max={new Date().getFullYear()}
                                        pattern="\d{4}"
                                        title="Please enter a 4-digit year between 1900 and current year"
                                        placeholder="e.g. 2026"
                                        className="block w-full py-2 px-3 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 text-sm"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            {isLoading ? (
                                <div className="bg-white">
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-slate-200">
                                            <thead className="bg-slate-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left">
                                                        <Skeleton className="h-4 w-24" />
                                                    </th>
                                                    <th className="px-6 py-3 text-left">
                                                        <Skeleton className="h-4 w-20" />
                                                    </th>
                                                    <th className="px-6 py-3 text-left">
                                                        <Skeleton className="h-4 w-12" />
                                                    </th>
                                                    <th className="px-6 py-3 text-right">
                                                        <Skeleton className="h-4 w-16 ml-auto" />
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-slate-200">
                                                {[...Array(5)].map((_, index) => (
                                                    <tr key={index}>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center">
                                                                <Skeleton variant="circle" className="h-10 w-10 flex-shrink-0" />
                                                                <div className="ml-4 space-y-2">
                                                                    <Skeleton className="h-4 w-32" />
                                                                    <Skeleton className="h-3 w-40" />
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <Skeleton className="h-6 w-24 rounded-full" />
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <Skeleton className="h-4 w-12" />
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                                            <div className="flex justify-end space-x-4">
                                                                <Skeleton className="h-4 w-8" />
                                                                <Skeleton className="h-4 w-8" />
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ) : error ? (
                                <div className="p-12 text-center text-red-500">
                                    <i className="fas fa-exclamation-triangle text-3xl mb-4"></i>
                                    <p>{error}</p>
                                </div>
                            ) : recipients.length === 0 ? (
                                <div className="p-12 text-center">
                                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <i className="fas fa-inbox text-2xl text-slate-400"></i>
                                    </div>
                                    <h3 className="text-lg font-medium text-slate-900">No recipients found</h3>
                                    <p className="text-slate-500 mt-1">Try adjusting your search or filters.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200">
                                        <thead className="bg-slate-50">
                                            <tr>
                                                <th scope="col" className="px-6 py-3 text-left">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedIds.length === recipients.length && recipients.length > 0}
                                                        onChange={handleSelectAll}
                                                        className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-slate-300 rounded cursor-pointer"
                                                    />
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                                                    Recipient
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                                                    Category
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                                                    Year
                                                </th>
                                                <th scope="col" className="relative px-6 py-3">
                                                    <span className="sr-only">Actions</span>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-slate-200">
                                            {recipients.map((recipient) => (
                                                <tr key={recipient?.id || Math.random()} className="hover:bg-slate-50 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedIds.includes(recipient.id)}
                                                            onChange={() => handleSelectOne(recipient.id)}
                                                            className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-slate-300 rounded cursor-pointer"
                                                        />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            {(() => {
                                                                const display = formatRecipientDisplay(recipient);
                                                                return (
                                                                    <>
                                                                        <div className="flex-shrink-0 h-10 w-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-600 font-bold">
                                                                            {display.avatar}
                                                                        </div>
                                                                        <div className="ml-4">
                                                                            <div className="text-sm font-medium text-slate-900">
                                                                                {display.name}
                                                                            </div>
                                                                            <div className="text-sm text-slate-500">
                                                                                {display.subtitle}
                                                                            </div>
                                                                        </div>
                                                                    </>
                                                                );
                                                            })()}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-teal-700">
                                                            {recipient?.category?.replace?.(/_/g, ' ') || 'N/A'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                                        {recipient?.year || 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <button
                                                            onClick={() => handleEditClick(recipient)}
                                                            className="text-teal-600 hover:text-teal-900"
                                                            disabled={!recipient?.id}
                                                            title="Edit"
                                                        >
                                                            <i className="fas fa-edit"></i>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteClick(recipient)}
                                                            className="ml-4 text-red-600 hover:text-red-900"
                                                            disabled={!recipient?.id}
                                                            title="Delete"
                                                        >
                                                            <i className="fas fa-trash-alt"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* Pagination */}
                            <Pagination
                                currentPage={pagination.page}
                                totalPages={pagination.totalPages}
                                onPageChange={(page) => setPagination(prev => ({ ...prev, page }))}
                            />
                        </div>
                    </div>
                </main>
            </div>

            {/* Recipient Modal */}
            <RecipientModal
                isOpen={isRecipientModalOpen}
                onClose={() => setIsRecipientModalOpen(false)}
                onSave={handleSaveRecipient}
                initialData={selectedRecipient}
                categories={categories}
            />

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Delete Recipient"
                message={`Are you sure you want to delete this recipient? This action cannot be undone.`}
                type="error"
                confirmText="Delete"
                showCancel={true}
            />

            {/* Import Modal */}
            <ImportPastRecipientsModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
                onSuccess={() => {
                    fetchRecipients();
                    fetchStatistics(); // Refresh statistics
                    // Modal handles its own closing after success
                }}
            />

            {/* Bulk Delete Confirmation Modal */}
            <Modal
                isOpen={isBulkDeleteModalOpen}
                onClose={() => setIsBulkDeleteModalOpen(false)}
                onConfirm={handleConfirmBulkDelete}
                title={selectedIds.length === 1 ? "Delete Recipient" : "Delete Multiple Recipients"}
                confirmText={selectedIds.length === 1 ? "Delete" : "Delete All"}
                cancelText="Cancel"
                showCancel={true}
                type="error"
            >
                <p className="text-sm text-slate-600">
                    Are you sure you want to delete <span className="font-semibold text-slate-900">{selectedIds.length}</span> recipient{selectedIds.length !== 1 ? 's' : ''}? This action cannot be undone.
                </p>
            </Modal>

            {/* Delete All Confirmation Modal */}
            <Modal
                isOpen={isDeleteAllModalOpen}
                onClose={() => setIsDeleteAllModalOpen(false)}
                onConfirm={handleConfirmDeleteAll}
                title="Delete All Past Recipients"
                confirmText="Delete All"
                cancelText="Cancel"
                showCancel={true}
                type="error"
            >
                <div className="text-sm text-slate-600 space-y-3">
                    <p className="font-semibold text-red-600">
                        ⚠️ WARNING: This action will permanently delete ALL past recipients from the database.
                    </p>
                    <p>
                        This includes all recipient data across all categories and years. This action cannot be undone.
                    </p>
                    <p>
                        Are you absolutely sure you want to proceed?
                    </p>
                </div>
            </Modal>

            {/* Floating Delete Button */}
            {selectedIds.length > 0 && (
                <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
                    <button
                        onClick={handleBulkDeleteClick}
                        className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-lg text-xs font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all hover:shadow-xl"
                    >
                        <i className="fas fa-trash-alt mr-2"></i>
                        Delete ({selectedIds.length} selected)
                    </button>
                </div>
            )}
        </div>
    );
};

export default PastRecipients;
