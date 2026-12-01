import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCMS } from './context/CMSContext';
import { AppRoutes } from './routes/AppRoutes';
import { getPageForPath, getPathForPage, PAGE_PATHS } from './routes/routeConfig';
import { OperatorModal } from './components/OperatorModal';
import { ApplyModal } from './components/ApplyModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { PageLoader } from './components/PageLoader';

export function App() {
  const { currentUser } = useCMS();
  const location = useLocation();
  const navigate = useNavigate();

  const [isPageLoading, setIsPageLoading] = useState(true);
  const [selectedOperator, setSelectedOperator] = useState(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState(false);
  const [initialScope, setInitialScope] = useState('crop-individual');
  const [initialArea, setInitialArea] = useState(3.5);

  const currentPage = getPageForPath(location.pathname);

  const navigateTo = (page) => {
    navigate(getPathForPage(page));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenApply = (scope, area) => {
    if (scope) setInitialScope(scope);
    if (area) setInitialArea(area);
    setIsApplyModalOpen(true);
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
        onOpenApply={handleOpenApply}
        onOpenAdminCMS={handleOpenAdminCMS}
        onSelectOperator={setSelectedOperator}
      />

      <OperatorModal
        operator={selectedOperator}
        onClose={() => setSelectedOperator(null)}
      />

      <ApplyModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        initialScope={initialScope}
        initialArea={initialArea}
      />

      <AdminLoginModal
        isOpen={isAdminLoginModalOpen}
        onClose={() => setIsAdminLoginModalOpen(false)}
        onSuccess={() => {
          setIsAdminLoginModalOpen(false);
          navigate(PAGE_PATHS.cms);
        }}
      />
    </>
  );
}
