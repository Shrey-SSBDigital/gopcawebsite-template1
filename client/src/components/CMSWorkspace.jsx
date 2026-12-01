import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import {
  ShieldCheck,
  UserCheck,
  LogOut,
  ArrowLeft,
  LayoutDashboard,
  Users,
  FileCheck,
  FlaskConical,
  Bell,
  Download,
  Mail,
  Settings,
  CheckCircle2,
  FileSpreadsheet,
  Image as ImageIcon,
  FolderOpen,
  Calendar
} from 'lucide-react';
import { OverviewTab } from './cms/OverviewTab';
import { OperatorsIcsTab } from './cms/OperatorsIcsTab';
import { AddOperatorIcsModal } from './cms/AddOperatorIcsModal';
import { ApplicationsTab } from './cms/ApplicationsTab';
import { StaffTab } from './cms/StaffTab';
import { GoverningBoardTab } from './cms/GoverningBoardTab';
import { BannersTab } from './cms/BannersTab';
import { AlbumsTab } from './cms/AlbumsTab';
import { InspectionPlanTab } from './cms/InspectionPlanTab';
import { ApprovedInputsTab } from './cms/ApprovedInputsTab';
import { CircularsTab, PublishCircularModal } from './cms/CircularsTab';
import { InquiriesTab } from './cms/InquiriesTab';
import { SettingsTab } from './cms/SettingsTab';

export const CMSWorkspace = ({ onReturnToPublicSite, onLogout }) => {
  const {
    currentUser,
    logoutAdmin,
    operators,
    icsList,
    approvedInputs,
    circulars,
    downloads,
    staff,
    governingBoard,
    banners,
    albums,
    inspectionPlans,
    inquiries,
    applications,
    notification
  } = useCMS();

  const [activeTab, setActiveTab] = useState('overview');
  const [addOpModalState, setAddOpModalState] = useState({ open: false, type: 'Individual Farmer' });
  const [showAddCircModal, setShowAddCircModal] = useState(false);

  const openAddOperatorModal = (operatorType) => {
    setAddOpModalState({ open: true, type: operatorType });
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'operators', label: `Operators (${operators.length})`, icon: Users },
    { id: 'ics', label: `ICS (${icsList.length})`, icon: FileSpreadsheet },
    { id: 'staff', label: `Personnel & Staff (${staff.length})`, icon: UserCheck },
    { id: 'board', label: `Governing Board (${governingBoard.length})`, icon: ShieldCheck },
    { id: 'banners', label: `Home Banners (${banners.length})`, icon: ImageIcon },
    { id: 'albums', label: `Photo Albums (${albums.length})`, icon: FolderOpen },
    { id: 'applications', label: `Applications (${applications.length})`, icon: FileCheck },
    { id: 'inputs', label: `Approved Inputs (${approvedInputs.length})`, icon: FlaskConical },
    { id: 'inspection-plan', label: `Inspection Plans (${inspectionPlans.length})`, icon: Calendar },
    { id: 'circulars', label: `Circulars (${circulars.length})`, icon: Bell },
    { id: 'downloads', label: `Downloads (${downloads.length})`, icon: Download },
    { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: Mail },
    { id: 'settings', label: 'Backup & Reset', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1F2621] flex flex-col font-sans">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-[#1B3826] text-white px-4 py-2.5 rounded-xl shadow-xl border border-[#2D563B] text-xs flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-[#D4A373] shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Top Workspace Header */}
      <header className="bg-[#142B1D] text-white border-b border-[#22442D] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/images/gopca_logo.png"
              alt="GOPCA Logo"
              className="w-9 h-9 object-contain rounded-full bg-white p-0.5 border border-[#3C694C] shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold">GOPCA CMS Directorate</span>
                <span className="px-2 py-0.5 rounded bg-[#1B3826] text-[#D4A373] text-[10px] font-mono border border-[#2D563B]">
                  NPOP / NAB / 0028
                </span>
              </div>
              <div className="text-[11px] text-[#A6BAAD]">
                Authorized Officer: <strong>{currentUser?.name || 'Directorate Officer'}</strong> ({currentUser?.role || 'Executive'})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={onReturnToPublicSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2A4D37] hover:bg-[#345E44] text-[#FAF8F5] transition-colors border border-[#3C694C]"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#D4A373]" />
              <span>Public Live Preview</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onLogout) {
                  onLogout();
                } else {
                  logoutAdmin();
                  if (onReturnToPublicSite) onReturnToPublicSite();
                }
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Tabs Navigation */}
      <div className="bg-[#FAF8F5] border-b border-[#E3DBD0] sticky top-[61px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2 text-xs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-medium transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-[#1B3826] text-white shadow-xs font-semibold'
                      : 'text-[#445248] hover:bg-[#EFEAE0]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Workspace Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <OverviewTab
            onAddOperator={openAddOperatorModal}
            onPublishCircular={() => setShowAddCircModal(true)}
            onViewApplications={() => setActiveTab('applications')}
          />
        )}

        {(activeTab === 'operators' || activeTab === 'ics') && (
          <OperatorsIcsTab
            mode={activeTab}
            onOpenAddModal={openAddOperatorModal}
            onSwitchTab={setActiveTab}
          />
        )}

        {activeTab === 'applications' && <ApplicationsTab />}
        {activeTab === 'staff' && <StaffTab />}
        {activeTab === 'board' && <GoverningBoardTab />}
        {activeTab === 'banners' && <BannersTab />}
        {activeTab === 'albums' && <AlbumsTab />}
        {activeTab === 'inputs' && <ApprovedInputsTab />}
        {activeTab === 'inspection-plan' && <InspectionPlanTab />}
        {activeTab === 'circulars' && (
          <CircularsTab onOpenPublishModal={() => setShowAddCircModal(true)} />
        )}
        {activeTab === 'inquiries' && <InquiriesTab />}
        {activeTab === 'settings' && <SettingsTab />}
      </main>

      <AddOperatorIcsModal
        isOpen={addOpModalState.open}
        initialType={addOpModalState.type}
        onClose={() => setAddOpModalState((prev) => ({ ...prev, open: false }))}
      />

      <PublishCircularModal
        isOpen={showAddCircModal}
        onClose={() => setShowAddCircModal(false)}
      />
    </div>
  );
};
