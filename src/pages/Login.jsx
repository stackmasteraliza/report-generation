import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { login, clearError } from "../store/slices/authSlice";
import { toast } from "sonner";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "../index.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error, isAuthenticated } = useSelector(
    (state) => state.auth,
  );

  useEffect(() => {
    if (isAuthenticated) {
      toast.success("Login successful! Welcome back.", {
        description: "Redirecting to dashboard...",
      });
      // Small delay to show the toast before navigation
      setTimeout(() => {
        navigate("/dashboard");
      }, 500);
    }
  }, [isAuthenticated, navigate]);

  // Show toast for errors
  useEffect(() => {
    if (error) {
      toast.error("Login Failed", {
        description: error,
      });
    }
  }, [error]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Clear any previous errors before attempting login
    dispatch(clearError());
    dispatch(login({ email, password }));
  };

  // Clear error when user starts typing
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (error) {
      dispatch(clearError());
    }
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (error) {
      dispatch(clearError());
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 bg-[url('https://images.unsplash.com/photo-1497294815431-9365093b7331?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1950&q=80')] bg-cover bg-center px-3 py-6 sm:px-4 sm:py-10">
      <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"></div>

      <div className="relative w-full max-w-md bg-white/95 backdrop-blur-xl rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden transform transition-all hover:scale-[1.01] duration-300">
        {/* Decorative Header */}
        <div className="bg-gradient-to-r from-teal-600 to-teal-500 p-6 sm:p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-white/10 transform -skew-y-6 origin-top-right"></div>
          <div className="relative z-10">
            <div className="h-14 w-14 sm:h-16 sm:w-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 backdrop-blur-sm">
              <i className="fas fa-trophy text-xl sm:text-2xl text-white"></i>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Welcome Back
            </h2>
            <p className="mt-2 text-teal-100 text-sm font-medium">
              Sign in to manage your trophies
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-8 pt-7 sm:pt-10">
          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg animate-fade-in flex items-start">
              <i className="fas fa-exclamation-circle text-red-500 mt-0.5 mr-3 flex-shrink-0"></i>
              <p className="text-red-700 text-sm font-medium leading-tight">
                {error}
              </p>
            </div>
          )}

          <form className="space-y-5 sm:space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-5">
              <div className="relative group">
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1"
                >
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
                    onChange={handleEmailChange}
                  />
                  {email && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      {/* Basic validation indicator could go here */}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative group">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1"
                >
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <i className="fas fa-lock text-gray-400 group-focus-within:text-teal-500 transition-colors"></i>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    className="block w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all duration-200 bg-gray-50/50 hover:bg-white"
                    placeholder="Enter your password"
                    value={password}
                    onChange={handlePasswordChange}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors focus:outline-none"
                  >
                    <i
                      className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
                    ></i>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1 sm:pt-2">
              <div className="flex items-center">
                {/* <input
                  id="remember_me"
                  name="remember_me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded cursor-pointer transition-colors"
                /> */}
                {/* <label
                  htmlFor="remember_me"
                  className="ml-2 block text-sm text-gray-600 cursor-pointer select-none"
                >
                  Remember me
                </label> */}
              </div>

              <div className="text-sm">
                <Link
                  to="/forgot-password"
                  className="font-medium text-teal-600 hover:text-teal-500 transition-colors relative after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-teal-500 after:transition-all hover:after:w-full"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 sm:py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transform transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <i className="fas fa-circle-notch fa-spin mr-2"></i>
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                {/* <span className="px-3 bg-white text-gray-500 font-medium">
                  New to the platform?
                </span> */}
              </div>
            </div>

            {/* <div className="text-center pb-2">
              <Link
                to="/register"
                className="inline-flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm font-semibold text-gray-600 hover:border-teal-500 hover:text-teal-600 bg-transparent hover:bg-teal-50 transition-all duration-200"
              >
                Create an Account
              </Link>
            </div> */}
          </form>
        </div>
      </div>

      {/* Simple footer - hidden on mobile */}
      <div className="absolute bottom-4 text-center text-white/60 text-xs hidden sm:block">
        &copy; {new Date().getFullYear()} Winner Trophy. All rights reserved.
      </div>
    </div>
  );
};

export default Login;
