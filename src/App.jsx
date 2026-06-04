import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store/store";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import WinnersList from "./pages/winners/WinnersList";
import AddWinner from "./pages/winners/AddWinner";
import PDFTest from "./pages/PDFTest";
import PDFCreate from "./pages/PDFCreate";
import AdminCreateUser from "./pages/AdminCreateUser";
import AccountClaim from "./pages/AccountClaim";
import PastRecipients from "./pages/PastRecipients";
import CreatePastRecipient from "./pages/CreatePastRecipient";
import UserManagement from "./pages/admin/users/UserManagement";
import ProtectedRoute from "./components/ProtectedRoute";
import { Toaster } from "sonner";
import "./App.css";

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Toaster richColors position="top-right" duration={4000} />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/winners"
            element={
              <ProtectedRoute>
                <WinnersList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/winners/new"
            element={
              <ProtectedRoute>
                <AddWinner />
              </ProtectedRoute>
            }
          />
          <Route
            path="/winners/edit/:id"
            element={
              <ProtectedRoute>
                <AddWinner />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pdf-test"
            element={
              <ProtectedRoute>
                <PDFTest />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-pdf"
            element={
              <ProtectedRoute>
                <PDFCreate />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/create-user"
            element={
              <ProtectedRoute>
                <AdminCreateUser />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute>
                <UserManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/past-recipients"
            element={
              <ProtectedRoute>
                <PastRecipients />
              </ProtectedRoute>
            }
          />
          <Route
            path="/past-recipients/create"
            element={
              <ProtectedRoute>
                <CreatePastRecipient />
              </ProtectedRoute>
            }
          />
          <Route
            path="/past-recipients/edit/:id"
            element={
              <ProtectedRoute>
                <CreatePastRecipient />
              </ProtectedRoute>
            }
          />
          <Route path="/claim-account" element={<AccountClaim />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;
