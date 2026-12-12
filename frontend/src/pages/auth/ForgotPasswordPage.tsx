import React from 'react';
import { useAuthTheme } from '../../components/auth/authTheme';
import { AuthSplitLayout } from '../../components/auth/AuthSplitLayout';
import { ForgotPasswordForm } from '../../components/auth/AuthForms';

export const ForgotPasswordPage: React.FC = () => {
  const { brandName } = useAuthTheme();

  return (
    <AuthSplitLayout
      editorialImage="/images/cat-women.jpg"
      editorialAlt={`${brandName} Winter Tailored Wool Overcoat`}
      editorialEyebrow="PRIVATE CLIENT CONCIERGE"
      editorialHeadline="Effortless access, restored with care."
      editorialStatement="Regain access to your saved wardrobe, order history, and private Winter 2026 privileges in moments."
    >
      <ForgotPasswordForm />
    </AuthSplitLayout>
  );
};
