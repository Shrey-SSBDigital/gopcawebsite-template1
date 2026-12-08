import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, Save, Calendar } from 'lucide-react';
import { api } from '../../services/api';
import { usePagination, TablePagination } from '../common/TablePagination';
import { LoadingSpinner } from '../common/LoadingSpinner';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const buildDefaultRowsForYear = (year) => {
  const shortYear = String(year).slice(-2);
  return MONTHS.map((m) => ({
    month: `${m}-${shortYear}`,
    operators: '0',
    announced: '0',
    additional: '0',
    unannounced: '0',
    samples: '0'
  }));
};

export const InspectionPlanTab = () => {
  const [inspectionPlans, setInspectionPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const res = await api.getInspectionPlans();
      if (Array.isArray(res?.plans)) setInspectionPlans(res.plans);
    } catch (err) {
      toast.error(err?.message || 'Failed to load inspection plans.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const [selectedYear, setSelectedYear] = useState('2026');
  const [draftRows, setDraftRows] = useState([]);
  const [draftTitle, setDraftTitle] = useState('');
  const [showNewYearModal, setShowNewYearModal] = useState(false);
  const [newYearInput, setNewYearInput] = useState(String(new Date().getFullYear() + 1));
  const pagination = usePagination(draftRows, 12, selectedYear);

  useEffect(() => {
    if (inspectionPlans.length === 0) return;
    const found = inspectionPlans.find((p) => String(p.year) === String(selectedYear)) || inspectionPlans[0];
    if (found) {
      if (String(found.year) !== String(selectedYear)) {
        setSelectedYear(String(found.year));
      }
      setDraftTitle(found.title || `Annual Inspection Plan ${found.year}`);
      setDraftRows((found.rows || []).map((r) => ({ ...r })));
    }
  }, [inspectionPlans, selectedYear]);

  const handleCellChange = (idx, field, value) => {
    setDraftRows((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)));
  };

  const handleAddRow = () => {
    setDraftRows((prev) => [
      ...prev,
      {
        month: '',
        operators: '0',
        announced: '0',
        additional: '0',
        unannounced: '0',
        samples: '0'
      }
    ]);
  };

  const handleRemoveRow = (idx) => {
    setDraftRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSavePlan = async () => {
    if (!selectedYear) return;
    const cleanedRows = draftRows
      .filter((r) => String(r.month || '').trim())
      .map((r) => ({
        month: String(r.month).trim(),
        operators: String(r.operators ?? '0'),
        announced: String(r.announced ?? '0'),
        additional: String(r.additional ?? '0'),
        unannounced: String(r.unannounced ?? '0'),
        samples: String(r.samples ?? '0')
      }));

    try {
      await api.saveInspectionPlan({
        id: `plan-${selectedYear}`,
        year: selectedYear,
        title: draftTitle || `Annual Inspection Plan ${selectedYear}`,
        rows: cleanedRows
      });
      toast.success(`Inspection Plan ${selectedYear} saved.`);
      await loadPlans();
    } catch (err) {
      toast.error(err?.message || 'Failed to save inspection plan.');
    }
  };

  const handleCreateNewYear = async (e) => {
    e.preventDefault();
    const yr = String(newYearInput || '').trim();
    if (!yr) return;
    const existing = inspectionPlans.find((p) => String(p.year) === yr);
    if (existing) {
      setSelectedYear(yr);
      setShowNewYearModal(false);
      return;
    }

    const newPlan = {
      id: `plan-${yr}`,
      year: yr,
      title: `Annual Inspection Plan ${yr}`,
      rows: buildDefaultRowsForYear(yr)
    };
    try {
      await api.saveInspectionPlan(newPlan);
      toast.success(`Inspection Plan ${yr} created.`);
      setSelectedYear(yr);
      setShowNewYearModal(false);
      await loadPlans();
    } catch (err) {
      toast.error(err?.message || 'Failed to create inspection plan.');
    }
  };

  const handleDeleteYear = async () => {
    if (!selectedYear) return;
    if (!confirm(`Delete the entire Annual Inspection Plan for ${selectedYear}?`)) return;
    try {
      await api.deleteInspectionPlan(selectedYear);
      toast.success(`Inspection Plan ${selectedYear} deleted.`);
      await loadPlans();
    } catch (err) {
      toast.error(err?.message || 'Failed to delete inspection plan.');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading inspection plans..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            Annual Inspection Plans (Year-wise)
          </h2>
          <p className="text-xs text-[#6A786F]">
            Manage separate monthly audit and sampling schedules for each year stored in MongoDB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowNewYearModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1B3826] bg-white border border-[#1B3826]/30 rounded-xl hover:bg-[#EBF2ED] transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[#8C6D37]" />
            <span>New Year Plan</span>
          </button>

          <button
            type="button"
            onClick={handleSavePlan}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors"
          >
            <Save className="w-3.5 h-3.5 text-[#D4A373]" />
            <span>Save {selectedYear} Plan</span>
          </button>
        </div>
      </div>

      {/* Year Selector Bar */}
      <div className="bg-white rounded-2xl border border-[#D5CEBF] p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A786F] mr-1">
            <Calendar className="w-3.5 h-3.5 text-[#8C6D37]" />
            <span>Select Year:</span>
          </span>
          {inspectionPlans.map((plan) => (
            <button
              key={plan.year}
              type="button"
              onClick={() => setSelectedYear(String(plan.year))}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold transition-colors ${
                String(selectedYear) === String(plan.year)
                  ? 'bg-[#1B3826] text-white shadow-xs'
                  : 'bg-[#FAF8F5] text-[#445248] border border-[#DFD8CC] hover:bg-[#EFEAE0]'
              }`}
            >
              {plan.year}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddRow}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#1B3826] bg-[#EBF2ED] border border-[#CDE0D3] rounded-xl hover:bg-[#DCE9E0]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Month Row</span>
          </button>
          {inspectionPlans.length > 1 && (
            <button
              type="button"
              onClick={handleDeleteYear}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-100"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete {selectedYear}</span>
            </button>
          )}
        </div>
      </div>

      {/* Editable Plan Table */}
      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
        <div className="px-5 py-3.5 bg-[#FAF8F5] border-b border-[#EDE7DC] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <input
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            className="font-serif text-base font-bold text-[#18231C] bg-transparent border-b border-transparent focus:border-[#8C6D37] focus:outline-none"
          />
          <span className="text-[11px] font-mono text-[#718075]">
            {draftRows.length} rows in {selectedYear}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[760px]">
            <thead className="bg-[#FAF8F5] text-[#6A786F] text-[11px] uppercase tracking-wider border-b border-[#EDE7DC]">
              <tr>
                <th className="py-3 px-4">Month</th>
                <th className="py-3 px-4">Total Operators Target</th>
                <th className="py-3 px-4">Announced Audits</th>
                <th className="py-3 px-4">Additional Audits</th>
                <th className="py-3 px-4">Unannounced Audits</th>
                <th className="py-3 px-4">Samples to be Drawn</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {pagination.paginatedItems.map((row, idx) => {
                const realIdx = pagination.startIndex + idx;
                return (
                <tr key={realIdx} className="hover:bg-[#FAF8F5]">
                  <td className="py-2.5 px-4">
                    <input
                      type="text"
                      value={row.month || ''}
                      onChange={(e) => handleCellChange(realIdx, 'month', e.target.value)}
                      placeholder="e.g. Jan-26"
                      className="w-28 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-semibold text-[#18231C]"
                    />
                  </td>
                  <td className="py-2.5 px-4">
                    <input
                      type="text"
                      value={row.operators ?? row.numOperators ?? ''}
                      onChange={(e) => handleCellChange(realIdx, 'operators', e.target.value)}
                      className="w-24 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-mono"
                    />
                  </td>
                  <td className="py-2.5 px-4">
                    <input
                      type="text"
                      value={row.announced ?? row.announcedInspections ?? ''}
                      onChange={(e) => handleCellChange(realIdx, 'announced', e.target.value)}
                      className="w-24 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-mono"
                    />
                  </td>
                  <td className="py-2.5 px-4">
                    <input
                      type="text"
                      value={row.additional ?? row.additionalInspections ?? ''}
                      onChange={(e) => handleCellChange(realIdx, 'additional', e.target.value)}
                      className="w-24 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-mono"
                    />
                  </td>
                  <td className="py-2.5 px-4">
                    <input
                      type="text"
                      value={row.unannounced ?? row.unannouncedInspections ?? ''}
                      onChange={(e) => handleCellChange(realIdx, 'unannounced', e.target.value)}
                      className="w-24 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-mono text-amber-800 font-semibold"
                    />
                  </td>
                  <td className="py-2.5 px-4">
                    <input
                      type="text"
                      value={row.samples ?? row.sampleDrawn ?? ''}
                      onChange={(e) => handleCellChange(realIdx, 'samples', e.target.value)}
                      className="w-24 px-2.5 py-1.5 bg-white border border-[#DFD8CC] rounded-lg text-xs font-mono text-[#2A4D37] font-semibold"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(realIdx)}
                      className="p-1.5 text-rose-700 hover:bg-rose-50 rounded-lg"
                      title="Remove Row"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );})}
            </tbody>
          </table>
        </div>
        <TablePagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          startIndex={pagination.startIndex}
          endIndex={pagination.endIndex}
          pageSize={pagination.pageSize}
          onPageChange={pagination.setCurrentPage}
          onPageSizeChange={pagination.setPageSize}
          itemLabel="months"
        />
      </div>

      {/* MODAL: CREATE NEW YEAR PLAN */}
      {showNewYearModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-[#FAF8F5] rounded-3xl max-w-md w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto">
            <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">Create Annual Inspection Plan</h3>
              <button type="button" onClick={() => setShowNewYearModal(false)} className="p-1 text-white/80">✕</button>
            </div>

            <form onSubmit={handleCreateNewYear} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Inspection Year *</label>
                <input
                  type="text"
                  required
                  value={newYearInput}
                  onChange={(e) => setNewYearInput(e.target.value)}
                  placeholder="e.g. 2027"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                />
                <p className="text-[11px] text-[#6A786F] mt-1">
                  Creates a new 12-month schedule for that year so you can enter monthly targets and save to MongoDB.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#EDE7DC]">
                <button
                  type="button"
                  onClick={() => setShowNewYearModal(false)}
                  className="px-4 py-2 text-xs font-medium text-[#505F55]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold uppercase text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C]"
                >
                  Create Year Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
