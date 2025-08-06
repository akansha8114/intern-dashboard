import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authService } from '../services/authService';
import { useLocalStorage } from '../hooks/useLocalStorage';

// Initial state
const initialState = {
  user: null,
  token: null,
  loading: true,
  error: null
};

// Action types
const ACTION_TYPES = {
  SET_LOADING: 'SET_LOADING',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_ERROR: 'LOGIN_ERROR',
  REGISTER_SUCCESS: 'REGISTER_SUCCESS',
  REGISTER_ERROR: 'REGISTER_ERROR',
  LOGOUT: 'LOGOUT',
  UPDATE_USER: 'UPDATE_USER',
  CLEAR_ERROR: 'CLEAR_ERROR'
};

// Reducer function
const authReducer = (state, action) => {
  switch (action.type) {
    case ACTION_TYPES.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };

    case ACTION_TYPES.LOGIN_SUCCESS:
    case ACTION_TYPES.REGISTER_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        loading: false,
        error: null
      };

    case ACTION_TYPES.LOGIN_ERROR:
    case ACTION_TYPES.REGISTER_ERROR:
      return {
        ...state,
        user: null,
        token: null,
        loading: false,
        error: action.payload
      };

    case ACTION_TYPES.LOGOUT:
      return {
        ...state,
        user: null,
        token: null,
        loading: false,
        error: null
      };

    case ACTION_TYPES.UPDATE_USER:
      return {
        ...state,
        user: {
          ...state.user,
          ...action.payload
        }
      };

    case ACTION_TYPES.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };

    default:
      return state;
  }
};

// Create context
const AuthContext = createContext();

// AuthProvider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const [storedToken, setStoredToken] = useLocalStorage('token', null);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        if (storedToken) {
          // Set token in axios headers
          authService.setAuthToken(storedToken);
          
          // Verify token and get user data
          const response = await authService.getMe();
          
          if (response.success) {
            dispatch({
              type: ACTION_TYPES.LOGIN_SUCCESS,
              payload: {
                user: response.data.user,
                token: storedToken
              }
            });
          } else {
            // Token is invalid, remove it
            setStoredToken(null);
            authService.removeAuthToken();
            dispatch({ type: ACTION_TYPES.SET_LOADING, payload: false });
          }
        } else {
          dispatch({ type: ACTION_TYPES.SET_LOADING, payload: false });
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        setStoredToken(null);
        authService.removeAuthToken();
        dispatch({ type: ACTION_TYPES.SET_LOADING, payload: false });
      }
    };

    initializeAuth();
  }, [storedToken, setStoredToken]);

  // Login function
  const login = async (credentials) => {
    try {
      dispatch({ type: ACTION_TYPES.SET_LOADING, payload: true });
      
      const response = await authService.login(credentials);
      
      if (response.success) {
        const { user, token } = response.data;
        
        // Store token
        setStoredToken(token);
        authService.setAuthToken(token);
        
        dispatch({
          type: ACTION_TYPES.LOGIN_SUCCESS,
          payload: { user, token }
        });
        
        return { success: true };
      } else {
        dispatch({
          type: ACTION_TYPES.LOGIN_ERROR,
          payload: response.message || 'Login failed'
        });
        
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Network error';
      
      dispatch({
        type: ACTION_TYPES.LOGIN_ERROR,
        payload: errorMessage
      });
      
      return { success: false, message: errorMessage };
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      dispatch({ type: ACTION_TYPES.SET_LOADING, payload: true });
      
      const response = await authService.register(userData);
      
      if (response.success) {
        const { user, token } = response.data;
        
        // Store token
        setStoredToken(token);
        authService.setAuthToken(token);
        
        dispatch({
          type: ACTION_TYPES.REGISTER_SUCCESS,
          payload: { user, token }
        });
        
        return { success: true };
      } else {
        dispatch({
          type: ACTION_TYPES.REGISTER_ERROR,
          payload: response.message || 'Registration failed'
        });
        
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Network error';
      
      dispatch({
        type: ACTION_TYPES.REGISTER_ERROR,
        payload: errorMessage
      });
      
      return { success: false, message: errorMessage };
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Call logout API
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage and state regardless of API call result
      setStoredToken(null);
      authService.removeAuthToken();
      
      dispatch({ type: ACTION_TYPES.LOGOUT });
    }
  };

  // Update user function
  const updateUser = (userData) => {
    dispatch({
      type: ACTION_TYPES.UPDATE_USER,
      payload: userData
    });
  };

  // Clear error function
  const clearError = () => {
    dispatch({ type: ACTION_TYPES.CLEAR_ERROR });
  };

  // Refresh user data
  const refreshUser = async () => {
    try {
      if (state.token) {
        const response = await authService.getMe();
        
        if (response.success) {
          updateUser(response.data.user);
        }
      }
    } catch (error) {
      console.error('Refresh user error:', error);
    }
  };

  // Context value
  const value = {
    user: state.user,
    token: state.token,
    loading: state.loading,
    error: state.error,
    login,
    register,
    logout,
    updateUser,
    clearError,
    refreshUser,
    isAuthenticated: !!state.user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuthContext = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  
  return context;
};

export default AuthContext;