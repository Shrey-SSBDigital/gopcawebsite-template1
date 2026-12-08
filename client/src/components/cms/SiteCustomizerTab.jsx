import React, { useState, useEffect } from 'react';
import {
  Palette,
  Type,
  Image as ImageIcon,
  LayoutTemplate,
  FileText,
  Navigation,
  Save,
  RotateCcw,
  Upload,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ChevronDown
} from 'lucide-react';
import { api } from '../../services/api';
import { useSiteConfig } from '../../context/SiteConfigContext';
import {
  DEFAULT_SITE_CONFIG,
  FONT_OPTIONS,
  THEME_PRESETS,
  mergeSiteConfig,
  buildGoogleFontsUrl
} from '../../data/defaultSiteConfig';
import { InnerPageContentEditor } from './InnerPageContentEditor';

const SUB_TABS = [
  { id: 'branding', label: 'Branding & Logos', icon: ImageIcon },
  { id: 'typography', label: 'Fonts & Colors', icon: Palette },
  { id: 'navfooter', label: 'Header & Footer', icon: Navigation },
  { id: 'homesections', label: 'Home Sections', icon: LayoutTemplate },
  { id: 'innerpages', label: 'Inner Pages', icon: FileText }
];

const SECTION_LABELS = {
  hero: 'Hero Banner & Intro',
  stats: 'Key Statistics Banner',
  registry: 'Certified Operator Registry Preview',
  aboutFlow: '4-Phase Verification & Certification Flow',
  streams: 'Official Certification Streams',
  tariff: 'Tariff Fee Calculator',
  downloads: 'Documents & Prescribed Forms',
  circulars: 'Gazette Circulars & Notifications',
  contact: 'Directorate Contact & Inquiry Form'
};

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
  'organic-farming': 'Organic Farming Details',
  rti: 'RTI Disclosures',
  faq: 'Statutory FAQ'
};

// Reusable Save & Reset button pair shown at the top-right of every section card
const SaveResetButtons = ({ onSave, onReset, isSaving }) => (
  <div className="flex items-center gap-2 shrink-0">
    <button
      type="button"
      onClick={onReset}
      disabled={isSaving}
      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#526055] bg-[#FAF8F5] border border-[#D5CEBF] rounded-lg hover:bg-[#EDE7DC] transition-colors disabled:opacity-50"
      title="Reset only this section to default"
    >
      <RotateCcw className="w-3 h-3" />
      <span>Reset</span>
    </button>
    <button
      type="button"
      onClick={onSave}
      disabled={isSaving}
      className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold text-white bg-[#1B3826] rounded-lg hover:bg-[#132A1C] transition-colors disabled:opacity-50"
    >
      <Save className="w-3 h-3 text-[#D4A373]" />
      <span>{isSaving ? 'Saving...' : 'Save'}</span>
    </button>
  </div>
);

export const SiteCustomizerTab = () => {
  const { siteConfig, saveSiteConfig, resetSection } = useSiteConfig();
  const [stats, setStats] = useState([]);
  const [draft, setDraft] = useState(() => mergeSiteConfig(siteConfig));
  const [activeTab, setActiveTab] = useState('branding');
  const [activeSectionKey, setActiveSectionKey] = useState('hero');
  const [activePageKey, setActivePageKey] = useState('about');
  const [pageDropdownOpen, setPageDropdownOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [resetModal, setResetModal] = useState(null); // { id, label } for confirmation modal

  useEffect(() => {
    api.getStats()
      .then((res) => {
        if (Array.isArray(res?.stats)) setStats(res.stats);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setDraft(mergeSiteConfig(siteConfig));
  }, [siteConfig]);

  // Preload all selectable Google Fonts when Fonts & Colors tab is open so live preview works for every font
  useEffect(() => {
    if (activeTab !== 'typography') return;
    let previewLink = document.getElementById('gopca-preview-fonts');
    if (!previewLink) {
      previewLink = document.createElement('link');
      previewLink.id = 'gopca-preview-fonts';
      previewLink.rel = 'stylesheet';
      document.head.appendChild(previewLink);
    }
    previewLink.href = buildGoogleFontsUrl([
      ...FONT_OPTIONS.heading,
      ...FONT_OPTIONS.body,
      ...FONT_OPTIONS.mono,
      draft.typography?.headingFont,
      draft.typography?.bodyFont,
      draft.typography?.monoFont
    ]);
  }, [activeTab, draft.typography?.headingFont, draft.typography?.bodyFont, draft.typography?.monoFont]);

  // Update any nested field in formData using a simple copy
  const updateFormData = (changeFn) => {
    setDraft((prevData) => {
      const updated = JSON.parse(JSON.stringify(prevData));
      changeFn(updated);
      return updated;
    });
  };

  // Save the given config object (or current form edits) to state + database
  const handleSaveChanges = async (configToSave = draft) => {
    setIsSaving(true);
    setStatusMessage(null);
    try {
      await saveSiteConfig(configToSave);
      setStatusMessage({
        type: 'success',
        message: 'Website customization saved and applied live across the portal.'
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        message: err?.message || 'Failed to save website customization.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Reset ONLY the selected section to default and save immediately
  const handleConfirmReset = async () => {
    if (!resetModal) return;
    const { id } = resetModal;
    setResetModal(null);
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const updated = await resetSection(draft, id, activeSectionKey, activePageKey);
      setDraft(updated);
      setStatusMessage({
        type: 'success',
        message: 'Section reset to default and saved.'
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        message: err?.message || 'Failed to reset section.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoFileUpload = (field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setStatusMessage({ type: 'error', message: 'Logo image must be under 2 MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateFormData((d) => {
        d.branding[field] = String(reader.result || '');
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const moveHomeSection = (index, direction) => {
    updateFormData((d) => {
      const order = [...(d.homeSectionsOrder || DEFAULT_SITE_CONFIG.homeSectionsOrder)];
      const targetIdx = index + direction;
      if (targetIdx < 0 || targetIdx >= order.length) return;
      [order[index], order[targetIdx]] = [order[targetIdx], order[index]];
      d.homeSectionsOrder = order;
    });
  };

  const statsItems = draft.sections?.stats?.items || stats || [];
  const activePageCfg = draft.pages?.[activePageKey] || { eyebrow: '', title: '', subtitle: '' };

  return (
    <div className="space-y-6">
      {/* Header & Save Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-[#D5CEBF] shadow-xs">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            Full Website Customizer
          </h2>
          <p className="text-xs text-[#6A786F] mt-0.5">
            Customize logos, Google Fonts, color palette, header/footer, home sections, and inner page texts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleSaveChanges(draft)}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors shadow-xs disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5 text-[#D4A373]" />
            <span>{isSaving ? 'Saving...' : 'Save & Publish All'}</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusMessage.message}</span>
          </div>
          <button type="button" onClick={() => setStatusMessage(null)} className="underline font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {SUB_TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold border transition-all ${
                active
                  ? 'bg-[#1B3826] text-white border-[#1B3826] shadow-xs'
                  : 'bg-white text-[#4A574E] border-[#DFD8CC] hover:bg-[#F2EDE2]'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#D4A373]' : 'text-[#8C6D37]'}`} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. BRANDING & LOGOS */}
      {activeTab === 'branding' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-xl font-bold text-[#18231C]">Logos &amp; Favicon</h3>
              <SaveResetButtons
                isSaving={isSaving}
                onSave={() => handleSaveChanges(draft)}
                onReset={() => setResetModal({ id: 'logos', label: 'Logos & Favicon' })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#18231C] block">Header Logo &amp; Browser Favicon</label>
              <div className="flex items-center gap-4">
                <img
                  src={draft.branding.logoUrl || '/images/gopca_logo.png'}
                  alt="Header Logo Preview"
                  className="w-16 h-16 object-contain rounded-full border border-[#DFD8CC] bg-[#FAF8F5] p-1 shrink-0"
                />
                <div className="flex-1 space-y-2">
                  <input
                    type="text"
                    value={draft.branding.logoUrl || ''}
                    onChange={(e) => updateFormData((d) => { d.branding.logoUrl = e.target.value; })}
                    placeholder="/images/gopca_logo.png or https://..."
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#EBF2ED] text-[#1B3826] rounded-lg text-[11px] font-semibold cursor-pointer hover:bg-[#DCE8E0]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Logo Image</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleLogoFileUpload('logoUrl', e)} />
                  </label>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#EDE7DC]">
              <label className="text-xs font-semibold text-[#18231C] block">Footer Logo</label>
              <div className="flex items-center gap-4">
                <img
                  src={draft.branding.footerLogoUrl || draft.branding.logoUrl || '/images/gopca_logo.png'}
                  alt="Footer Logo Preview"
                  className="w-16 h-16 object-contain rounded-full border border-[#DFD8CC] bg-[#142B1D] p-1 shrink-0"
                />
                <div className="flex-1 space-y-2">
                  <input
                    type="text"
                    value={draft.branding.footerLogoUrl || ''}
                    onChange={(e) => updateFormData((d) => { d.branding.footerLogoUrl = e.target.value; })}
                    placeholder="/images/gopca_logo.png"
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#EBF2ED] text-[#1B3826] rounded-lg text-[11px] font-semibold cursor-pointer hover:bg-[#DCE8E0]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Footer Logo</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleLogoFileUpload('footerLogoUrl', e)} />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-xl font-bold text-[#18231C]">Organization Identity &amp; SEO</h3>
              <SaveResetButtons
                isSaving={isSaving}
                onSave={() => handleSaveChanges(draft)}
                onReset={() => setResetModal({ id: 'identity', label: 'Organization Identity & SEO' })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Short Name / Acronym</label>
                <input
                  type="text"
                  value={draft.branding.shortName || ''}
                  onChange={(e) => updateFormData((d) => { d.branding.shortName = e.target.value; })}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Accreditation Code</label>
                <input
                  type="text"
                  value={draft.branding.accreditationCode || ''}
                  onChange={(e) => updateFormData((d) => { d.branding.accreditationCode = e.target.value; })}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#526055] block mb-1">Full Organization Name</label>
              <input
                type="text"
                value={draft.branding.fullName || ''}
                onChange={(e) => updateFormData((d) => { d.branding.fullName = e.target.value; })}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#526055] block mb-1">Browser Tab Title (SEO)</label>
              <input
                type="text"
                value={draft.branding.pageTitle || ''}
                onChange={(e) => updateFormData((d) => { d.branding.pageTitle = e.target.value; })}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Top Bar Phone</label>
                <input
                  type="text"
                  value={draft.branding.phone || ''}
                  onChange={(e) => updateFormData((d) => { d.branding.phone = e.target.value; })}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Top Bar Email</label>
                <input
                  type="text"
                  value={draft.branding.email || ''}
                  onChange={(e) => updateFormData((d) => { d.branding.email = e.target.value; })}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#EDE7DC] flex items-center justify-between">
              <span className="text-xs font-semibold text-[#18231C]">Show Splash Preloader on Visit</span>
              <input
                type="checkbox"
                checked={draft.branding.loaderEnabled !== false}
                onChange={(e) => updateFormData((d) => { d.branding.loaderEnabled = e.target.checked; })}
                className="w-4 h-4 accent-[#1B3826]"
              />
            </div>
          </div>
        </div>
      )}

      {/* 2. FONTS & COLORS */}
      {activeTab === 'typography' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Fonts */}
            <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Type className="w-4 h-4 text-[#8C6D37]" />
                  <h3 className="font-serif text-xl font-bold text-[#18231C]">Typography (Google Fonts)</h3>
                </div>
                <SaveResetButtons
                  isSaving={isSaving}
                  onSave={() => handleSaveChanges(draft)}
                  onReset={() => setResetModal({ id: 'typography', label: 'Typography (Google Fonts)' })}
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Heading / Display Font (h1-h6, Serif)</label>
                <select
                  value={draft.typography.headingFont}
                  onChange={(e) => updateFormData((d) => { d.typography.headingFont = e.target.value; })}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                >
                  {FONT_OPTIONS.heading.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Body / UI Font (Paragraphs, Buttons, Nav)</label>
                <select
                  value={draft.typography.bodyFont}
                  onChange={(e) => updateFormData((d) => { d.typography.bodyFont = e.target.value; })}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                >
                  {FONT_OPTIONS.body.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#526055] block mb-1">Monospace Font</label>
                  <select
                    value={draft.typography.monoFont}
                    onChange={(e) => updateFormData((d) => { d.typography.monoFont = e.target.value; })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  >
                    {FONT_OPTIONS.mono.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#526055] block mb-1">
                    Base Font Size ({draft.typography.baseFontSize || 16}px)
                  </label>
                  <input
                    type="range"
                    min="13"
                    max="20"
                    value={draft.typography.baseFontSize || 16}
                    onChange={(e) => updateFormData((d) => { d.typography.baseFontSize = Number(e.target.value); })}
                    className="w-full accent-[#1B3826] mt-2"
                  />
                </div>
              </div>

              {/* Font Preview */}
              <div className="p-4 rounded-2xl border border-[#DFD8CC] bg-[#FAF8F5] space-y-1.5">
                <div className="text-[10px] uppercase tracking-wider text-[#8C6D37] font-semibold">Live Font Preview</div>
                <div style={{ fontFamily: `'${draft.typography.headingFont}', Georgia, serif` }} className="text-2xl font-semibold text-[#17221A]">
                  {draft.branding.fullName}
                </div>
                <p style={{ fontFamily: `'${draft.typography.bodyFont}', sans-serif` }} className="text-xs text-[#526055]">
                  Impartial third-party organic inspection &amp; certification across Gujarat under NPOP standards.
                </p>
                <div style={{ fontFamily: `'${draft.typography.monoFont}', monospace` }} className="text-[11px] text-[#1B3826]">
                  {draft.branding.accreditationCode} · ORG-028-2608-000151
                </div>
              </div>
            </div>

            {/* Theme Colors */}
            <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-bold text-[#18231C]">Color Palette &amp; Presets</h3>
                <SaveResetButtons
                  isSaving={isSaving}
                  onSave={() => handleSaveChanges(draft)}
                  onReset={() => setResetModal({ id: 'theme', label: 'Color Palette & Presets' })}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => updateFormData((d) => { d.theme = { ...preset.theme }; })}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#DFD8CC] bg-[#FAF8F5] hover:bg-[#EDE7DC] text-[11px] font-semibold"
                  >
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: preset.theme.primaryColor }} />
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: preset.theme.accentColor }} />
                    <span>{preset.name}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {[
                  ['primaryColor', 'Primary Color'],
                  ['primaryDarkColor', 'Footer / Dark Bar'],
                  ['accentColor', 'Accent Gold'],
                  ['accentLightColor', 'Highlight Gold'],
                  ['backgroundColor', 'Page Canvas'],
                  ['borderColor', 'Borders'],
                  ['textColor', 'Heading / Body Text'],
                  ['mutedTextColor', 'Secondary Text']
                ].map(([key, label]) => (
                  <div key={key} className="p-2.5 rounded-xl border border-[#EDE7DC] bg-[#FAF8F5]">
                    <label className="text-[10px] font-semibold text-[#526055] block mb-1">{label}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={draft.theme[key] || '#1B3826'}
                        onChange={(e) => updateFormData((d) => { d.theme[key] = e.target.value; })}
                        className="w-7 h-7 rounded border-0 cursor-pointer bg-transparent"
                      />
                      <span className="font-mono text-[11px] text-[#18231C]">{draft.theme[key]}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#18231C] block">Advanced Custom CSS (Optional)</label>
              <SaveResetButtons
                isSaving={isSaving}
                onSave={() => handleSaveChanges(draft)}
                onReset={() => setResetModal({ id: 'customCss', label: 'Custom CSS' })}
              />
            </div>
            <textarea
              rows={4}
              value={draft.customCss || ''}
              onChange={(e) => updateFormData((d) => { d.customCss = e.target.value; })}
              placeholder="/* Optional CSS rules applied across the website */"
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs font-mono"
            />
          </div>
        </div>
      )}

      {/* 3. HEADER & FOOTER */}
      {activeTab === 'navfooter' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-xl font-bold text-[#18231C]">Header &amp; Navigation Menus</h3>
              <SaveResetButtons
                isSaving={isSaving}
                onSave={() => handleSaveChanges(draft)}
                onReset={() => setResetModal({ id: 'header', label: 'Header & Navigation Menus' })}
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={draft.navigation.showTopBar !== false}
                onChange={(e) => updateFormData((d) => { d.navigation.showTopBar = e.target.checked; })}
                className="accent-[#1B3826]"
              />
              <span>Show Top Gazette Bar</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Accreditation Announcement</label>
                <input
                  type="text"
                  value={draft.branding.accreditationLabel || ''}
                  onChange={(e) => updateFormData((d) => { d.branding.accreditationLabel = e.target.value; })}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Top Bar Secondary Text</label>
                <input
                  type="text"
                  value={draft.branding.topBarItem2 || ''}
                  onChange={(e) => updateFormData((d) => { d.branding.topBarItem2 = e.target.value; })}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#EDE7DC] max-h-[420px] overflow-y-auto pr-1">
              {(draft.navigation.menus || []).map((menu, mIdx) => (
                <div key={menu.id} className="p-3 rounded-2xl border border-[#DFD8CC] bg-[#FAF8F5] space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={menu.visible !== false}
                      onChange={(e) => updateFormData((d) => { d.navigation.menus[mIdx].visible = e.target.checked; })}
                      className="accent-[#1B3826]"
                    />
                    <input
                      type="text"
                      value={menu.label}
                      onChange={(e) => updateFormData((d) => { d.navigation.menus[mIdx].label = e.target.value; })}
                      className="flex-1 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-semibold"
                    />
                  </div>
                  {(menu.items || []).length > 0 && (
                    <div className="pl-6 space-y-1.5">
                      {menu.items.map((item, iIdx) => (
                        <div key={item.id} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={item.visible !== false}
                            onChange={(e) => updateFormData((d) => { d.navigation.menus[mIdx].items[iIdx].visible = e.target.checked; })}
                            className="accent-[#1B3826]"
                          />
                          <input
                            type="text"
                            value={item.label}
                            onChange={(e) => updateFormData((d) => { d.navigation.menus[mIdx].items[iIdx].label = e.target.value; })}
                            className="flex-1 px-2.5 py-1 bg-white border border-[#DFD8CC] rounded-lg text-[11px]"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-xl font-bold text-[#18231C]">Footer Content &amp; Contact</h3>
              <SaveResetButtons
                isSaving={isSaving}
                onSave={() => handleSaveChanges(draft)}
                onReset={() => setResetModal({ id: 'footer', label: 'Footer Content & Contact' })}
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#526055] block mb-1">Agency Statutory Description</label>
              <textarea
                rows={5}
                value={draft.footer.description || ''}
                onChange={(e) => updateFormData((d) => { d.footer.description = e.target.value; })}
                className="w-full min-h-[110px] px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#526055] block mb-1">Footer Badges (comma-separated)</label>
              <input
                type="text"
                value={(draft.footer.badges || []).join(', ')}
                onChange={(e) =>
                  updateFormData((d) => {
                    d.footer.badges = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Column 1 Title</label>
                <input
                  type="text"
                  value={draft.footer.col1Title || ''}
                  onChange={(e) => updateFormData((d) => { d.footer.col1Title = e.target.value; })}
                  className="w-full px-2.5 py-1.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Column 2 Title</label>
                <input
                  type="text"
                  value={draft.footer.col2Title || ''}
                  onChange={(e) => updateFormData((d) => { d.footer.col2Title = e.target.value; })}
                  className="w-full px-2.5 py-1.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Column 3 Title</label>
                <input
                  type="text"
                  value={draft.footer.col3Title || ''}
                  onChange={(e) => updateFormData((d) => { d.footer.col3Title = e.target.value; })}
                  className="w-full px-2.5 py-1.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#526055] block mb-1">Headquarters Address</label>
              <textarea
                rows={4}
                value={draft.footer.address || ''}
                onChange={(e) => updateFormData((d) => { d.footer.address = e.target.value; })}
                className="w-full min-h-[90px] px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Footer Phone</label>
                <input
                  type="text"
                  value={draft.footer.phone || ''}
                  onChange={(e) => updateFormData((d) => { d.footer.phone = e.target.value; })}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">Footer Email</label>
                <input
                  type="text"
                  value={draft.footer.email || ''}
                  onChange={(e) => updateFormData((d) => { d.footer.email = e.target.value; })}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#526055] block mb-1">Office Hours</label>
              <input
                type="text"
                value={draft.footer.officeHours || ''}
                onChange={(e) => updateFormData((d) => { d.footer.officeHours = e.target.value; })}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#526055] block mb-1">Copyright Line</label>
              <input
                type="text"
                value={draft.footer.copyrightText || ''}
                onChange={(e) => updateFormData((d) => { d.footer.copyrightText = e.target.value; })}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* 4. HOME PAGE SECTIONS */}
      {activeTab === 'homesections' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Section Visibility & Order */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#D5CEBF] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-lg font-bold text-[#18231C]">Section Order &amp; Visibility</h3>
              <SaveResetButtons
                isSaving={isSaving}
                onSave={() => handleSaveChanges(draft)}
                onReset={() => setResetModal({ id: 'homeOrder', label: 'Section Order & Visibility' })}
              />
            </div>
            <p className="text-[11px] text-[#6A786F]">Click a section to edit its texts, toggle visibility, or reorder.</p>

            <div className="space-y-2">
              {(draft.homeSectionsOrder || []).map((key, idx) => {
                const sec = draft.sections?.[key] || {};
                const isSelected = activeSectionKey === key;
                const isVisible = sec.visible !== false;
                return (
                  <div
                    key={key}
                    onClick={() => setActiveSectionKey(key)}
                    className={`flex items-center justify-between gap-2 p-3 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#EBF2ED] border-[#1B3826]'
                        : 'bg-[#FAF8F5] border-[#DFD8CC] hover:bg-[#F2EDE2]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#18231C] truncate">
                        {idx + 1}. {SECTION_LABELS[key] || key}
                      </div>
                      <div className="text-[10px] text-[#6A786F]">
                        {isVisible ? 'Visible on Home Page' : 'Hidden'}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => moveHomeSection(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg bg-white border border-[#DFD8CC] disabled:opacity-30"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveHomeSection(idx, 1)}
                        disabled={idx === draft.homeSectionsOrder.length - 1}
                        className="p-1.5 rounded-lg bg-white border border-[#DFD8CC] disabled:opacity-30"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateFormData((d) => {
                            if (!d.sections[key]) d.sections[key] = {};
                            d.sections[key].visible = !isVisible;
                          })
                        }
                        className={`p-1.5 rounded-lg border ${
                          isVisible
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                        title={isVisible ? 'Hide Section' : 'Show Section'}
                      >
                        {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Active Section Editor */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#D5CEBF] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-xl font-bold text-[#18231C]">
                Edit: {SECTION_LABELS[activeSectionKey]}
              </h3>
              <SaveResetButtons
                isSaving={isSaving}
                onSave={() => handleSaveChanges(draft)}
                onReset={() => setResetModal({ id: 'homeSection', label: SECTION_LABELS[activeSectionKey] || activeSectionKey })}
              />
            </div>

            {activeSectionKey === 'hero' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#526055] block mb-1">Top Tagline Left</label>
                    <input
                      type="text"
                      value={draft.sections.hero.taglineLeft || ''}
                      onChange={(e) => updateFormData((d) => { d.sections.hero.taglineLeft = e.target.value; })}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#526055] block mb-1">Top Tagline Right</label>
                    <input
                      type="text"
                      value={draft.sections.hero.taglineRight || ''}
                      onChange={(e) => updateFormData((d) => { d.sections.hero.taglineRight = e.target.value; })}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#526055] block mb-1">Title Line 1</label>
                    <input
                      type="text"
                      value={draft.sections.hero.titleLine1 || ''}
                      onChange={(e) => updateFormData((d) => { d.sections.hero.titleLine1 = e.target.value; })}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#526055] block mb-1">Title Line 2 (Italic)</label>
                    <input
                      type="text"
                      value={draft.sections.hero.titleLine2 || ''}
                      onChange={(e) => updateFormData((d) => { d.sections.hero.titleLine2 = e.target.value; })}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#526055] block mb-1">Title Line 3</label>
                    <input
                      type="text"
                      value={draft.sections.hero.titleLine3 || ''}
                      onChange={(e) => updateFormData((d) => { d.sections.hero.titleLine3 = e.target.value; })}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                    />
                  </div>
                </div>

                {(draft.sections.hero.paragraphs || []).map((p, idx) => (
                  <div key={idx}>
                    <label className="text-[11px] font-semibold text-[#526055] block mb-1">Paragraph {idx + 1}</label>
                    <textarea
                      rows={5}
                      value={p}
                      onChange={(e) => updateFormData((d) => { d.sections.hero.paragraphs[idx] = e.target.value; })}
                      className="w-full min-h-[120px] px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
                    />
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#526055] block mb-1">Primary Button Text</label>
                    <input
                      type="text"
                      value={draft.sections.hero.primaryButtonText || ''}
                      onChange={(e) => updateFormData((d) => { d.sections.hero.primaryButtonText = e.target.value; })}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#526055] block mb-1">Secondary Button Text</label>
                    <input
                      type="text"
                      value={draft.sections.hero.secondaryButtonText || ''}
                      onChange={(e) => updateFormData((d) => { d.sections.hero.secondaryButtonText = e.target.value; })}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {['trustPoint1', 'trustPoint2', 'trustPoint3'].map((tp, idx) => (
                    <div key={tp}>
                      <label className="text-[11px] font-semibold text-[#526055] block mb-1">Trust Point {idx + 1}</label>
                      <input
                        type="text"
                        value={draft.sections.hero[tp] || ''}
                        onChange={(e) => updateFormData((d) => { d.sections.hero[tp] = e.target.value; })}
                        className="w-full px-2.5 py-1.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSectionKey === 'stats' && (
              <div className="space-y-3">
                {statsItems.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-2xl border border-[#DFD8CC] bg-[#FAF8F5] grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={item.label || ''}
                      placeholder="Label"
                      onChange={(e) => updateFormData((d) => {
                        const base = d.sections.stats.items || JSON.parse(JSON.stringify(statsItems));
                        base[idx].label = e.target.value;
                        d.sections.stats.items = base;
                      })}
                      className="px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs"
                    />
                    <input
                      type="text"
                      value={item.value || ''}
                      placeholder="Value"
                      onChange={(e) => updateFormData((d) => {
                        const base = d.sections.stats.items || JSON.parse(JSON.stringify(statsItems));
                        base[idx].value = e.target.value;
                        d.sections.stats.items = base;
                      })}
                      className="px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-mono"
                    />
                    <input
                      type="text"
                      value={item.unit || ''}
                      placeholder="Unit"
                      onChange={(e) => updateFormData((d) => {
                        const base = d.sections.stats.items || JSON.parse(JSON.stringify(statsItems));
                        base[idx].unit = e.target.value;
                        d.sections.stats.items = base;
                      })}
                      className="px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs"
                    />
                    <input
                      type="text"
                      value={item.context || ''}
                      placeholder="Context"
                      onChange={(e) => updateFormData((d) => {
                        const base = d.sections.stats.items || JSON.parse(JSON.stringify(statsItems));
                        base[idx].context = e.target.value;
                        d.sections.stats.items = base;
                      })}
                      className="px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs"
                    />
                  </div>
                ))}
              </div>
            )}

            {['registry', 'aboutFlow', 'streams', 'tariff', 'downloads', 'circulars', 'contact'].includes(activeSectionKey) && (
              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#526055] block mb-1">Eyebrow / Kicker</label>
                  <input
                    type="text"
                    value={draft.sections[activeSectionKey]?.eyebrow || ''}
                    onChange={(e) => updateFormData((d) => { d.sections[activeSectionKey].eyebrow = e.target.value; })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#526055] block mb-1">Section Title</label>
                  <input
                    type="text"
                    value={draft.sections[activeSectionKey]?.title || ''}
                    onChange={(e) => updateFormData((d) => { d.sections[activeSectionKey].title = e.target.value; })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#526055] block mb-1">Section Description</label>
                  <textarea
                    rows={3}
                    value={draft.sections[activeSectionKey]?.description || ''}
                    onChange={(e) => updateFormData((d) => { d.sections[activeSectionKey].description = e.target.value; })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>

                {activeSectionKey === 'contact' && (
                  <div className="space-y-3 pt-3 border-t border-[#EDE7DC]">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-[#526055] block mb-1">Office Name</label>
                        <input
                          type="text"
                          value={draft.sections.contact.officeName || ''}
                          onChange={(e) => updateFormData((d) => { d.sections.contact.officeName = e.target.value; })}
                          className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-[#526055] block mb-1">Google Maps URL</label>
                        <input
                          type="text"
                          value={draft.sections.contact.mapUrl || ''}
                          onChange={(e) => updateFormData((d) => { d.sections.contact.mapUrl = e.target.value; })}
                          className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-[#526055] block mb-1">Office Address</label>
                      <textarea
                        rows={2}
                        value={draft.sections.contact.officeAddress || ''}
                        onChange={(e) => updateFormData((d) => { d.sections.contact.officeAddress = e.target.value; })}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-[#526055] block mb-1">Phone</label>
                        <input
                          type="text"
                          value={draft.sections.contact.phone || ''}
                          onChange={(e) => updateFormData((d) => { d.sections.contact.phone = e.target.value; })}
                          className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-[#526055] block mb-1">Email</label>
                        <input
                          type="text"
                          value={draft.sections.contact.email || ''}
                          onChange={(e) => updateFormData((d) => { d.sections.contact.email = e.target.value; })}
                          className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeSectionKey === 'aboutFlow' && (
                  <div className="space-y-3 pt-3 border-t border-[#EDE7DC] max-h-[340px] overflow-y-auto pr-1">
                    <div className="text-xs font-bold text-[#18231C]">Verification Phases</div>
                    {(draft.sections.aboutFlow.phases || []).map((ph, idx) => (
                      <div key={idx} className="p-3 rounded-2xl border border-[#DFD8CC] bg-[#FAF8F5] space-y-2">
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={ph.title || ''}
                            onChange={(e) => updateFormData((d) => { d.sections.aboutFlow.phases[idx].title = e.target.value; d.sections.aboutFlow.phases[idx].phase = e.target.value; })}
                            className="col-span-2 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-semibold"
                          />
                          <input
                            type="text"
                            value={ph.duration || ''}
                            onChange={(e) => updateFormData((d) => { d.sections.aboutFlow.phases[idx].duration = e.target.value; })}
                            className="px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={ph.summary || ''}
                          onChange={(e) => updateFormData((d) => { d.sections.aboutFlow.phases[idx].summary = e.target.value; d.sections.aboutFlow.phases[idx].detail = e.target.value; })}
                          className="w-full px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. INNER PAGES */}
      {activeTab === 'innerpages' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Mobile & Tablet/iPad Custom Dropdown */}
          <div className="lg:hidden bg-white rounded-3xl border border-[#D5CEBF] p-4 space-y-2 relative">
            <label className="text-xs font-bold text-[#18231C] block">Select Page to Customize</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setPageDropdownOpen((prev) => !prev)}
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs font-semibold text-[#18231C] text-left focus:outline-none focus:border-[#1B3826]"
              >
                <span className="truncate">{PAGE_LABELS[activePageKey]}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#8C6D37] shrink-0 transition-transform ${
                    pageDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {pageDropdownOpen && (
                <div className="absolute left-0 right-0 mt-1.5 max-h-64 overflow-y-auto rounded-2xl bg-white border border-[#D5CEBF] shadow-xl p-1.5 z-30 space-y-1">
                  {Object.keys(PAGE_LABELS).map((pKey) => (
                    <button
                      key={pKey}
                      type="button"
                      onClick={() => {
                        setActivePageKey(pKey);
                        setPageDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                        activePageKey === pKey
                          ? 'bg-[#1B3826] text-white font-semibold'
                          : 'text-[#4A574E] hover:bg-[#FAF8F5]'
                      }`}
                    >
                      {PAGE_LABELS[pKey]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Desktop / Laptop Full-Height Sidebar List */}
          <div className="hidden lg:block lg:col-span-4 bg-white rounded-3xl border border-[#D5CEBF] p-5 space-y-2">
            <h3 className="font-serif text-lg font-bold text-[#18231C] mb-2">Select Page</h3>
            {Object.keys(PAGE_LABELS).map((pKey) => (
              <button
                key={pKey}
                type="button"
                onClick={() => setActivePageKey(pKey)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                  activePageKey === pKey
                    ? 'bg-[#1B3826] text-white border-[#1B3826]'
                    : 'bg-[#FAF8F5] text-[#4A574E] border-[#DFD8CC] hover:bg-[#EDE7DC]'
                }`}
              >
                {PAGE_LABELS[pKey]}
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 bg-white rounded-3xl border border-[#D5CEBF] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-xl font-bold text-[#18231C]">
                Page Header: {PAGE_LABELS[activePageKey]}
              </h3>
              <SaveResetButtons
                isSaving={isSaving}
                onSave={() => handleSaveChanges(draft)}
                onReset={() => setResetModal({ id: 'innerPage', label: PAGE_LABELS[activePageKey] || activePageKey })}
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#526055] block mb-1">Eyebrow Label</label>
              <input
                type="text"
                value={activePageCfg.eyebrow || ''}
                onChange={(e) =>
                  updateFormData((d) => {
                    if (!d.pages[activePageKey]) d.pages[activePageKey] = {};
                    d.pages[activePageKey].eyebrow = e.target.value;
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#526055] block mb-1">Page Title (H1)</label>
              <input
                type="text"
                value={activePageCfg.title || ''}
                onChange={(e) =>
                  updateFormData((d) => {
                    if (!d.pages[activePageKey]) d.pages[activePageKey] = {};
                    d.pages[activePageKey].title = e.target.value;
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#526055] block mb-1">Page Subtitle / Description</label>
              <textarea
                rows={4}
                value={activePageCfg.subtitle || ''}
                onChange={(e) =>
                  updateFormData((d) => {
                    if (!d.pages[activePageKey]) d.pages[activePageKey] = {};
                    d.pages[activePageKey].subtitle = e.target.value;
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
              />
            </div>

            <InnerPageContentEditor
              pageKey={activePageKey}
              pageCfg={activePageCfg}
              updatePage={(fn) =>
                updateFormData((d) => {
                  if (!d.pages[activePageKey]) d.pages[activePageKey] = {};
                  fn(d.pages[activePageKey]);
                })
              }
            />
          </div>
        </div>
      )}

      {/* Per-Section Reset Confirmation Dialog */}
      {resetModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setResetModal(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl border border-[#D5CEBF] shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                <RotateCcw className="w-5 h-5 text-[#8C6D37]" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#18231C]">
                  Reset {resetModal.label}?
                </h3>
                <p className="text-xs text-[#526055] mt-1 leading-relaxed">
                  Only <strong>{resetModal.label}</strong> will be restored to its official GOPCA default values. All other sections and pages will remain unchanged.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#EDE7DC]">
              <button
                type="button"
                onClick={() => setResetModal(null)}
                className="px-4 py-2 text-xs font-semibold text-[#526055] bg-[#FAF8F5] border border-[#D5CEBF] rounded-xl hover:bg-[#EDE7DC] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors"
              >
                Yes, Reset Section
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
