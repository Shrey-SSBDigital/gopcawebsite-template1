import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import {
  ShieldCheck,
  UserCheck,
  LogOut,
  ArrowLeft,
  LayoutDashboard,
  Users,
  FlaskConical,
  Mail,
  Settings,
  CheckCircle2,
  FileSpreadsheet,
  Image as ImageIcon,
  FolderOpen,
  Calendar,
  HelpCircle,
  Download,
  AlertTriangle,
  Ban,
  PauseCircle,
  History,
  Menu,
  X
} from 'lucide-react';
import { OverviewTab } from './cms/OverviewTab';
import { OperatorsIcsTab } from './cms/OperatorsIcsTab';
import { StatusOperatorsTab } from './cms/StatusOperatorsTab';
import { AddOperatorIcsModal } from './cms/AddOperatorIcsModal';
import { StaffTab } from './cms/StaffTab';
import { GoverningBoardTab } from './cms/GoverningBoardTab';
import { BannersTab } from './cms/BannersTab';
import { AlbumsTab } from './cms/AlbumsTab';
import { InspectionPlanTab } from './cms/InspectionPlanTab';
import { FAQsTab } from './cms/FAQsTab';
import { ApprovedInputsTab } from './cms/ApprovedInputsTab';
import { DownloadsTab } from './cms/DownloadsTab';
import { InquiriesTab } from './cms/InquiriesTab';
import { UsersTab } from './cms/UsersTab';
import { AuditLogsTab } from './cms/AuditLogsTab';
import { SettingsTab } from './cms/SettingsTab';

const normalizeTabId = (tabId) => {
  if (!tabId) return 'overview';
  if (tabId === 'operators') return 'operator';
  return tabId;
};

export const CMSWorkspace = ({
  activeTab: controlledTab,
  onSelectTab,
  onReturnToPublicSite,
  onLogout
}) => {
  const {
    currentUser,
    logoutAdmin,
    operators,
    icsList,
    suspendedOps,
    terminatedOps,
    discontinuedOps,
    approvedInputs,
    downloads,
    staff,
    governingBoard,
    banners,
    albums,
    inspectionPlans,
    faqs,
    inquiries,
    notification
  } = useCMS();

  const [localTab, setLocalTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addOpModalState, setAddOpModalState] = useState({ open: false, type: 'Individual Farmer' });

  const isAdmin = currentUser?.role === 'admin';
  const rawTab = normalizeTabId(controlledTab ?? localTab);

  const navGroups = [
    {
      group: 'Dashboard',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard }
      ]
    },
    {
      group: 'Registries & Operations',
      items: [
        { id: 'operator', label: 'Active Operator', count: operators.length, icon: Users },
        { id: 'ics', label: 'Active ICS Grower Group', count: icsList.length, icon: FileSpreadsheet },
        { id: 'suspended', label: 'Suspended Operators', count: suspendedOps.length, icon: AlertTriangle },
        { id: 'terminated', label: 'Terminated Operators', count: terminatedOps.length, icon: Ban },
        { id: 'discontinued', label: 'Discontinued Operators', count: discontinuedOps.length, icon: PauseCircle },
        { id: 'inputs', label: 'Approved Inputs', count: approvedInputs.length, icon: FlaskConical },
        { id: 'inspection-plan', label: 'Inspection Plans', count: inspectionPlans.length, icon: Calendar }
      ]
    },
    {
      group: 'Directory & Governance',
      items: [
        { id: 'staff', label: 'Personnel & Staff', count: staff.length, icon: UserCheck },
        { id: 'board', label: 'Governing Board', count: governingBoard.length, icon: ShieldCheck }
      ]
    },
    {
      group: 'Website & Media',
      items: [
        { id: 'banners', label: 'Home Banners', count: banners.length, icon: ImageIcon },
        { id: 'albums', label: 'Photo Albums', count: albums.length, icon: FolderOpen },
        { id: 'downloads', label: 'Downloads', count: downloads.length, icon: Download },
        { id: 'faqs', label: 'FAQs', count: faqs.length, icon: HelpCircle }
      ]
    },
    {
      group: 'Grievances & System',
      items: [
        { id: 'inquiries', label: 'Inquiries', count: inquiries.length, icon: Mail },
        ...(isAdmin
          ? [
              { id: 'users', label: 'Users', icon: Users },
              { id: 'audit-logs', label: 'Audit Logs', icon: History }
            ]
          : []),
        { id: 'settings', label: 'Backup & Reset', icon: Settings }
      ]
    }
  ];

  const allItems = navGroups.flatMap((g) => g.items);
  const activeTab = allItems.some((item) => item.id === rawTab) ? rawTab : 'overview';
  const activeItem = allItems.find((item) => item.id === activeTab) || allItems[0];

  const handleSelectTab = (tabId) => {
    const normalized = normalizeTabId(tabId);
    if (onSelectTab) {
      onSelectTab(normalized);
    } else {
      setLocalTab(normalized);
    }
    setMobileMenuOpen(false);
  };

  const openAddOperatorModal = (operatorType) => {
    setAddOpModalState({ open: true, type: operatorType });
  };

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
        <div className="w-full px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 px-5">
            <img
              src="/images/gopca_logo.png"
              alt="GOPCA Logo"
              className="w-12 h-12 object-contain rounded-full bg-white p-0.5 border border-[#3C694C] shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-3xl font-bold">GOPCA CMS</span>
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
              <span className="hidden sm:inline">Public Live Preview</span>
              <span className="sm:hidden">Preview</span>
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
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Bar (Replaces Horizontal Scroll) */}
      <div className="lg:hidden bg-white border-b border-[#E3DBD0] sticky top-[61px] z-30 px-4 py-2.5">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#D5CEBF] text-xs font-semibold text-[#18231C]"
        >
          <span className="inline-flex items-center gap-2">
            <activeItem.icon className="w-4 h-4 text-[#1B3826]" />
            <span>{activeItem.label}</span>
            {typeof activeItem.count === 'number' && (
              <span className="px-2 py-0.5 rounded-full bg-[#1B3826] text-white text-[10px] font-mono">
                {activeItem.count}
              </span>
            )}
          </span>
          {mobileMenuOpen ? <X className="w-4 h-4 text-[#526055]" /> : <Menu className="w-4 h-4 text-[#526055]" />}
        </button>

        {mobileMenuOpen && (
          <div className="mt-2 p-3 rounded-2xl bg-white border border-[#D5CEBF] shadow-lg space-y-3 max-h-[70vh] overflow-y-auto">
            {navGroups.map((section) => (
              <div key={section.group}>
                <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#8C6D37]">
                  {section.group}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {section.items.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleSelectTab(tab.id)}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-[#1B3826] text-white font-semibold'
                            : 'text-[#38463D] hover:bg-[#F3EFE6]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 truncate">
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{tab.label}</span>
                        </span>
                        {typeof tab.count === 'number' && (
                          <span
                            className={`ml-2 px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                              isActive ? 'bg-white/20 text-white' : 'bg-[#EFEAE0] text-[#526055]'
                            }`}
                          >
                            {tab.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Workspace Layout: Left Sidebar + Content */}
      <div className="flex-1 w-full px-3 sm:px-4 py-4 sm:py-6 flex flex-col lg:flex-row gap-4 lg:gap-5">
        {/* Desktop Grouped Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0">
          <div className="sticky top-[82px] bg-white rounded-3xl border border-[#D5CEBF] shadow-xs overflow-hidden">
            <nav className="max-h-[calc(100vh-100px)] overflow-y-auto overscroll-contain p-3.5 space-y-4">
            {navGroups.map((section) => (
              <div key={section.group}>
                <div className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8C6D37]">
                  {section.group}
                </div>
                <div className="space-y-1">
                  {section.items.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleSelectTab(tab.id)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all text-left ${
                          isActive
                            ? 'bg-[#1B3826] text-white shadow-xs font-semibold'
                            : 'text-[#38463D] hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5 min-w-0">
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#D4A373]' : 'text-[#6A786F]'}`} />
                          <span className="leading-snug">{tab.label}</span>
                        </span>
                        {typeof tab.count === 'number' && (
                          <span
                            className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-mono shrink-0 ${
                              isActive ? 'bg-white/15 text-white' : 'bg-[#F3EFE6] text-[#526055]'
                            }`}
                          >
                            {tab.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            </nav>
          </div>
        </aside>

        {/* Workspace Content */}
        <main className="flex-1 min-w-0">
          {activeTab === 'overview' && (
            <OverviewTab onAddOperator={openAddOperatorModal} />
          )}

          {(activeTab === 'operator' || activeTab === 'ics') && (
            <OperatorsIcsTab
              mode={activeTab === 'ics' ? 'ics' : 'operators'}
              onOpenAddModal={openAddOperatorModal}
              onSwitchTab={handleSelectTab}
            />
          )}

          {(activeTab === 'suspended' || activeTab === 'terminated' || activeTab === 'discontinued') && (
            <StatusOperatorsTab listType={activeTab} />
          )}

          {activeTab === 'staff' && <StaffTab />}
          {activeTab === 'board' && <GoverningBoardTab />}
          {activeTab === 'banners' && <BannersTab />}
          {activeTab === 'albums' && <AlbumsTab />}
          {activeTab === 'inputs' && <ApprovedInputsTab />}
          {activeTab === 'inspection-plan' && <InspectionPlanTab />}
          {activeTab === 'downloads' && <DownloadsTab />}
          {activeTab === 'faqs' && <FAQsTab />}
          {activeTab === 'inquiries' && <InquiriesTab />}
          {isAdmin && activeTab === 'users' && <UsersTab />}
          {isAdmin && activeTab === 'audit-logs' && <AuditLogsTab />}
          {activeTab === 'settings' && <SettingsTab />}
        </main>
      </div>

      <AddOperatorIcsModal
        isOpen={addOpModalState.open}
        initialType={addOpModalState.type}
        onClose={() => setAddOpModalState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
};
