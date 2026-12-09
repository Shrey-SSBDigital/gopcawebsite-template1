import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Save, FileText, ChevronDown, Search } from 'lucide-react';
import { api } from '../../services/api';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { InnerPageContentEditor } from './InnerPageContentEditor';
import { CmsConfirmDialog } from './CmsConfirmDialog';

const PAGE_LABELS = {
  about: 'About Agency Profile',
  'governing-board': 'Governing Board',
  staff: 'Personnel & Staff',
  services: 'Statutory Services',
  policy: 'Quality & Impartiality Policy',
  accreditation: 'APEDA Accreditation',
  certification: 'Certification Procedure',
  'internal-standard': 'GOPCA Internal Standards',
  'npop-standard': 'NPOP 8th Edition Directives',
  'other-standards': 'Other Standards (EU / USDA / FSSAI)',
  photos: 'Photo Gallery & Albums',
  videos: 'Video Documentaries',
  'active-individual': "Active Operator's List (Individual)",
  'active-ics': "Active Operator's List (ICS)",
  'approved-inputs': 'Approved Inputs List',
  'inspection-plan': 'Annual Inspection Plan',
  suspended: 'Suspended Operators List',
  terminated: 'Terminated Operators List',
  discontinued: 'Discontinued Operators List',
  inquiry: 'Inquiry & Grievance Portal',
  'payment-qr': 'Fee Payment & QR Code',
  'ics-circular': 'ICS Circular (NPOP 2024)',
  rti: 'RTI Disclosures',
  faq: 'Statutory FAQ'
};

const ALL_PAGE_KEYS = Object.keys(PAGE_LABELS);

export const PageContentTab = () => {
  const [pages, setPages] = useState([]);
  const [selectedKey, setSelectedKey] = useState('about');
  const [eyebrow, setEyebrow] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [pageData, setPageData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveConfirmOpen, setSaveConfirmOpen] = useState(false);
  const [pageDropdownOpen, setPageDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPageKeys = ALL_PAGE_KEYS.filter((key) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (PAGE_LABELS[key] || key).toLowerCase().includes(q) || key.toLowerCase().includes(q);
  });

  const loadPages = async () => {
    setLoading(true);
    try {
      const res = await api.getPages();
      if (Array.isArray(res?.pages)) {
        setPages(res.pages);
        const current = res.pages.find((p) => p.key === selectedKey);
        if (current) {
          setEyebrow(current.eyebrow || '');
          setTitle(current.title || '');
          setSubtitle(current.subtitle || '');
          setPageData(current.data || {});
        } else {
          setEyebrow('');
          setTitle(PAGE_LABELS[selectedKey] || selectedKey);
          setSubtitle('');
          setPageData({});
        }
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to load page contents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPages();
  }, []);

  const handleSelectPage = (key) => {
    setSelectedKey(key);
    const found = pages.find((p) => p.key === key);
    if (found) {
      setEyebrow(found.eyebrow || '');
      setTitle(found.title || '');
      setSubtitle(found.subtitle || '');
      setPageData(found.data || {});
    } else {
      setEyebrow('');
      setTitle(PAGE_LABELS[key] || key);
      setSubtitle('');
      setPageData({});
    }
  };

  const updatePageData = (updater) => {
    setPageData((prev) => {
      const next = JSON.parse(JSON.stringify(prev || {}));
      updater(next);
      return next;
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaveConfirmOpen(true);
  };

  const handleConfirmSave = async () => {
    setSaveConfirmOpen(false);
    const label = PAGE_LABELS[selectedKey] || selectedKey;
    setSaving(true);
    try {
      const res = await api.updatePageContent(selectedKey, {
        eyebrow,
        title,
        subtitle,
        data: pageData
      });
      if (res?.page) {
        setPages((prev) => {
          const exists = prev.some((p) => p.key === selectedKey);
          return exists
            ? prev.map((p) => (p.key === selectedKey ? res.page : p))
            : [...prev, res.page];
        });
      }
      toast.success(`"${label}" saved to database.`);
    } catch (err) {
      toast.error(err?.message || 'Failed to save page content.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading page contents from database..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            Page Contents
          </h2>
          <p className="text-xs text-[#6A786F]">
            Edit the content of individual public pages directly in MongoDB. Each public page fetches its own record from /api/pages/:key.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mobile & Tablet Dropdown */}
        <div className="lg:hidden bg-white rounded-3xl border border-[#D5CEBF] p-4 space-y-2 relative">
          <label className="text-xs font-bold text-[#18231C] block">
            Select Public Page ({ALL_PAGE_KEYS.length})
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setPageDropdownOpen((prev) => !prev)}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs font-semibold text-[#18231C] text-left focus:outline-none focus:border-[#1B3826]"
            >
              <span className="truncate">{PAGE_LABELS[selectedKey] || selectedKey}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#8C6D37] shrink-0 transition-transform ${
                  pageDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {pageDropdownOpen && (
              <div className="absolute left-0 right-0 mt-1.5 max-h-64 overflow-y-auto rounded-2xl bg-white border border-[#D5CEBF] shadow-xl p-1.5 z-30 space-y-1 gopca-dropdown-in">
                {ALL_PAGE_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      handleSelectPage(key);
                      setPageDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-colors ${
                      selectedKey === key
                        ? 'bg-[#1B3826] text-white font-semibold'
                        : 'text-[#38463D] hover:bg-[#FAF8F5]'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{PAGE_LABELS[key]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Desktop Sticky Searchable Sidebar */}
        <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-6 bg-white rounded-3xl border border-[#D5CEBF] p-3.5 space-y-2.5 h-fit">
          <div className="px-1 text-[11px] font-mono uppercase tracking-wider text-[#8C6D37] font-bold">
            Select Public Page ({ALL_PAGE_KEYS.length})
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 24 pages..."
              className="w-full pl-8 pr-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs text-[#18231C] focus:outline-none focus:border-[#1B3826]"
            />
          </div>
          <div className="max-h-[65vh] overflow-y-auto space-y-1 pr-1">
            {filteredPageKeys.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectPage(key)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 transition-colors ${
                  selectedKey === key
                    ? 'bg-[#1B3826] text-white'
                    : 'text-[#38463D] hover:bg-[#FAF8F5]'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{PAGE_LABELS[key]}</span>
              </button>
            ))}
            {filteredPageKeys.length === 0 && (
              <div className="px-3 py-4 text-xs text-[#6A786F] text-center">
                No matching pages found.
              </div>
            )}
          </div>
        </div>

        <form key={selectedKey} onSubmit={handleSave} className="lg:col-span-8 bg-white rounded-3xl border border-[#D5CEBF] p-6 space-y-4 gopca-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-xl font-bold text-[#18231C]">
              Page Header: {PAGE_LABELS[selectedKey] || selectedKey}
            </h3>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-semibold text-white bg-[#1B3826] rounded-lg hover:bg-[#132A1C] transition-colors disabled:opacity-50"
            >
              <Save className="w-3 h-3 text-[#D4A373]" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#526055] block mb-1">Page Title (H1)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#526055] block mb-1">Page Subtitle / Description</label>
            <textarea
              rows={4}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
            />
          </div>

          <InnerPageContentEditor
            pageKey={selectedKey}
            pageCfg={pageData}
            updatePage={updatePageData}
          />
        </form>
      </div>

      <CmsConfirmDialog
        isOpen={saveConfirmOpen}
        icon={Save}
        tone="green"
        title={`Save ${PAGE_LABELS[selectedKey] || selectedKey}?`}
        description={
          <>
            Your updates to <strong>{PAGE_LABELS[selectedKey] || selectedKey}</strong> will be saved to MongoDB and published on the live portal.
          </>
        }
        confirmLabel="Yes, Save & Publish"
        onCancel={() => setSaveConfirmOpen(false)}
        onConfirm={handleConfirmSave}
      />
    </div>
  );
};
