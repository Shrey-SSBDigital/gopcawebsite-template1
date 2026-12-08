import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Save, RotateCcw, FileText } from 'lucide-react';
import { api } from '../../services/api';
import { LoadingSpinner } from '../common/LoadingSpinner';

const PAGE_LABELS = {
  about: 'About GOPCA',
  services: 'Statutory Services',
  policy: 'Quality & Impartiality Policy',
  accreditation: 'APEDA Accreditation',
  certification: 'Certification Procedure',
  'internal-standard': 'GOPCA Internal Standard',
  'npop-standard': 'NPOP 8th Edition',
  'other-standards': 'Other Standards (EU / USDA / FSSAI)',
  'payment-qr': 'Fee Payment & QR Code',
  'ics-circular': 'ICS / OGG Circular (NPOP 2024)',
  'organic-farming': 'Organic / Natural Farming',
  rti: 'RTI Disclosures',
  videos: 'Video Documentaries'
};

export const PageContentTab = () => {
  const [pages, setPages] = useState([]);
  const [selectedKey, setSelectedKey] = useState('about');
  const [eyebrow, setEyebrow] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [dataJson, setDataJson] = useState('{}');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadPages = async () => {
    setLoading(true);
    try {
      const res = await api.getPages();
      if (Array.isArray(res?.pages)) {
        setPages(res.pages);
        const current = res.pages.find((p) => p.key === selectedKey) || res.pages[0];
        if (current) {
          setSelectedKey(current.key);
          setEyebrow(current.eyebrow || '');
          setTitle(current.title || '');
          setSubtitle(current.subtitle || '');
          setDataJson(JSON.stringify(current.data || {}, null, 2));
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
      setDataJson(JSON.stringify(found.data || {}, null, 2));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    let parsedData;
    try {
      parsedData = JSON.parse(dataJson || '{}');
    } catch {
      toast.error('Page Content JSON is invalid. Please check syntax.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.updatePageContent(selectedKey, {
        eyebrow,
        title,
        subtitle,
        data: parsedData
      });
      if (res?.page) {
        setPages((prev) => prev.map((p) => (p.key === selectedKey ? res.page : p)));
      }
      toast.success(`"${PAGE_LABELS[selectedKey] || selectedKey}" saved to database.`);
    } catch (err) {
      toast.error(err?.message || 'Failed to save page content.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm(`Reset "${PAGE_LABELS[selectedKey] || selectedKey}" back to default content in database?`)) return;
    setSaving(true);
    try {
      const res = await api.resetPageContent(selectedKey);
      if (res?.page) {
        setPages((prev) => prev.map((p) => (p.key === selectedKey ? res.page : p)));
        setEyebrow(res.page.eyebrow || '');
        setTitle(res.page.title || '');
        setSubtitle(res.page.subtitle || '');
        setDataJson(JSON.stringify(res.page.data || {}, null, 2));
      }
      toast.success('Page reset to default content.');
    } catch (err) {
      toast.error(err?.message || 'Failed to reset page content.');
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
            Page Content Manager (DB-Backed)
          </h2>
          <p className="text-xs text-[#6A786F]">
            Edit the content of individual public pages directly in MongoDB. Each public page fetches its own record from /api/pages/:key.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1B3826] bg-white border border-[#DFD8CC] rounded-xl hover:bg-[#FAF8F5] disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Page</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#D5CEBF] p-3 space-y-1 h-fit">
          <div className="px-3 py-2 text-[11px] font-mono uppercase tracking-wider text-[#8C6D37] font-bold">
            Select Public Page ({pages.length})
          </div>
          {pages.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => handleSelectPage(p.key)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 transition-colors ${
                selectedKey === p.key
                  ? 'bg-[#1B3826] text-white'
                  : 'text-[#38463D] hover:bg-[#FAF8F5]'
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{PAGE_LABELS[p.key] || p.key}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSave} className="lg:col-span-8 bg-white rounded-2xl border border-[#D5CEBF] p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-[#6A786F] uppercase mb-1">Eyebrow</label>
              <input
                type="text"
                value={eyebrow}
                onChange={(e) => setEyebrow(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs text-[#18231C]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#6A786F] uppercase mb-1">Page Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs text-[#18231C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#6A786F] uppercase mb-1">Subtitle</label>
            <textarea
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs text-[#18231C]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#6A786F] uppercase mb-1">
              Structured Content (JSON)
            </label>
            <textarea
              rows={16}
              value={dataJson}
              onChange={(e) => setDataJson(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl font-mono text-xs text-[#18231C]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5 text-[#D4A373]" />
              <span>{saving ? 'Saving...' : 'Save Page Content'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
