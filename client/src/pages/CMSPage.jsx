import React, { useState } from 'react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useAuth } from '../context/AuthContext';
import { CMSWorkspace } from '../components/CMSWorkspace';
import { AdminLoginModal } from '../components/AdminLoginModal';

export const CMSPage = () => {
  const { currentUser, logoutAdmin } = useAuth();
  const navigate = useNavigate();
  const params = useParams({ strict: false });
  const tab = params?.tab;
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (isLoggingOut) {
    return <div className="min-h-screen bg-[#FAF8F5]" />;
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#FAF8F5]">
        <AdminLoginModal
          isOpen={true}
          onClose={() => navigate({ to: '/' })}
          onSuccess={() => {}}
        />
      </div>
    );
  }

  return (
    <CMSWorkspace
      activeTab={tab || 'overview'}
      onSelectTab={(nextTab) => navigate({ to: '/cms/$tab', params: { tab: nextTab } })}
      onReturnToPublicSite={() => navigate({ to: '/' })}
      onLogout={() => {
        setIsLoggingOut(true);
        logoutAdmin();
        navigate({ to: '/', replace: true });
      }}
    />
  );
};
