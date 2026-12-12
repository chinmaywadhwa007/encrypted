import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCustomerAuth } from '../../context/CustomerAuthContext';
import { useStore } from '../../context/StoreContext';
import { useAuthTheme } from '../../components/auth/authTheme';
import { AuthSplitLayout } from '../../components/auth/AuthSplitLayout';
import { SignedInClientView, SignInForm } from '../../components/auth/AuthForms';

interface SignInLocationState {
  from?: string;
  email?: string;
}

export const SignInPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useCustomerAuth();
  const { showToast } = useStore();
  const { brandName } = useAuthTheme();
  const [showSignedIn, setShowSignedIn] = useState(isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) setShowSignedIn(false);
  }, [isAuthenticated]);

  const routeState = (location.state as SignInLocationState | null) ?? null;

  return (
    <AuthSplitLayout
      editorialImage="/images/hero-model.jpg"
      editorialAlt={`${brandName} Winter 2026 Editorial Coat`}
      editorialHeadline="Architectural tailoring for quieter winters."
      editorialStatement="Access saved wardrobe pieces, private archive releases, and tailored delivery preferences in one dedicated client space."
    >
      {showSignedIn && isAuthenticated ? (
        <SignedInClientView brandName={brandName} />
      ) : (
        <SignInForm
          brandName={brandName}
          prefillEmail={routeState?.email ?? ''}
          onSuccess={() => {
            showToast(`Welcome back to ${brandName}`);
            navigate(routeState?.from || '/', { replace: true });
          }}
        />
      )}
    </AuthSplitLayout>
  );
};
