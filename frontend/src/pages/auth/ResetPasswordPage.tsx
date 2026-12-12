import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthTheme } from '../../components/auth/authTheme';
import { AuthSplitLayout } from '../../components/auth/AuthSplitLayout';
import { ResetPasswordForm } from '../../components/auth/AuthForms';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { brandName } = useAuthTheme();

  const token = searchParams.get('token');

  return (
    <AuthSplitLayout
      editorialImage="/images/campaign-banner.jpg"
      editorialAlt={`${brandName} Winter 2026 Campaign Atelier`}
      editorialEyebrow="ACCOUNT SECURITY"
      editorialHeadline="Refined protection for your client account."
      editorialStatement="Choose a fresh, strong password to safeguard your private wardrobe selections and express delivery details."
    >
      <ResetPasswordForm
        token={token}
        onGoToSignIn={(email) =>
          navigate('/login', {
            replace: true,
            state: email ? { email } : undefined,
          })
        }
        onRequestNewLink={() => navigate('/forgot-password')}
      />
    </AuthSplitLayout>
  );
};
