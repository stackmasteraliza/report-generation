import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../components/Header";
import Sidebar from "../../../components/Sidebar";
import Modal from "../../../components/Modal";
import useModal from "../../../hooks/useModal";
import { getUsers, deleteUser, createUser, updateUser } from "../../../services/userService";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { useSelector } from 'react-redux';
import Skeleton from "../../../components/skeletons/Skeleton";
import { toast } from "sonner";

const UserModal = ({ isOpen, onClose, onSave, user = null }) => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "ADMIN"
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || "",
                email: user.email || "",
                password: "", // Don't populate password
                role: user.role || "ADMIN"
            });
        } else {
            setFormData({
                name: "",
                email: "",
                password: "",
                role: "ADMIN"
            });
        }
        setError("");
        setShowPassword(false);
    }, [user, isOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            await onSave(user ? { ...formData, id: user.id } : formData);
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to save user");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                    <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
                </div>
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full relative z-[101]">
                    <form onSubmit={handleSubmit} autoComplete="off">
                        <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                                {user ? "Edit User" : "Create New User"}
                            </h3>

                            {error && (
                                <div className="mb-4 p-2 bg-red-50 text-red-700 rounded text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Name</label>
                                    <input
                                        type="text"
                                        required
                                        autoComplete="off"
                                        placeholder="Enter full name"
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Email</label>
                                    <input
                                        type="email"
                                        required
                                        autoComplete="off"
                                        placeholder="Enter email address"
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        Password {user && <span className="text-gray-500 font-normal">(Leave blank to keep current)</span>}
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            required={!user}
                                            autoComplete="new-password"
                                            placeholder={user ? "Leave blank to keep current password" : "Enter password"}
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 pr-10 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                        >
                                            <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                        </button>
                                    </div>
                                </div>

                            </div>
                        </div>
                        <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-teal-600 text-base font-medium text-white hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                            >
                                {loading ? "Saving..." : "Save"}
                            </button>
                            <button
                                type="button"
                                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                                onClick={onClose}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

const UserManagement = () => {
    const navigate = useNavigate();
    const { role } = useSelector((state) => state.auth);
    const { isOpen, modalConfig, showModal, hideModal } = useModal();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    useEffect(() => {
        // Redirect if not SUPERADMIN
        if (role && role !== 'SUPERADMIN') {
            navigate('/dashboard');
        }
    }, [role, navigate]);

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const data = await getUsers();

            if (data.users && Array.isArray(data.users)) {
                setUsers(data.users);
            } else if (Array.isArray(data)) {
                setUsers(data);
            } else {
                setUsers([]);
                setError("Invalid data format received");
            }
        } catch (err) {
            setError("Failed to load users.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (user) => {
        showModal({
            title: "Delete User",
            message: `Are you sure you want to delete this user? This action cannot be undone.`,
            type: "error",
            showCancel: true,
            confirmText: "Delete",
            onConfirm: async () => {
                try {
                    await deleteUser(user.id);
                    toast.success('User deleted successfully', {
                        description: `User has been removed`,
                        duration: 3000,
                    });
                    loadUsers();
                } catch (err) {
                    toast.error('Failed to delete user', {
                        description: err.response?.data?.message || err.message || 'Please try again',
                        duration: 4000,
                    });
                }
            },
        });
    };

    const handleSaveUser = async (userData) => {
        try {
            if (userData.id) {
                await updateUser(userData.id, userData);
                toast.success('User updated successfully', {
                    description: `${userData.name} has been updated`,
                    duration: 3000,
                });
            } else {
                await createUser(userData);
                toast.success('User created successfully', {
                    description: `${userData.name} has been added`,
                    duration: 3000,
                });
            }
            loadUsers();
        } catch (err) {
            toast.error('Failed to save user', {
                description: err.response?.data?.message || err.message || 'Please try again',
                duration: 4000,
            });
            throw err; // Re-throw to let the modal handle it
        }
    };

    const openCreateModal = () => {
        setEditingUser(null);
        setIsFormOpen(true);
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setIsFormOpen(true);
    };

    return (
        <div className="flex h-screen text-slate-700 bg-slate-50">
            <Sidebar sidebarOpen={sidebarOpen} />

            <div className="flex-1 flex flex-col overflow-hidden">
                <Header setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />

                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50">
                    <div className="max-w-7xl mx-auto">
                        <div className="mb-6 flex justify-between items-center">
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
                                <p className="text-sm text-slate-500 mt-1">Manage system access and roles</p>
                            </div>
                            <button
                                onClick={openCreateModal}
                                className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                            >
                                <i className="fa-solid fa-plus mr-2"></i>
                                Add User
                            </button>
                        </div>

                        {error && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                                {error}
                            </div>
                        )}

                        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-slate-50 border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</th>
                                            <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                                            <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                                            <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {loading ? (
                                            [...Array(5)].map((_, index) => (
                                                <tr key={index} className="hover:bg-slate-50 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <Skeleton className="h-4 w-32" />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <Skeleton className="h-4 w-48" />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <Skeleton className="h-5 w-24 rounded-full" />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <Skeleton className="h-5 w-16 rounded-full" />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <div className="flex justify-end space-x-4">
                                                            <Skeleton className="h-5 w-5" />
                                                            <Skeleton className="h-5 w-5" />
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : users.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                                                    No users found.
                                                </td>
                                            </tr>
                                        ) : (
                                            users.map((user) => (
                                                <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="font-medium text-slate-900">{user.name}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-slate-600">{user.email}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'SUPERADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                                                            }`}>
                                                            {user.role}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                            Active
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <button
                                                            onClick={() => openEditModal(user)}
                                                            className="text-teal-600 hover:text-teal-900 mr-4"
                                                            title="Edit User"
                                                        >
                                                            <i className="fa-solid fa-pen-to-square text-lg"></i>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(user)}
                                                            className="text-red-600 hover:text-red-900"
                                                            title="Delete User"
                                                        >
                                                            <i className="fa-solid fa-trash text-lg"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            <UserModal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                onSave={handleSaveUser}
                user={editingUser}
            />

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
        </div>
    );
};

export default UserManagement;
