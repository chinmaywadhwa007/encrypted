import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useCustomerAuth } from '../../context/CustomerAuthContext';

interface ProtectedCustomerRouteProps {
  children: React.ReactNode;
}

/**
 * Protects all customer account routes (`/account` and sub-sections).
 * Unauthenticated visitors are redirected to `/login` with the original
 * destination preserved in location state for seamless post-login return.
 */
export const ProtectedCustomerRoute: React.FC<ProtectedCustomerRouteProps> = ({ children }) => {
  const { isAuthenticated } = useCustomerAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
};
