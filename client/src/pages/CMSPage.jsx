import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCMS } from '../context/CMSContext';
import { CMSWorkspace } from '../components/CMSWorkspace';
import { AdminLoginModal } from '../components/AdminLoginModal';

export const CMSPage = () => {
  const { currentUser, logoutAdmin } = useCMS();
  const navigate = useNavigate();
  const { tab } = useParams();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (isLoggingOut) {
    return <div className="min-h-screen bg-[#FAF8F5]" />;
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#FAF8F5]">
        <AdminLoginModal
          isOpen={true}
          onClose={() => navigate('/')}
          onSuccess={() => {}}
        />
      </div>
    );
  }

  return (
    <CMSWorkspace
      activeTab={tab || 'overview'}
      onSelectTab={(nextTab) => navigate(`/cms/${nextTab}`)}
      onReturnToPublicSite={() => navigate('/')}
      onLogout={() => {
        setIsLoggingOut(true);
        logoutAdmin();
        navigate('/', { replace: true });
      }}
    />
  );
};
