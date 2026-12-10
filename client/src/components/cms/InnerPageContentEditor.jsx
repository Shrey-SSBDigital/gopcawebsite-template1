import React, { useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';

export const InnerPageContentEditor = ({ pageKey, pageCfg, updatePage }) => {
  const [certTabIdx, setCertTabIdx] = useState(0);

  if (pageKey === 'certification') {
    const buildInitialTabs = (cfg) => [
      {
        id: 'individual',
        label: cfg.individualTabLabel || 'Individual',
        heading: 'Individual Certification Procedure',
        sections: cfg.individualSections || []
      },
      {
        id: 'ics',
        label: cfg.groupTabLabel || 'Group Certification (ICS)',
        heading: 'PROCEDURE FOR GROWER GROUP CERTIFICATION',
        sections: cfg.groupSections || []
      }
    ];

    const tabs =
      Array.isArray(pageCfg.tabs) && pageCfg.tabs.length > 0
        ? pageCfg.tabs
        : buildInitialTabs(pageCfg);
    const safeIdx = Math.min(certTabIdx, Math.max(0, tabs.length - 1));
    const currentTab = tabs[safeIdx] || { id: 'tab-0', label: '', heading: '', sections: [] };
    const sections = currentTab.sections || [];

    const ensureTabs = (p) => {
      if (!Array.isArray(p.tabs) || p.tabs.length === 0) {
        p.tabs = buildInitialTabs(p);
      }
    };

    return (
      <div className="space-y-4 pt-4 border-t border-[#EDE7DC]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab, idx) => (
              <button
                key={tab.id || idx}
                type="button"
                onClick={() => setCertTabIdx(idx)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                  safeIdx === idx
                    ? 'bg-[#1B3826] text-white border-[#1B3826]'
                    : 'bg-[#FAF8F5] text-[#4A574E] border-[#DFD8CC]'
                }`}
              >
                {tab.label || `Tab ${idx + 1}`} ({(tab.sections || []).length})
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              updatePage((p) => {
                ensureTabs(p);
                if (!Array.isArray(p.tabs[safeIdx].sections)) p.tabs[safeIdx].sections = [];
                p.tabs[safeIdx].sections.push({ title: 'New Section', paragraphs: ['Enter section content here...'] });
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EBF2ED] text-[#1B3826] text-xs font-semibold hover:bg-[#DCE8E0]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Section</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-semibold text-[#526055] block mb-1">Tab Label</label>
            <input
              type="text"
              value={currentTab.label || ''}
              onChange={(e) =>
                updatePage((p) => {
                  ensureTabs(p);
                  p.tabs[safeIdx].label = e.target.value;
                })
              }
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#526055] block mb-1">Tab Heading</label>
            <input
              type="text"
              value={currentTab.heading || ''}
              onChange={(e) =>
                updatePage((p) => {
                  ensureTabs(p);
                  p.tabs[safeIdx].heading = e.target.value;
                })
              }
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
            />
          </div>
        </div>

        <div className="space-y-4">
          {sections.map((sec, idx) => (
            <div key={idx} className="p-4 rounded-2xl border border-[#DFD8CC] bg-[#FAF8F5] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={sec.title || ''}
                  onChange={(e) =>
                    updatePage((p) => {
                      ensureTabs(p);
                      p.tabs[safeIdx].sections[idx].title = e.target.value;
                    })
                  }
                  placeholder="Section Title"
                  className="flex-1 px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={() =>
                    updatePage((p) => {
                      ensureTabs(p);
                      p.tabs[safeIdx].sections.splice(idx, 1);
                    })
                  }
                  className="p-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                  title="Delete Section"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <label className="text-[10px] font-semibold text-[#6A786F] block mb-1">
                  Paragraphs (separate multiple paragraphs with a blank line)
                </label>
                <textarea
                  rows={5}
                  value={(sec.paragraphs || []).join('\n\n')}
                  onChange={(e) =>
                    updatePage((p) => {
                      ensureTabs(p);
                      p.tabs[safeIdx].sections[idx].paragraphs = e.target.value
                        .split(/\n\s*\n/)
                        .map((s) => s.trim())
                        .filter(Boolean);
                    })
                  }
                  className="w-full min-h-[110px] px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (pageKey === 'about') {
    return (
      <div className="space-y-3 pt-4 border-t border-[#EDE7DC]">
        <div className="text-xs font-bold text-[#18231C]">About Page Content</div>
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">Main Section Heading</label>
          <input
            type="text"
            value={pageCfg.sectionTitle || ''}
            onChange={(e) => updatePage((p) => { p.sectionTitle = e.target.value; })}
            className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
          />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">Main Body Paragraph</label>
          <textarea
            rows={5}
            value={pageCfg.bodyParagraph || ''}
            onChange={(e) => updatePage((p) => { p.bodyParagraph = e.target.value; })}
            className="w-full min-h-[110px] px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-2">
            <input
              type="text"
              value={pageCfg.visionTitle || ''}
              onChange={(e) => updatePage((p) => { p.visionTitle = e.target.value; })}
              placeholder="Vision Title"
              className="w-full px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-semibold"
            />
            <textarea
              rows={4}
              value={pageCfg.visionText || ''}
              onChange={(e) => updatePage((p) => { p.visionText = e.target.value; })}
              placeholder="Vision text..."
              className="w-full px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs resize-y"
            />
          </div>
          <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-2">
            <input
              type="text"
              value={pageCfg.missionTitle || ''}
              onChange={(e) => updatePage((p) => { p.missionTitle = e.target.value; })}
              placeholder="Mission Title"
              className="w-full px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-semibold"
            />
            <textarea
              rows={4}
              value={pageCfg.missionText || ''}
              onChange={(e) => updatePage((p) => { p.missionText = e.target.value; })}
              placeholder="Mission text..."
              className="w-full px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs resize-y"
            />
          </div>
        </div>
      </div>
    );
  }

  if (pageKey === 'services') {
    return (
      <div className="space-y-3 pt-4 border-t border-[#EDE7DC]">
        <div className="text-xs font-bold text-[#18231C]">Services Content</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-semibold text-[#526055] block mb-1">Section Title</label>
            <input
              type="text"
              value={pageCfg.sectionTitle || ''}
              onChange={(e) => updatePage((p) => { p.sectionTitle = e.target.value; })}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#526055] block mb-1">Section Intro</label>
            <input
              type="text"
              value={pageCfg.sectionIntro || ''}
              onChange={(e) => updatePage((p) => { p.sectionIntro = e.target.value; })}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
            />
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#18231C]">Service Cards ({(pageCfg.cards || []).length})</span>
            <button
              type="button"
              onClick={() => updatePage((p) => { if (!Array.isArray(p.cards)) p.cards = []; p.cards.push({ title: 'New Service', items: [], desc: '' }); })}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF2ED] text-[#1B3826] text-[11px] font-semibold"
            >
              <Plus className="w-3 h-3" /> Add Card
            </button>
          </div>
          {(pageCfg.cards || []).map((card, idx) => (
            <div key={idx} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={card.title || ''}
                  onChange={(e) => updatePage((p) => { p.cards[idx].title = e.target.value; })}
                  placeholder="Card Title"
                  className="flex-1 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() => updatePage((p) => { p.cards.splice(idx, 1); })}
                  className="p-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200"
                  title="Delete Card"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={(card.items || []).join('\n')}
                onChange={(e) => updatePage((p) => { p.cards[idx].items = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean); })}
                placeholder="Bullet items (one per line)"
                className="w-full px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs resize-y"
              />
              <textarea
                rows={3}
                value={card.desc || ''}
                onChange={(e) => updatePage((p) => { p.cards[idx].desc = e.target.value; })}
                placeholder="Card description..."
                className="w-full px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs resize-y"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (pageKey === 'policy') {
    return (
      <div className="space-y-3 pt-4 border-t border-[#EDE7DC]">
        <div className="text-xs font-bold text-[#18231C]">Quality &amp; Impartiality Policy Content</div>
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">Quality Policy Quote</label>
          <textarea
            rows={4}
            value={pageCfg.quoteText || ''}
            onChange={(e) => updatePage((p) => { p.quoteText = e.target.value; })}
            className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
          />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">Charter Heading</label>
          <input
            type="text"
            value={pageCfg.heading || ''}
            onChange={(e) => updatePage((p) => { p.heading = e.target.value; })}
            className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
          />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">Charter Intro</label>
          <textarea
            rows={3}
            value={pageCfg.intro || ''}
            onChange={(e) => updatePage((p) => { p.intro = e.target.value; })}
            className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs resize-y"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold text-[#526055]">Impartiality Principles ({(pageCfg.principles || []).length})</label>
            <button
              type="button"
              onClick={() => updatePage((p) => { if (!Array.isArray(p.principles)) p.principles = []; p.principles.push(''); })}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF2ED] text-[#1B3826] text-[11px] font-semibold"
            >
              <Plus className="w-3 h-3" /> Add Principle
            </button>
          </div>
          {(pageCfg.principles || []).map((pr, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={pr || ''}
                onChange={(e) => updatePage((p) => { p.principles[idx] = e.target.value; })}
                placeholder={`Principle #${idx + 1}`}
                className="flex-1 px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
              />
              <button
                type="button"
                onClick={() => updatePage((p) => { p.principles.splice(idx, 1); })}
                className="p-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200"
                title="Delete Principle"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (pageKey === 'accreditation') {
    return (
      <div className="space-y-3 pt-4 border-t border-[#EDE7DC]">
        <div className="text-xs font-bold text-[#18231C]">Accreditation Details</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-semibold text-[#526055] block mb-1">Accreditation Number</label>
            <input
              type="text"
              value={pageCfg.accreditationNumber || ''}
              onChange={(e) => updatePage((p) => { p.accreditationNumber = e.target.value; })}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#526055] block mb-1">Validity Badge</label>
            <input
              type="text"
              value={pageCfg.validUntil || ''}
              onChange={(e) => updatePage((p) => { p.validUntil = e.target.value; })}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
            />
          </div>
        </div>
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">Description</label>
          <textarea
            rows={4}
            value={pageCfg.description || ''}
            onChange={(e) => updatePage((p) => { p.description = e.target.value; })}
            className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-semibold text-[#526055] block mb-1">Accredited Scopes</label>
            <input
              type="text"
              value={pageCfg.scopesValue || ''}
              onChange={(e) => updatePage((p) => { p.scopesValue = e.target.value; })}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
            />
          </div>
          <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">National Registry</label>
          <input
            type="text"
            value={pageCfg.registryValue || ''}
            onChange={(e) => updatePage((p) => { p.registryValue = e.target.value; })}
            className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
          />
        </div>
      </div>
    </div>
    );
  }

  if (pageKey === 'internal-standard') {
    const sections = pageCfg.sections || [];
    return (
      <div className="space-y-3 pt-4 border-t border-[#EDE7DC]">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-[#18231C]">Internal Standard Sections ({sections.length})</div>
          <button
            type="button"
            onClick={() => updatePage((p) => { p.sections = [...(p.sections || []), { title: 'New Standard Section', items: ['Clause 1'] }]; })}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EBF2ED] text-[#1B3826] text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Section</span>
          </button>
        </div>
        <div className="space-y-3">
          {sections.map((sec, idx) => (
            <div key={idx} className="p-3.5 rounded-2xl border border-[#DFD8CC] bg-[#FAF8F5] space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={sec.title || ''}
                  onChange={(e) => updatePage((p) => { p.sections[idx].title = e.target.value; })}
                  className="flex-1 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={() => updatePage((p) => { p.sections.splice(idx, 1); })}
                  className="p-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={4}
                value={(sec.items || []).join('\n')}
                onChange={(e) => updatePage((p) => { p.sections[idx].items = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean); })}
                placeholder="Standard clauses (one per line)"
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (pageKey === 'npop-standard') {
    const directives = pageCfg.directives || [];
    return (
      <div className="space-y-3 pt-4 border-t border-[#EDE7DC]">
        <div className="text-xs font-bold text-[#18231C]">NPOP 8th Edition Content</div>
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">Heading</label>
          <input
            type="text"
            value={pageCfg.heading || ''}
            onChange={(e) => updatePage((p) => { p.heading = e.target.value; })}
            className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
          />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">Intro Paragraph</label>
          <textarea
            rows={4}
            value={pageCfg.intro || ''}
            onChange={(e) => updatePage((p) => { p.intro = e.target.value; })}
            className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs resize-y"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold text-[#526055]">Chapters &amp; Directives ({directives.length})</label>
            <button
              type="button"
              onClick={() => updatePage((p) => { if (!Array.isArray(p.directives)) p.directives = []; p.directives.push(''); })}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF2ED] text-[#1B3826] text-[11px] font-semibold"
            >
              <Plus className="w-3 h-3" /> Add Directive
            </button>
          </div>
          {directives.map((dir, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={dir || ''}
                onChange={(e) => updatePage((p) => { p.directives[idx] = e.target.value; })}
                placeholder={`Directive #${idx + 1}`}
                className="flex-1 px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
              />
              <button
                type="button"
                onClick={() => updatePage((p) => { p.directives.splice(idx, 1); })}
                className="p-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200"
                title="Delete Directive"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (pageKey === 'other-standards') {
    return (
      <div className="space-y-3 pt-4 border-t border-[#EDE7DC]">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-[#18231C]">Other Standards Cards ({(pageCfg.cards || []).length})</div>
          <button
            type="button"
            onClick={() => updatePage((p) => { if (!Array.isArray(p.cards)) p.cards = []; p.cards.push({ badge: 'STANDARD', title: 'New Standard', description: '' }); })}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF2ED] text-[#1B3826] text-[11px] font-semibold"
          >
            <Plus className="w-3 h-3" /> Add Card
          </button>
        </div>
        {(pageCfg.cards || []).map((c, idx) => (
          <div key={idx} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={c.badge || ''}
                onChange={(e) => updatePage((p) => { p.cards[idx].badge = e.target.value; })}
                placeholder="Badge"
                className="w-1/3 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-mono"
              />
              <input
                type="text"
                value={c.title || ''}
                onChange={(e) => updatePage((p) => { p.cards[idx].title = e.target.value; })}
                placeholder="Title"
                className="flex-1 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-semibold"
              />
              <button
                type="button"
                onClick={() => updatePage((p) => { p.cards.splice(idx, 1); })}
                className="p-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200"
                title="Delete Card"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <textarea
              rows={3}
              value={c.description || ''}
              onChange={(e) => updatePage((p) => { p.cards[idx].description = e.target.value; })}
              placeholder="Description..."
              className="w-full px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs resize-y"
            />
          </div>
        ))}
      </div>
    );
  }

  if (pageKey === 'payment-qr') {
    return (
      <div className="space-y-3 pt-4 border-t border-[#EDE7DC]">
        <div className="text-xs font-bold text-[#18231C]">Bank Details &amp; QR Code</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            ['bankName', 'Bank Name'],
            ['accountName', 'Account Name'],
            ['accountNumber', 'Account Number'],
            ['ifscCode', 'IFSC Code'],
            ['branch', 'Branch'],
            ['qrTitle', 'QR Card Title'],
            ['upiId', 'UPI ID']
          ].map(([k, label]) => (
            <div key={k}>
              <label className="text-[11px] font-semibold text-[#526055] block mb-1">{label}</label>
              <input
                type="text"
                value={pageCfg[k] || ''}
                onChange={(e) => updatePage((p) => { p[k] = e.target.value; })}
                placeholder={k === 'upiId' ? 'e.g. gopca@sbi' : undefined}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
              />
            </div>
          ))}
        </div>
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">QR Image URL or Upload</label>
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={pageCfg.qrImageUrl || ''}
              onChange={(e) => updatePage((p) => { p.qrImageUrl = e.target.value; })}
              className="flex-1 px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
            />
            <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#EBF2ED] text-[#1B3826] rounded-xl text-xs font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload QR</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => updatePage((p) => { p.qrImageUrl = String(reader.result || ''); });
                  reader.readAsDataURL(file);
                }}
              />
            </label>
          </div>
        </div>
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">Payment Instructions (one per line)</label>
          <textarea
            rows={4}
            value={(pageCfg.instructions || []).join('\n')}
            onChange={(e) => updatePage((p) => { p.instructions = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean); })}
            className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs resize-y"
          />
        </div>
      </div>
    );
  }

  if (pageKey === 'rti') {
    return (
      <div className="space-y-3 pt-4 border-t border-[#EDE7DC]">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-[#18231C]">RTI Officers ({(pageCfg.officers || []).length})</div>
          <button
            type="button"
            onClick={() => updatePage((p) => { if (!Array.isArray(p.officers)) p.officers = []; p.officers.push({ role: '', name: '', designation: '', contact: '', email: '', office: '' }); })}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF2ED] text-[#1B3826] text-[11px] font-semibold"
          >
            <Plus className="w-3 h-3" /> Add Officer
          </button>
        </div>
        {(pageCfg.officers || []).map((off, idx) => (
          <div key={idx} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={off.role || ''}
                onChange={(e) => updatePage((p) => { p.officers[idx].role = e.target.value; })}
                placeholder="Role"
                className="flex-1 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-semibold"
              />
              <button
                type="button"
                onClick={() => updatePage((p) => { p.officers.splice(idx, 1); })}
                className="p-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200"
                title="Delete Officer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={off.name || ''}
                onChange={(e) => updatePage((p) => { p.officers[idx].name = e.target.value; })}
                placeholder="Name"
                className="px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs"
              />
              <input
                type="text"
                value={off.designation || ''}
                onChange={(e) => updatePage((p) => { p.officers[idx].designation = e.target.value; })}
                placeholder="Designation"
                className="px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs"
              />
              <input
                type="text"
                value={off.contact || ''}
                onChange={(e) => updatePage((p) => { p.officers[idx].contact = e.target.value; })}
                placeholder="Contact"
                className="px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs"
              />
              <input
                type="text"
                value={off.email || ''}
                onChange={(e) => updatePage((p) => { p.officers[idx].email = e.target.value; })}
                placeholder="Email"
                className="px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs"
              />
              <input
                type="text"
                value={off.office || ''}
                onChange={(e) => updatePage((p) => { p.officers[idx].office = e.target.value; })}
                placeholder="Office"
                className="sm:col-span-2 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs"
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (pageKey === 'ics-circular') {
    return (
      <div className="space-y-4 pt-4 border-t border-[#EDE7DC]">
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">Circular Subject Line</label>
          <input
            type="text"
            value={pageCfg.subject || ''}
            onChange={(e) => updatePage((p) => { p.subject = e.target.value; })}
            className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
          />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">Introductory Paragraph</label>
          <textarea
            rows={4}
            value={pageCfg.intro || ''}
            onChange={(e) => updatePage((p) => { p.intro = e.target.value; })}
            className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs resize-y"
          />
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#18231C]">Circular Sections ({(pageCfg.sections || []).length})</span>
            <button
              type="button"
              onClick={() => updatePage((p) => { if (!Array.isArray(p.sections)) p.sections = []; p.sections.push({ heading: 'New Section', text: '' }); })}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF2ED] text-[#1B3826] text-[11px] font-semibold"
            >
              <Plus className="w-3 h-3" /> Add Section
            </button>
          </div>
          {(pageCfg.sections || []).map((sec, idx) => (
            <div key={idx} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={sec.heading || ''}
                  onChange={(e) => updatePage((p) => { p.sections[idx].heading = e.target.value; })}
                  placeholder="Section Heading"
                  className="flex-1 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={() => updatePage((p) => { p.sections.splice(idx, 1); })}
                  className="p-1.5 rounded-lg bg-rose-50 text-rose-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={4}
                value={sec.text || ''}
                onChange={(e) => updatePage((p) => { p.sections[idx].text = e.target.value; })}
                placeholder="Section text..."
                className="w-full px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs resize-y"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#DFD8CC] text-xs text-[#526055]">
      This page&apos;s records/items are managed in its dedicated CMS Registry or Media tab, while its header and description are customized above.
    </div>
  );
};
