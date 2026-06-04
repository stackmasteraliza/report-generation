import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../services/authService';
import '@fortawesome/fontawesome-free/css/all.min.css';
import '../index.css';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await authService.forgotPassword(email);
      setMessage(response.message);
      setEmail('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 bg-[url('https://images.unsplash.com/photo-1497294815431-9365093b7331?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1950&q=80')] bg-cover bg-center">
      <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"></div>

      <div className="relative w-full max-w-md bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden transform transition-all hover:scale-[1.01] duration-300 mx-4">
        {/* Decorative Header */}
        <div className="bg-gradient-to-r from-teal-600 to-teal-500 p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-white/10 transform -skew-y-6 origin-top-right"></div>
          <div className="relative z-10">
            <div className="h-16 w-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
              <i className="fas fa-lock text-2xl text-white"></i>
            </div>
            <h2 className="text-3xl font-bold text-white tracking-tight">
              Forgot Password?
            </h2>
            <p className="mt-2 text-teal-100 text-sm font-medium">
              Enter your email to reset your password
            </p>
          </div>
        </div>

        <div className="p-8 pt-10">
          {message && (
            <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-r-lg animate-fade-in flex items-start">
              <i className="fas fa-check-circle text-green-500 mt-0.5 mr-3 flex-shrink-0"></i>
              <p className="text-green-700 text-sm font-medium leading-tight">{message}</p>
            </div>
          )}

          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg animate-fade-in flex items-start">
              <i className="fas fa-exclamation-circle text-red-500 mt-0.5 mr-3 flex-shrink-0"></i>
              <p className="text-red-700 text-sm font-medium leading-tight">{error}</p>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-5">
              <div className="relative group">
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <i className="fas fa-envelope text-gray-400 group-focus-within:text-teal-500 transition-colors"></i>
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="block w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all duration-200 bg-gray-50/50 hover:bg-white"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transform transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <i className="fas fa-circle-notch fa-spin mr-2"></i>
                  Sending Link...
                </>
              ) : (
                'Send Reset Link'
              )}
            </button>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="inline-flex items-center text-sm font-semibold text-gray-600 hover:text-teal-600 transition-colors duration-200"
              >
                <i className="fas fa-arrow-left mr-2 text-xs"></i>
                Back to Login
              </Link>
            </div>
          </form>
        </div>
      </div>

      {/* Simple footer */}
      <div className="absolute bottom-4 text-center text-white/60 text-xs">
        &copy; {new Date().getFullYear()} Winner Trophy. All rights reserved.
      </div>
    </div>
  );
};

export default ForgotPassword;
