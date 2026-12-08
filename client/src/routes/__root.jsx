import React, { createContext, useContext, useState } from 'react';
import { createRootRoute, Outlet, useNavigate } from '@tanstack/react-router';
import { Toaster, toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { OperatorModal } from '../components/OperatorModal';
import { AdminLoginModal } from '../components/AdminLoginModal';
import { PageLoader } from '../components/PageLoader';

const AppModalContext = createContext({
  handleOpenAdminCMS: () => {},
  setSelectedOperator: () => {}
});

export const useAppModals = () => useContext(AppModalContext);

function RootComponent() {
  const { currentUser } = useAuth();
  const { siteConfig } = useSiteConfig();
  const navigate = useNavigate();

  const [isPageLoading, setIsPageLoading] = useState(() => siteConfig?.branding?.loaderEnabled !== false);
  const [selectedOperator, setSelectedOperator] = useState(null);
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState(false);

  const handleOpenAdminCMS = () => {
    if (currentUser) {
      navigate({ to: '/cms/$tab', params: { tab: 'overview' } });
    } else {
      setIsAdminLoginModalOpen(true);
    }
  };

  return (
    <AppModalContext.Provider value={{ handleOpenAdminCMS, setSelectedOperator }}>
      {isPageLoading && <PageLoader onLoaded={() => setIsPageLoading(false)} />}

      <Outlet />

      <OperatorModal
        operator={selectedOperator}
        onClose={() => setSelectedOperator(null)}
      />

      <AdminLoginModal
        isOpen={isAdminLoginModalOpen}
        onClose={() => setIsAdminLoginModalOpen(false)}
        onSuccess={() => {
          setIsAdminLoginModalOpen(false);
          navigate({ to: '/cms/$tab', params: { tab: 'overview' } });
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
    </AppModalContext.Provider>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: () => {
    const navigate = useNavigate();
    React.useEffect(() => {
      navigate({ to: '/', replace: true });
    }, [navigate]);
    return null;
  }
});
