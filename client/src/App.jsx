import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'sonner';
import { useCMS } from './context/CMSContext';
import { useSiteConfig } from './context/SiteConfigContext';
import { AppRoutes } from './routes/AppRoutes';
import { getPageForPath, getPathForPage, PAGE_PATHS } from './routes/routeConfig';
import { OperatorModal } from './components/OperatorModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { PageLoader } from './components/PageLoader';

export function App() {
  const { currentUser } = useCMS();
  const { siteConfig } = useSiteConfig();
  const location = useLocation();
  const navigate = useNavigate();

  const [isPageLoading, setIsPageLoading] = useState(() => siteConfig?.branding?.loaderEnabled !== false);
  const [selectedOperator, setSelectedOperator] = useState(null);
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState(false);

  const currentPage = getPageForPath(location.pathname);

  const navigateTo = (page) => {
    navigate(getPathForPage(page));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdminCMS = () => {
    if (currentUser) {
      navigate(PAGE_PATHS.cms);
    } else {
      setIsAdminLoginModalOpen(true);
    }
  };

  return (
    <>
      {isPageLoading && <PageLoader onLoaded={() => setIsPageLoading(false)} />}

      <AppRoutes
        currentPage={currentPage}
        onNavigate={navigateTo}
        onOpenAdminCMS={handleOpenAdminCMS}
        onSelectOperator={setSelectedOperator}
      />

      <OperatorModal
        operator={selectedOperator}
        onClose={() => setSelectedOperator(null)}
      />

      <AdminLoginModal
        isOpen={isAdminLoginModalOpen}
        onClose={() => setIsAdminLoginModalOpen(false)}
        onSuccess={() => {
          setIsAdminLoginModalOpen(false);
          navigate(PAGE_PATHS.cms);
        }}
      />

      <div onClick={() => toast.dismiss()}>
        <Toaster
          position="bottom-center"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#142B1D',
              color: '#FFFFFF',
              border: '1px solid #D4A373',
              borderRadius: '16px',
              padding: '14px 18px',
              fontSize: '13px',
              fontWeight: '500',
              cursor: 'pointer',
              boxShadow: '0 18px 40px rgba(20, 43, 29, 0.35)'
            }
          }}
        />
      </div>
    </>
  );
}
