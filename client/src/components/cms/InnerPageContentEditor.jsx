import React, { useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';

export const InnerPageContentEditor = ({ pageKey, pageCfg, updatePage }) => {
  const [certTab, setCertTab] = useState('individual');

  if (pageKey === 'certification') {
    const sectionsKey = certTab === 'individual' ? 'individualSections' : 'groupSections';
    const sections = pageCfg[sectionsKey] || [];

    return (
      <div className="space-y-4 pt-4 border-t border-[#EDE7DC]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCertTab('individual')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                certTab === 'individual'
                  ? 'bg-[#1B3826] text-white border-[#1B3826]'
                  : 'bg-[#FAF8F5] text-[#4A574E] border-[#DFD8CC]'
              }`}
            >
              Individual Tab ({(pageCfg.individualSections || []).length})
            </button>
            <button
              type="button"
              onClick={() => setCertTab('group')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                certTab === 'group'
                  ? 'bg-[#1B3826] text-white border-[#1B3826]'
                  : 'bg-[#FAF8F5] text-[#4A574E] border-[#DFD8CC]'
              }`}
            >
              Group Certification (ICS) Tab ({(pageCfg.groupSections || []).length})
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              updatePage((p) => {
                if (!Array.isArray(p[sectionsKey])) p[sectionsKey] = [];
                p[sectionsKey].push({ title: 'New Section', paragraphs: ['Enter section content here...'] });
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
            <label className="text-[11px] font-semibold text-[#526055] block mb-1">Individual Tab Label</label>
            <input
              type="text"
              value={pageCfg.individualTabLabel || 'Individual'}
              onChange={(e) => updatePage((p) => { p.individualTabLabel = e.target.value; })}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#526055] block mb-1">Group Tab Label</label>
            <input
              type="text"
              value={pageCfg.groupTabLabel || 'Group Certification (ICS)'}
              onChange={(e) => updatePage((p) => { p.groupTabLabel = e.target.value; })}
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
                  onChange={(e) => updatePage((p) => { p[sectionsKey][idx].title = e.target.value; })}
                  placeholder="Section Title"
                  className="flex-1 px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={() => updatePage((p) => { p[sectionsKey].splice(idx, 1); })}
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
                      p[sectionsKey][idx].paragraphs = e.target.value
                        .split(/\n\s*\n/)
                        .map((s) => s.trim())
                        .filter(Boolean);
                    })
                  }
                  className="w-full min-h-[110px] px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
                />
              </div>

              {(sec.bullets || []).length > 0 && (
                <div>
                  <label className="text-[10px] font-semibold text-[#6A786F] block mb-1">
                    Bullet Points (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={(sec.bullets || []).join('\n')}
                    onChange={(e) =>
                      updatePage((p) => {
                        p[sectionsKey][idx].bullets = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean);
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
                  />
                </div>
              )}

              {(sec.afterParagraphs || []).length > 0 && (
                <div>
                  <label className="text-[10px] font-semibold text-[#6A786F] block mb-1">
                    Closing Paragraphs (separate with blank line)
                  </label>
                  <textarea
                    rows={4}
                    value={(sec.afterParagraphs || []).join('\n\n')}
                    onChange={(e) =>
                      updatePage((p) => {
                        p[sectionsKey][idx].afterParagraphs = e.target.value
                          .split(/\n\s*\n/)
                          .map((s) => s.trim())
                          .filter(Boolean);
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
                  />
                </div>
              )}

              {(sec.subSections || []).length > 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] font-semibold text-[#6A786F]">Sub-Sections</div>
                  {sec.subSections.map((sub, sIdx) => (
                    <div key={sIdx} className="p-2.5 bg-white rounded-xl border border-[#DFD8CC] space-y-1.5">
                      <input
                        type="text"
                        value={sub.heading || ''}
                        onChange={(e) => updatePage((p) => { p[sectionsKey][idx].subSections[sIdx].heading = e.target.value; })}
                        className="w-full px-2.5 py-1.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-lg text-xs font-semibold"
                      />
                      <textarea
                        rows={3}
                        value={sub.text || ''}
                        onChange={(e) => updatePage((p) => { p[sectionsKey][idx].subSections[sIdx].text = e.target.value; })}
                        className="w-full px-2.5 py-1.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-lg text-xs resize-y"
                      />
                    </div>
                  ))}
                </div>
              )}

              {sec.note !== undefined && (
                <div>
                  <label className="text-[10px] font-semibold text-[#6A786F] block mb-1">Important Note</label>
                  <textarea
                    rows={2}
                    value={sec.note || ''}
                    onChange={(e) => updatePage((p) => { p[sectionsKey][idx].note = e.target.value; })}
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs resize-y"
                  />
                </div>
              )}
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
          {(pageCfg.cards || []).map((card, idx) => (
            <div key={idx} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-2">
              <input
                type="text"
                value={card.title || ''}
                onChange={(e) => updatePage((p) => { p.cards[idx].title = e.target.value; })}
                className="w-full px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-semibold"
              />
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
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">Impartiality Principles (one per line)</label>
          <textarea
            rows={5}
            value={(pageCfg.principles || []).join('\n')}
            onChange={(e) => updatePage((p) => { p.principles = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean); })}
            className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
          />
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
        <div>
          <label className="text-[11px] font-semibold text-[#526055] block mb-1">Chapters &amp; Directives (one per line)</label>
          <textarea
            rows={5}
            value={(pageCfg.directives || []).join('\n')}
            onChange={(e) => updatePage((p) => { p.directives = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean); })}
            className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs resize-y"
          />
        </div>
      </div>
    );
  }

  if (pageKey === 'other-standards') {
    return (
      <div className="space-y-3 pt-4 border-t border-[#EDE7DC]">
        <div className="text-xs font-bold text-[#18231C]">Other Standards Cards &amp; Links</div>
        {(pageCfg.cards || []).map((c, idx) => (
          <div key={idx} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={c.badge || ''}
                onChange={(e) => updatePage((p) => { p.cards[idx].badge = e.target.value; })}
                className="px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-mono"
              />
              <input
                type="text"
                value={c.title || ''}
                onChange={(e) => updatePage((p) => { p.cards[idx].title = e.target.value; })}
                className="px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-semibold"
              />
            </div>
            <textarea
              rows={3}
              value={c.description || ''}
              onChange={(e) => updatePage((p) => { p.cards[idx].description = e.target.value; })}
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
            ['qrTitle', 'QR Card Title']
          ].map(([k, label]) => (
            <div key={k}>
              <label className="text-[11px] font-semibold text-[#526055] block mb-1">{label}</label>
              <input
                type="text"
                value={pageCfg[k] || ''}
                onChange={(e) => updatePage((p) => { p[k] = e.target.value; })}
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
        <div className="text-xs font-bold text-[#18231C]">RTI Officers</div>
        {(pageCfg.officers || []).map((off, idx) => (
          <div key={idx} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={off.role || ''}
              onChange={(e) => updatePage((p) => { p.officers[idx].role = e.target.value; })}
              placeholder="Role"
              className="px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-semibold"
            />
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
              className="px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs"
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#DFD8CC] text-xs text-[#526055]">
      This page&apos;s records/items are managed in its dedicated CMS Registry or Media tab, while its header and description are customized above.
    </div>
  );
};
