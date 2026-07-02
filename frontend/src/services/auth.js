// Authentication service for handling user authentication
import api from './api';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

// Set auth token for all API requests
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    delete api.defaults.headers.common['Authorization'];
    localStorage.removeItem(TOKEN_KEY);
  }
};

// Get stored token
export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

// Get stored user data
export const getUser = () => {
  const userData = localStorage.getItem(USER_KEY);
  return userData ? JSON.parse(userData) : null;
};

// Store user data
export const setUser = (user) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

// Clear all auth data
export const clearAuthData = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  delete api.defaults.headers.common['Authorization'];
};

// Login user
export const login = async (email, password) => {
  try {
    const response = await api.post('/auth/login', { email, password });
    const { token, user } = response.data;
    
    setAuthToken(token);
    setUser(user);
    
    return { success: true, user };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || 'Login failed'
    };
  }
};

// Register user
export const register = async (userData) => {
  try {
    const response = await api.post('/auth/register', userData);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || 'Registration failed'
    };
  }
};

// Logout user
export const logout = () => {
  clearAuthData();
};

// Check if user is authenticated
export const isAuthenticated = () => {
  const token = getToken();
  return !!token;
};

// Check if user has specific role
export const hasRole = (requiredRole) => {
  const user = getUser();
  if (!user) return false;
  return user.role === requiredRole;
};

// Get user role
export const getUserRole = () => {
  const user = getUser();
  return user?.role || null;
};

// Check if user is admin
export const isAdmin = () => {
  return hasRole('admin');
};

// Check if user is normal user
export const isUser = () => {
  return hasRole('user');
};

// Check if user is store owner
export const isOwner = () => {
  return hasRole('owner');
};

// Get dashboard route based on role
export const getDashboardRoute = () => {
  const role = getUserRole();
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'user':
      return '/user/dashboard';
    case 'owner':
      return '/owner/dashboard';
    default:
      return '/login';
  }
};

// Get user profile
export const getProfile = async () => {
  try {
    const response = await api.get('/auth/profile');
    return { success: true, user: response.data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || 'Failed to get profile'
    };
  }
};

// Update user profile
export const updateProfile = async (userData) => {
  try {
    const response = await api.put('/auth/profile', userData);
    // Update stored user data
    const user = getUser();
    if (user) {
      setUser({ ...user, ...response.data });
    }
    return { success: true, user: response.data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || 'Failed to update profile'
    };
  }
};

// Change password
export const changePassword = async (currentPassword, newPassword) => {
  try {
    const response = await api.put('/user/change-password', {
      currentPassword,
      newPassword
    });
    return { success: true, message: response.data.message };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || 'Failed to change password'
    };
  }
};

// Refresh token
export const refreshToken = async () => {
  try {
    const response = await api.post('/auth/refresh-token');
    const { token } = response.data;
    setAuthToken(token);
    return { success: true };
  } catch (error) {
    clearAuthData();
    return {
      success: false,
      error: 'Session expired. Please login again.'
    };
  }
};

// Initialize auth - should be called when app starts
export const initAuth = () => {
  const token = getToken();
  const user = getUser();
  
  if (token && user) {
    setAuthToken(token);
    return { authenticated: true, user };
  }
  
  clearAuthData();
  return { authenticated: false, user: null };
};

// Password validation helper
export const validatePassword = (password) => {
  const errors = [];
  
  if (password.length < 8 || password.length > 16) {
    errors.push('Password must be between 8 and 16 characters');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[!@#$%^&*]/.test(password)) {
    errors.push('Password must contain at least one special character (!@#$%^&*)');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Email validation helper
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Name validation helper
export const validateName = (name) => {
  return name.length >= 20 && name.length <= 60;
};

// Address validation helper
export const validateAddress = (address) => {
  return address.length <= 400;
};