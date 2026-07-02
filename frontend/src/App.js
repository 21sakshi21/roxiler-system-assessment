import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Navbar from './components/common/Navbar';
import Login from './components/auth/Login';
import Register from './components/auth/Register';

// Admin Components
import AdminDashboard from './components/admin/AdminDashboard';
import AddUser from './components/admin/AddUser';
import UserList from './components/admin/UserList';
import StoreList from './components/admin/StoreList';

// User Components
import UserDashboard from './components/user/UserDashboard';
import ChangePassword from './components/user/ChangePassword';

// Owner Components
import OwnerDashboard from './components/storeowner/OwnerDashboard';
import OwnerChangePassword from './components/storeowner/ChangePassword';

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error: error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container mt-5">
          <div className="alert alert-danger">
            <h4>Something went wrong</h4>
            <p>{this.state.error?.toString()}</p>
            <button 
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <div className="App">
            <Navbar />
            <div className="container mt-4">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Protected Routes */}
                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/users/add" element={<AddUser />} />
                  <Route path="/admin/users" element={<UserList />} />
                  <Route path="/admin/stores" element={<StoreList />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['user']} />}>
                  <Route path="/user/dashboard" element={<UserDashboard />} />
                  <Route path="/user/change-password" element={<ChangePassword />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['owner']} />}>
                  <Route path="/owner/dashboard" element={<OwnerDashboard />} />
                  <Route path="/owner/change-password" element={<OwnerChangePassword />} />
                </Route>

                <Route path="/" element={<Navigate to="/login" />} />
              </Routes>
            </div>
            <ToastContainer position="top-right" autoClose={3000} />
          </div>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;