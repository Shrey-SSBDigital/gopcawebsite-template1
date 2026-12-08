import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, Upload, Download } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../services/api';
import { districtsList } from '../../data/staticData';
import { formatDateDDMMYYYY } from '../../utils/dateFormat';
import { parseSpreadsheetFile, mapRowsToStatusOperators } from '../../utils/excelParser';
import { exportToExcelCSV } from '../../utils/excelExport';
import { usePagination, TablePagination } from '../common/TablePagination';
import { LoadingSpinner } from '../common/LoadingSpinner';

const TAB_CONFIG = {
  suspended: {
    title: 'Suspended Operator List',
    addButton: 'Add Suspended Operator',
    itemLabel: 'suspended operators',
    badgeClass: 'bg-rose-100 text-rose-800'
  },
  terminated: {
    title: 'Terminated Operator List',
    addButton: 'Add Terminated Operator',
    itemLabel: 'terminated operators',
    badgeClass: 'bg-red-100 text-red-800'
  },
  discontinued: {
    title: 'Discontinued Operator List',
    addButton: 'Add Discontinued Operator',
    itemLabel: 'discontinued operators',
    badgeClass: 'bg-amber-100 text-amber-800'
  }
};

const INITIAL_FORM = {
  srNo: '',
  operatorName: '',
  registrationNo: '',
  district: 'Junagadh',
  operatorType: 'INDIVIDUAL PRODUCER',
  scopeCertificateNo: '',
  action: 'Suspended',
  actionFromDate: '',
  actionToDate: '',
  dateOfRegistration: '',
  address: '',
  cbRemarks: ''
};

export const StatusOperatorsTab = ({ listType }) => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadRecords = async () => {
    setLoading(true);
    try {
      const res = await api.getStatusOperators(listType);
      if (Array.isArray(res?.records)) setRecords(res.records);
    } catch (err) {
      toast.error(err?.message || 'Failed to load status operators.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [listType]);

  const config = TAB_CONFIG[listType] || TAB_CONFIG.suspended;
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(INITIAL_FORM);
  const [isUploadingExcel, setIsUploadingExcel] = useState(false);
  const [excelStatus, setExcelStatus] = useState(null);
  const fileInputRef = useRef(null);

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return records;
    return records.filter((op) =>
      [
        op.operatorName,
        op.name,
        op.registrationNo,
        op.regNo,
        op.district,
        op.scopeCertificateNo,
        op.scopeCertNo,
        op.address,
        op.cbRemarks,
        op.remarks
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [records, searchTerm]);

  const pagination = usePagination(filtered, 15, `${listType}|${searchTerm}`);

  const resetForm = () => {
    setShowModal(false);
    setEditingId(null);
    setFormState(INITIAL_FORM);
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormState({
      ...INITIAL_FORM,
      srNo: String(records.length + 1),
      action: listType === 'suspended' ? 'Suspended' : ''
    });
    setShowModal(true);
  };

  const openEditModal = (op) => {
    setEditingId(op.id || op._id || op.srNo);
    setFormState({
      srNo: op.srNo ?? '',
      operatorName: op.operatorName || op.name || '',
      registrationNo: op.registrationNo || op.regNo || '',
      district: op.district || 'Junagadh',
      operatorType: op.operatorType || op.type || 'INDIVIDUAL PRODUCER',
      scopeCertificateNo: op.scopeCertificateNo || op.scopeCertNo || '',
      action: op.action || 'Suspended',
      actionFromDate: op.actionFromDate || op.actionDate || '',
      actionToDate: op.actionToDate || op.validityEnd || '',
      dateOfRegistration: op.dateOfRegistration || op.date || '',
      address: op.address || op.reason || '',
      cbRemarks: op.cbRemarks || op.remarks || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formState.operatorName.trim()) return;

    const payload = {
      ...formState,
      srNo: formState.srNo ? Number(formState.srNo) : undefined,
      operatorName: formState.operatorName.trim()
    };

    try {
      if (editingId !== null && editingId !== undefined) {
        await api.updateStatusOperator(listType, editingId, payload);
        toast.success('Record updated.');
      } else {
        await api.addStatusOperator(listType, { ...payload, id: `${listType}-${Date.now()}` });
        toast.success('Record added.');
      }
      resetForm();
      await loadRecords();
    } catch (err) {
      toast.error(err?.message || 'Failed to save record.');
    }
  };

  const handleExcelUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingExcel(true);
    setExcelStatus(null);
    try {
      const sheets = await parseSpreadsheetFile(file);
      if (!sheets || sheets.length === 0) {
        throw new Error('No readable sheets found in the uploaded file.');
      }
      const parsed = mapRowsToStatusOperators(sheets[0].rows, listType);
      if (parsed.length === 0) {
        throw new Error(`No valid ${listType} operator rows found in the uploaded file.`);
      }
      await api.bulkImportStatusOperators(listType, parsed, 'replace');
      toast.success(`Uploaded ${parsed.length} ${config.itemLabel}.`);
      await loadRecords();
      setExcelStatus({
        type: 'success',
        message: `Successfully uploaded ${parsed.length} ${config.itemLabel} from "${file.name}".`
      });
    } catch (err) {
      setExcelStatus({
        type: 'error',
        message: err.message || 'Failed to parse uploaded Excel/CSV file.'
      });
    } finally {
      setIsUploadingExcel(false);
      e.target.value = '';
    }
  };

  const handleDownloadExcel = () => {
    if (listType === 'suspended') {
      const headers = ['Sr. No', 'Registration No.', 'Operator Name', 'District', 'Action Status', 'Effective From', 'Action To', 'CB Remarks'];
      const rows = records.map((op, idx) => [
        op.srNo || idx + 1,
        op.registrationNo || op.regNo || '',
        op.operatorName || op.name || '',
        op.district || '',
        op.action || 'Suspended',
        op.actionFromDate || op.actionDate || '',
        op.actionToDate || op.validityEnd || '',
        op.cbRemarks || op.remarks || ''
      ]);
      exportToExcelCSV('GOPCA_Suspended_Operators.csv', headers, rows);
    } else if (listType === 'terminated') {
      const headers = ['Sr. No', 'Registration No.', 'Operator Name', 'Scope Certificate No.', 'Action Date', 'Violation Details / CB Remarks'];
      const rows = records.map((op, idx) => [
        op.srNo || idx + 1,
        op.registrationNo || op.regNo || '',
        op.operatorName || op.name || '',
        op.scopeCertificateNo || op.scopeCertNo || '',
        op.actionFromDate || op.actionDate || '',
        op.cbRemarks || op.remarks || ''
      ]);
      exportToExcelCSV('GOPCA_Terminated_Operators.csv', headers, rows);
    } else {
      const headers = ['Sr. No', 'Registration No.', 'Operator Name', 'Operator Type', 'Registration Date', 'Address / Reason'];
      const rows = records.map((op, idx) => [
        op.srNo || idx + 1,
        op.registrationNo || op.regNo || '',
        op.operatorName || op.name || '',
        op.operatorType || op.type || 'INDIVIDUAL PRODUCER',
        op.dateOfRegistration || op.date || '',
        op.address || op.reason || ''
      ]);
      exportToExcelCSV('GOPCA_Discontinued_Operators.csv', headers, rows);
    }
  };

  if (loading) {
    return <LoadingSpinner message={`Loading ${listType} operators...`} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            {config.title} - <span className="font-serif text-lg text-[#6A786F]">{config.subtitle} ({records.length} records)</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.csv"
            className="hidden"
            onChange={handleExcelUpload}
          />
          <button
            type="button"
            disabled={isUploadingExcel}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#1B3826] bg-white border border-[#1B3826]/30 rounded-xl hover:bg-[#EBF2ED] transition-colors shadow-xs disabled:opacity-50"
          >
            <Upload className="w-4 h-4 text-[#8C6D37]" />
            <span>{isUploadingExcel ? 'Uploading...' : 'Upload Excel (.xlsx / .csv)'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#1B3826] bg-white border border-[#DFD8CC] rounded-xl hover:bg-[#FAF8F5] transition-colors shadow-xs"
          >
            <Download className="w-4 h-4 text-[#8C6D37]" />
            <span>Download Excel</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
            <span>{config.addButton}</span>
          </button>
        </div>
      </div>

      {excelStatus && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
            excelStatus.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <span>{excelStatus.message}</span>
          <button
            type="button"
            onClick={() => setExcelStatus(null)}
            className="font-semibold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="relative w-full sm:w-80">
        <Search className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search operator name, reg no, district..."
          className="w-full pl-9 pr-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
        />
      </div>

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[760px]">
            <thead className="bg-[#FAF8F5] text-[#6A786F] text-[11px] uppercase tracking-wider border-b border-[#EDE7DC]">
              <tr>
                <th className="py-3 px-4 w-16">Sr.</th>
                <th className="py-3 px-4">Operator Name &amp; Reg No.</th>
                {listType === 'suspended' && <th className="py-3 px-4">District</th>}
                {listType === 'suspended' && <th className="py-3 px-4">Status &amp; Action Date</th>}
                {listType === 'terminated' && <th className="py-3 px-4">Scope Certificate No.</th>}
                {listType === 'terminated' && <th className="py-3 px-4">Action Date</th>}
                {listType === 'discontinued' && <th className="py-3 px-4">Operator Type</th>}
                {listType === 'discontinued' && <th className="py-3 px-4">Registration Date</th>}
                <th className="py-3 px-4">
                  {listType === 'discontinued' ? 'Address / Reason' : 'CB Remarks / Violation Details'}
                </th>
                <th className="py-3 px-4 text-right w-24">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {pagination.paginatedItems.map((op, idx) => {
                const recordId = op.id || op._id || op.srNo || idx;
                return (
                  <tr key={recordId} className="hover:bg-[#FAF8F5]">
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#8C6D37]">
                      {op.srNo || pagination.startIndex + idx + 1}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#18231C]">
                        {op.operatorName || op.name}
                      </div>
                      <div className="text-[11px] text-[#6F7D73] font-mono mt-0.5">
                        {op.registrationNo || op.regNo || '—'}
                      </div>
                    </td>

                    {listType === 'suspended' && (
                      <>
                        <td className="py-3.5 px-4">{op.district || '—'}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded font-semibold text-[11px] ${config.badgeClass}`}>
                            {op.action || 'Suspended'}
                          </span>
                          <div className="text-[10px] text-[#78887D] font-mono mt-0.5">
                            {op.actionFromDate ? `Effective ${op.actionFromDate}` : '—'}
                          </div>
                        </td>
                      </>
                    )}

                    {listType === 'terminated' && (
                      <>
                        <td className="py-3.5 px-4 font-mono text-[#526055]">
                          {op.scopeCertificateNo || op.scopeCertNo || '—'}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[#78887D]">
                          {op.actionFromDate || op.actionDate || '—'}
                        </td>
                      </>
                    )}

                    {listType === 'discontinued' && (
                      <>
                        <td className="py-3.5 px-4 text-[#526055]">
                          {op.operatorType || op.type || 'INDIVIDUAL PRODUCER'}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[#78887D]">
                          {formatDateDDMMYYYY(op.dateOfRegistration || op.date, op.dateOfRegistration || op.date || '—')}
                        </td>
                      </>
                    )}

                    <td className="py-3.5 px-4 text-[#445248] max-w-xs">
                      {listType === 'discontinued'
                        ? op.address || op.reason || '—'
                        : op.cbRemarks || op.remarks || '—'}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(op)}
                          className="p-1.5 text-[#1B3826] hover:bg-[#EFECE4] rounded-lg"
                          title="Edit Record"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (confirm(`Remove "${op.operatorName || op.name}" from ${listType} list?`)) {
                              try {
                                await api.deleteStatusOperator(listType, op.id || op._id || op.srNo);
                                toast.success('Record deleted.');
                                await loadRecords();
                              } catch (err) {
                                toast.error(err?.message || 'Failed to delete record.');
                              }
                            }
                          }}
                          className="p-1.5 text-rose-700 hover:bg-rose-50 rounded-lg"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {pagination.paginatedItems.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-[#718075]">
                    No records found.
                  </td>
                </tr>
              )}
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
          itemLabel={config.itemLabel}
        />
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-[#FAF8F5] rounded-3xl max-w-lg w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto">
            <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">
                {editingId ? `Edit ${config.title}` : config.addButton}
              </h3>
              <button type="button" onClick={resetForm} className="p-1 text-white/80">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium mb-1">Sr. No</label>
                  <input
                    type="number"
                    value={formState.srNo}
                    onChange={(e) => setFormState({ ...formState, srNo: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-medium mb-1">Registration No.</label>
                  <input
                    type="text"
                    value={formState.registrationNo}
                    onChange={(e) => setFormState({ ...formState, registrationNo: e.target.value })}
                    placeholder="e.g. ORG-2202-000684"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Operator Name *</label>
                <input
                  type="text"
                  required
                  value={formState.operatorName}
                  onChange={(e) => setFormState({ ...formState, operatorName: e.target.value })}
                  placeholder="Full name of operator / ICS group"
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              {listType === 'suspended' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium mb-1">District</label>
                      <select
                        value={formState.district}
                        onChange={(e) => setFormState({ ...formState, district: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                      >
                        {districtsList.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Action Status</label>
                      <input
                        type="text"
                        value={formState.action}
                        onChange={(e) => setFormState({ ...formState, action: e.target.value })}
                        placeholder="Suspended"
                        className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium mb-1">Action From Date</label>
                      <input
                        type="text"
                        value={formState.actionFromDate}
                        onChange={(e) => setFormState({ ...formState, actionFromDate: e.target.value })}
                        placeholder="DD-MM-YYYY"
                        className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Action To Date</label>
                      <input
                        type="text"
                        value={formState.actionToDate}
                        onChange={(e) => setFormState({ ...formState, actionToDate: e.target.value })}
                        placeholder="DD-MM-YYYY"
                        className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                      />
                    </div>
                  </div>
                </>
              )}

              {listType === 'terminated' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium mb-1">Scope Certificate No.</label>
                    <input
                      type="text"
                      value={formState.scopeCertificateNo}
                      onChange={(e) => setFormState({ ...formState, scopeCertificateNo: e.target.value })}
                      placeholder="ORG/SC/..."
                      className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Action Date</label>
                    <input
                      type="text"
                      value={formState.actionFromDate}
                      onChange={(e) => setFormState({ ...formState, actionFromDate: e.target.value })}
                      placeholder="DD-MM-YYYY"
                      className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                    />
                  </div>
                </div>
              )}

              {listType === 'discontinued' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium mb-1">Operator Type</label>
                      <input
                        type="text"
                        value={formState.operatorType}
                        onChange={(e) => setFormState({ ...formState, operatorType: e.target.value })}
                        placeholder="INDIVIDUAL PRODUCER"
                        className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Registration Date</label>
                      <input
                        type="text"
                        value={formState.dateOfRegistration}
                        onChange={(e) => setFormState({ ...formState, dateOfRegistration: e.target.value })}
                        placeholder="DD-MM-YYYY"
                        className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium mb-1">Registered Address / Reason</label>
                    <textarea
                      rows={2}
                      value={formState.address}
                      onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                    />
                  </div>
                </>
              )}

              {listType !== 'discontinued' && (
                <div>
                  <label className="block font-medium mb-1">
                    {listType === 'terminated' ? 'Violation Details & Residue Finding' : 'Certification Body (CB) Remarks'}
                  </label>
                  <textarea
                    rows={3}
                    value={formState.cbRemarks}
                    onChange={(e) => setFormState({ ...formState, cbRemarks: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-[#EDE7DC]">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-xs font-medium text-[#505F55]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold uppercase text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C]"
                >
                  {editingId ? 'Update Record' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
