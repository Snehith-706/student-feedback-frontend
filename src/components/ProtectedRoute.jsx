import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthProvider.jsx';

export function ProtectedRoute({ requiredRole, children }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  const normalizedRole = role?.toLowerCase().replace('role_', '');
  if (requiredRole && normalizedRole !== requiredRole.toLowerCase()) {
    return <Navigate to="/" replace />;
  }

  return children;
}

