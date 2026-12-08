import React, { useState, useMemo, useEffect } from 'react';
import { api } from '../services/api';
import { useSiteConfig } from '../context/SiteConfigContext';
import { LoadingSpinner } from './common/LoadingSpinner';
import { Download, Search, FileCheck } from 'lucide-react';
import { triggerDocumentDownload } from '../utils/fileDownload';

const CATEGORY_FILTERS = [
  { label: 'All', value: 'All' },
  { label: 'Application Form', value: 'Application Form' },
  { label: 'Guideline & Standard', value: 'Guideline & Standard' },
  { label: 'Other', value: 'Other' }
];

export const DownloadsSection = ({ initialDownloads = null }) => {
  const { siteConfig } = useSiteConfig();
  const [downloads, setDownloads] = useState(Array.isArray(initialDownloads) ? initialDownloads : []);
  const [loading, setLoading] = useState(!Array.isArray(initialDownloads));

  useEffect(() => {
    if (Array.isArray(initialDownloads)) {
      setDownloads(initialDownloads);
      setLoading(false);
      return;
    }
    setLoading(true);
    api.getDownloads()
      .then((res) => {
        if (Array.isArray(res?.downloads)) setDownloads(res.downloads);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [initialDownloads]);
  const dlCfg = siteConfig?.sections?.downloads || {};
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);

  const filteredDownloads = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return downloads.filter((d) => {
      const matchesCat =
        selectedCategory === 'All' || (d.category || 'Application Form') === selectedCategory;
      const matchesSearch =
        !term ||
        (d.title || '').toLowerCase().includes(term) ||
        (d.subtitle || '').toLowerCase().includes(term) ||
        (d.category || '').toLowerCase().includes(term);
      return matchesCat && matchesSearch;
    });
  }, [downloads, selectedCategory, searchTerm]);

  const handleDownload = (item) => {
    const itemId = item.id || item._id;
    setDownloadingId(itemId);
    triggerDocumentDownload(item);
    setTimeout(() => {
      setDownloadingId(null);
    }, 1500);
  };

  return (
    <section id="downloads" className="py-4 bg-[#FAF8F5] border-b border-[#E3DBD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-[0.2em] text-[#8C6D37] font-semibold mb-2">
              {dlCfg.eyebrow || 'Statutory Resources'}
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#17221A] leading-tight mb-2">
              {dlCfg.title || 'Documents & Prescribed Forms'}
            </h2>
            <p className="text-xs sm:text-sm text-[#47544B] leading-relaxed">
              {dlCfg.description || 'Official application packages, internal control checklists, Farm Diary baselines, and NPOP guidelines issued by GOPCA.'}
            </p>
          </div>

          <div className="flex flex-col md:items-end gap-3 w-full md:w-auto">
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORY_FILTERS.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs transition-colors ${
                    selectedCategory === cat.value
                      ? 'bg-[#1B3826] text-white font-semibold shadow-xs'
                      : 'bg-white text-[#4A574D] border border-[#DFD8CC] hover:bg-[#F2EDE2]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search documents..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs text-[#1F2621] placeholder-[#8A978E] focus:outline-none focus:border-[#1B3826]"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading documents..." />
        ) : (
          <>
        {/* Mobile Cards (< md) */}
        <div className="md:hidden space-y-3">
          {filteredDownloads.map((item, idx) => {
            const itemId = item.id || item._id || idx;
            return (
              <div
                key={itemId}
                className="bg-white rounded-2xl border border-[#D5CEBF] p-4 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#8C6D37] font-semibold">
                    #{idx + 1}
                  </span>
                  <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#EBF2ED] text-[#1B3826] text-[11px] font-medium">
                    {item.category || 'Document'}
                  </span>
                </div>

                <div>
                  <h3 className="font-semibold text-sm text-[#18231C] leading-snug">
                    {item.title}
                  </h3>
                  {item.subtitle && (
                    <p className="text-xs text-[#526055] mt-1 leading-relaxed">
                      {item.subtitle}
                    </p>
                  )}
                </div>

                <div className="pt-2.5 border-t border-[#EDE7DC] flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-[#526055]">
                    {item.filesize || '—'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDownload(item)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1B3826] bg-[#FAF8F5] border border-[#DFD8CC] rounded-lg hover:bg-[#1B3826] hover:text-white transition-all shadow-2xs"
                  >
                    {downloadingId === itemId ? (
                      <>
                        <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Downloaded</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
          {filteredDownloads.length === 0 && (
            <div className="bg-white rounded-2xl border border-[#D5CEBF] py-10 px-4 text-center text-xs text-[#718075]">
              No documents available yet.
            </div>
          )}
        </div>

        {/* Tablet & Desktop Table (md+) */}
        <div className="hidden md:block bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm min-w-[640px]">
              <thead className="bg-[#FAF8F5] text-[#6A786F] text-[11px] uppercase tracking-wider border-b border-[#EDE7DC]">
                <tr>
                  <th className="py-3.5 px-4 sm:px-6 w-20">Sr. No</th>
                  <th className="py-3.5 px-4 sm:px-6">Document</th>
                  <th className="py-3.5 px-4 sm:px-6 w-48">Category</th>
                  <th className="py-3.5 px-4 sm:px-6 w-28">File Size</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right w-40">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE7DC]">
                {filteredDownloads.map((item, idx) => {
                  const itemId = item.id || item._id || idx;
                  return (
                    <tr key={itemId} className="hover:bg-[#FAF8F5] transition-colors">
                      <td className="py-4 px-4 sm:px-6 font-mono text-xs text-[#8C6D37] font-semibold">
                        {idx + 1}
                      </td>
                      <td className="py-4 px-4 sm:px-6">
                        <div className="font-semibold text-[#18231C]">{item.title}</div>
                        {item.subtitle && (
                          <div className="text-xs text-[#526055] mt-0.5">{item.subtitle}</div>
                        )}
                      </td>
                      <td className="py-4 px-4 sm:px-6">
                        {item.category ? (
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-[#EBF2ED] text-[#1B3826] text-[11px] font-medium whitespace-nowrap">
                            {item.category}
                          </span>
                        ) : (
                          <span className="text-[#8A978E]">—</span>
                        )}
                      </td>
                      <td className="py-4 px-4 sm:px-6 font-mono text-xs text-[#526055] whitespace-nowrap">
                        {item.filesize || '—'}
                      </td>
                      <td className="py-4 px-4 sm:px-6 text-right">
                        <button
                          type="button"
                          onClick={() => handleDownload(item)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1B3826] bg-[#FAF8F5] border border-[#DFD8CC] rounded-lg hover:bg-[#1B3826] hover:text-white transition-all shadow-2xs"
                        >
                          {downloadingId === itemId ? (
                            <>
                              <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Downloaded</span>
                            </>
                          ) : (
                            <>
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredDownloads.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 px-4 text-center text-xs sm:text-sm text-[#718075]">
                      No documents available yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
          </>
        )}
      </div>
    </section>
  );
};
