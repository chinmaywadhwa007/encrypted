import React, { useEffect, useState } from 'react';
import { useAuthTheme } from '../../components/auth/authTheme';
import { useCustomerAuth } from '../../context/CustomerAuthContext';
import { useStore } from '../../context/StoreContext';
import { AuthSplitLayout } from '../../components/auth/AuthSplitLayout';
import { SignedInClientView, SignInForm } from '../../components/auth/AuthForms';

export const AccountPage: React.FC = () => {
  const { isAuthenticated } = useCustomerAuth();
  const { showToast } = useStore();
  const { brandName } = useAuthTheme();
  const [showSignedIn, setShowSignedIn] = useState(isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) setShowSignedIn(false);
  }, [isAuthenticated]);

  return (
    <AuthSplitLayout
      editorialImage="/images/cat-men.jpg"
      editorialAlt={`${brandName} Men's Winter Tailoring`}
      editorialEyebrow="PRIVATE CLIENT PROFILE"
      editorialHeadline="Your wardrobe, thoughtfully organized."
      editorialStatement="Manage your private membership, track active deliveries, and enjoy complimentary express shipping across India."
    >
      {showSignedIn && isAuthenticated ? (
        <SignedInClientView brandName={brandName} />
      ) : (
        <SignInForm
          brandName={brandName}
          onSuccess={() => {
            showToast(`Signed in to ${brandName} Private Client`);
            setShowSignedIn(true);
          }}
        />
      )}
    </AuthSplitLayout>
  );
};
