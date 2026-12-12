import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCustomerAuth } from '../../context/CustomerAuthContext';
import { useStore } from '../../context/StoreContext';
import { useAuthTheme } from '../../components/auth/authTheme';
import { AuthSplitLayout } from '../../components/auth/AuthSplitLayout';
import { RegisterForm, SignedInClientView } from '../../components/auth/AuthForms';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useCustomerAuth();
  const { showToast } = useStore();
  const { brandName } = useAuthTheme();
  const [showSignedIn, setShowSignedIn] = useState(isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) setShowSignedIn(false);
  }, [isAuthenticated]);

  return (
    <AuthSplitLayout
      editorialImage="/images/lookbook-duo.jpg"
      editorialAlt={`${brandName} Winter 2026 Private Client Lookbook`}
      editorialEyebrow="PRIVATE CLIENT MEMBERSHIP"
      editorialHeadline="Curated silhouettes, tailored to your world."
      editorialStatement="Receive early invitations to seasonal wool and cashmere edits, complimentary express courier dispatch, and seamless order tracking."
    >
      {showSignedIn && isAuthenticated ? (
        <SignedInClientView brandName={brandName} />
      ) : (
        <RegisterForm
          brandName={brandName}
          onSuccess={() => {
            showToast(`Welcome to ${brandName} Private Client`);
            navigate('/account', { replace: true });
          }}
        />
      )}
    </AuthSplitLayout>
  );
};
