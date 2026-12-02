import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { PAGE_PATHS } from './routeConfig';
import { HomePage } from '../pages/HomePage';
import { AboutPages } from '../pages/AboutPages';
import { CertificationPage } from '../pages/CertificationPage';
import { StandardsPage } from '../pages/StandardsPage';
import { RegistersPage } from '../pages/RegistersPage';
import { MediaPage } from '../pages/MediaPage';
import { DownloadsPage, ContactPage, ResourcesPage } from '../pages/ResourcesPage';
import { CMSPage } from '../pages/CMSPage';
import { SetPasswordPage } from '../pages/SetPasswordPage';

export const AppRoutes = ({
  currentPage,
  onNavigate,
  onOpenAdminCMS,
  onSelectOperator
}) => {
  return (
    <Routes>
      <Route path={PAGE_PATHS.cms} element={<Navigate to={`${PAGE_PATHS.cms}/overview`} replace />} />
      <Route path={`${PAGE_PATHS.cms}/:tab`} element={<CMSPage />} />
      <Route path="/set-password" element={<SetPasswordPage />} />
      <Route path="/reset-password" element={<SetPasswordPage />} />

      <Route
        element={
          <PublicLayout
            currentPage={currentPage}
            onNavigate={onNavigate}
            onOpenAdminCMS={onOpenAdminCMS}
          />
        }
      >
        <Route
          path={PAGE_PATHS.home}
          element={
            <HomePage
              onNavigate={onNavigate}
              onSelectOperator={onSelectOperator}
            />
          }
        />

        {/* About */}
        <Route
          path={PAGE_PATHS.about}
          element={<AboutPages view="about" onNavigate={onNavigate} />}
        />
        <Route
          path={PAGE_PATHS['governing-board']}
          element={<AboutPages view="governing-board" onNavigate={onNavigate} />}
        />
        <Route
          path={PAGE_PATHS.staff}
          element={<AboutPages view="staff" onNavigate={onNavigate} />}
        />
        <Route
          path={PAGE_PATHS.services}
          element={<AboutPages view="services" onNavigate={onNavigate} />}
        />
        <Route
          path={PAGE_PATHS.policy}
          element={<AboutPages view="policy" onNavigate={onNavigate} />}
        />
        <Route
          path={PAGE_PATHS.accreditation}
          element={<AboutPages view="accreditation" onNavigate={onNavigate} />}
        />

        {/* Certification */}
        <Route
          path={PAGE_PATHS.certification}
          element={<CertificationPage onNavigate={onNavigate} />}
        />

        {/* Standards */}
        <Route
          path={PAGE_PATHS['internal-standard']}
          element={<StandardsPage standardType="internal" onNavigate={onNavigate} />}
        />
        <Route
          path={PAGE_PATHS['npop-standard']}
          element={<StandardsPage standardType="npop" onNavigate={onNavigate} />}
        />
        <Route
          path={PAGE_PATHS['other-standards']}
          element={<StandardsPage standardType="others" onNavigate={onNavigate} />}
        />

        {/* Registers */}
        <Route
          path={PAGE_PATHS['active-individual']}
          element={<RegistersPage registerType="active-individual" onNavigate={onNavigate} onSelectOperator={onSelectOperator} />}
        />
        <Route
          path={PAGE_PATHS['active-ics']}
          element={<RegistersPage registerType="active-ics" onNavigate={onNavigate} onSelectOperator={onSelectOperator} />}
        />
        <Route
          path={PAGE_PATHS['approved-inputs']}
          element={<RegistersPage registerType="approved-inputs" onNavigate={onNavigate} onSelectOperator={onSelectOperator} />}
        />
        <Route
          path={PAGE_PATHS['inspection-plan']}
          element={<RegistersPage registerType="inspection-plan" onNavigate={onNavigate} onSelectOperator={onSelectOperator} />}
        />
        <Route
          path={PAGE_PATHS.discontinued}
          element={<RegistersPage registerType="discontinued" onNavigate={onNavigate} onSelectOperator={onSelectOperator} />}
        />
        <Route
          path={PAGE_PATHS.terminated}
          element={<RegistersPage registerType="terminated" onNavigate={onNavigate} onSelectOperator={onSelectOperator} />}
        />
        <Route
          path={PAGE_PATHS.suspended}
          element={<RegistersPage registerType="suspended" onNavigate={onNavigate} onSelectOperator={onSelectOperator} />}
        />

        {/* Media */}
        <Route
          path={PAGE_PATHS.photos}
          element={<MediaPage mediaType="photos" onNavigate={onNavigate} />}
        />
        <Route
          path={PAGE_PATHS.videos}
          element={<MediaPage mediaType="videos" onNavigate={onNavigate} />}
        />

        {/* Downloads / Documents, Inquiry, Contact & Resources */}
        <Route path={PAGE_PATHS.downloads} element={<DownloadsPage />} />
        <Route path="/downloads" element={<Navigate to="/documents" replace />} />
        <Route path={PAGE_PATHS.contact} element={<ContactPage />} />
        <Route
          path={PAGE_PATHS.inquiry}
          element={<ResourcesPage pageType="inquiry" onNavigate={onNavigate} />}
        />
        <Route
          path={PAGE_PATHS['payment-qr']}
          element={<ResourcesPage pageType="payment-qr" onNavigate={onNavigate} />}
        />
        <Route
          path={PAGE_PATHS['ics-circular']}
          element={<ResourcesPage pageType="ics-circular" onNavigate={onNavigate} />}
        />
        <Route
          path={PAGE_PATHS['organic-farming']}
          element={<ResourcesPage pageType="organic-farming" onNavigate={onNavigate} />}
        />
        <Route
          path={PAGE_PATHS.rti}
          element={<ResourcesPage pageType="rti" onNavigate={onNavigate} />}
        />
        <Route
          path={PAGE_PATHS.faq}
          element={<ResourcesPage pageType="faq" onNavigate={onNavigate} />}
        />

        <Route path="*" element={<Navigate to={PAGE_PATHS.home} replace />} />
      </Route>
    </Routes>
  );
};
