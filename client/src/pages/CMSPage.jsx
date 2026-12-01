import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCMS } from '../context/CMSContext';
import { CMSWorkspace } from '../components/CMSWorkspace';
import { AdminLoginModal } from '../components/AdminLoginModal';

export const CMSPage = () => {
  const { currentUser, logoutAdmin } = useCMS();
  const navigate = useNavigate();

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
      onReturnToPublicSite={() => navigate('/')}
      onLogout={() => {
        logoutAdmin();
        navigate('/');
      }}
    />
  );
};
