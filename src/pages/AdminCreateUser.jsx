import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FileUpload from '../components/FileUpload';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { authService } from '../services/authService';

const AdminCreateUser = () => {
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        profileImage: null
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [profilePreview, setProfilePreview] = useState(null);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
        setSuccess('');
    };

    const handleFileSelect = (file) => {
        if (file) {
            setFormData({
                ...formData,
                profileImage: file
            });
            const objectUrl = URL.createObjectURL(file);
            setProfilePreview(objectUrl);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            // Validate
            if (!formData.name || !formData.email) {
                throw new Error("Name and Email are required");
            }

            // Call service
            await authService.inviteUser(formData);

            setSuccess(`Invitation sent to ${formData.email} successfully!`);
            // Reset form
            setFormData({ name: '', email: '', profileImage: null });
            setProfilePreview(null);
        } catch (err) {
            setError(err.message || 'Failed to create user');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex h-screen text-slate-700 bg-slate-50">
            <Sidebar sidebarOpen={sidebarOpen} />

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50">
                    <div className="max-w-3xl mx-auto">
                        {/* Header */}
                        <div className="mb-8">
                            <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
                            <p className="text-slate-500 mt-1">Invite a new user to the platform.</p>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="p-6 border-b border-slate-100 bg-white">
                                <h2 className="text-lg font-semibold text-slate-800">Invite New User</h2>
                            </div>

                            <div className="p-6">
                                {error && (
                                    <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded text-red-700 text-sm flex items-center">
                                        <i className="fas fa-exclamation-circle text-red-500 mr-3"></i>
                                        {error}
                                    </div>
                                )}

                                {success && (
                                    <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded text-green-700 text-sm flex items-center">
                                        <i className="fas fa-check-circle text-green-500 mr-3"></i>
                                        {success}
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Left Column: Inputs */}
                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="name">
                                                    Full Name <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    id="name"
                                                    name="name"
                                                    value={formData.name}
                                                    onChange={handleChange}
                                                    placeholder="e.g. John Doe"
                                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="email">
                                                    Email Address <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="email"
                                                    id="email"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    placeholder="e.g. john@example.com"
                                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        {/* Right Colum: Image Upload */}
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                                Profile Image
                                            </label>

                                            {profilePreview ? (
                                                <div className="relative mb-4 text-center">
                                                    <div className="w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-white shadow-md relative">
                                                        <img
                                                            src={profilePreview}
                                                            alt="Preview"
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setProfilePreview(null);
                                                            setFormData({ ...formData, profileImage: null });
                                                        }}
                                                        className="mt-3 text-red-500 text-sm hover:text-red-700 font-medium"
                                                    >
                                                        Remove Image
                                                    </button>
                                                </div>
                                            ) : (
                                                <FileUpload
                                                    onFileSelect={handleFileSelect}
                                                    maxSize={5}
                                                    accept="image/png, image/jpeg, image/jpg"
                                                />
                                            )}
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-slate-100 flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center"
                                        >
                                            {isLoading ? (
                                                <>
                                                    <i className="fas fa-spinner fa-spin mr-2"></i>
                                                    Sending Invitation...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="fas fa-paper-plane mr-2"></i>
                                                    Send Invitation
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminCreateUser;
