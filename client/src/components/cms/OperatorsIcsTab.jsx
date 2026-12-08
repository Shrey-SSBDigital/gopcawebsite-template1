import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, Edit, Search, Upload, Download, FileSpreadsheet } from 'lucide-react';
import { api } from '../../services/api';
import { parseSpreadsheetFile, mapRowsToOperators } from '../../utils/excelParser';
import { exportToExcelCSV } from '../../utils/excelExport';
import { formatDateDDMMYYYY } from '../../utils/dateFormat';
import { usePagination, TablePagination } from '../common/TablePagination';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { AddOperatorIcsModal } from './AddOperatorIcsModal';

const getStatusBadgeClasses = (status) => {
  const s = String(status || '');
  if (/Suspended|Terminated/i.test(s)) {
    return 'bg-rose-50 text-rose-800 border-rose-200';
  }
  if (/Certified Organic|\bORG\b/i.test(s)) {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (/In-Conversion|C-1|C-2|C-3/i.test(s)) {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  return 'bg-[#FAF8F5] text-[#526055] border-[#DFD8CC]';
};

const splitStatusBadges = (statusStr) => {
  const raw = String(statusStr || '').trim();
  if (!raw) return ['Certified Organic'];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
};

export const OperatorsIcsTab = ({ mode, refreshKey = 0, onOpenAddModal, onSwitchTab }) => {
  const [typedOps, setTypedOps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [excelUploadStatus, setExcelUploadStatus] = useState(null);
  const [isUploadingExcel, setIsUploadingExcel] = useState(false);
  const [editingOp, setEditingOp] = useState(null);

  const icsFileInputRef = useRef(null);
  const farmersFileInputRef = useRef(null);

  const isICS = mode === 'ics';
  const targetType = isICS ? 'Grower Group (ICS)' : 'Individual Farmer';

  const loadRecords = async () => {
    setLoading(true);
    try {
      if (isICS) {
        const res = await api.getICS();
        if (Array.isArray(res?.ics)) setTypedOps(res.ics);
      } else {
        const res = await api.getOperators();
        if (Array.isArray(res?.operators)) setTypedOps(res.operators);
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to load registry records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [mode, refreshKey]);

  const filteredCmsOps = typedOps.filter((op) => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;
    return (
      (op.name || '').toLowerCase().includes(q) ||
      (op.registrationNumber || '').toLowerCase().includes(q) ||
      (op.district || '').toLowerCase().includes(q) ||
      (op.village || '').toLowerCase().includes(q) ||
      (op.address || '').toLowerCase().includes(q) ||
      (op.contactPerson || '').toLowerCase().includes(q) ||
      (op.email || '').toLowerCase().includes(q) ||
      (op.contactNumber || '').toLowerCase().includes(q) ||
      (op.crops || '').toLowerCase().includes(q)
    );
  });

  const pagination = usePagination(filteredCmsOps, 15, `${mode}|${searchTerm}`);

  const handleExcelUpload = async (e, uploadType) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingExcel(true);
    setExcelUploadStatus(null);
    try {
      const sheets = await parseSpreadsheetFile(file);
      if (!sheets || sheets.length === 0) {
        throw new Error('No readable sheets found in the uploaded file.');
      }

      if (uploadType === 'Grower Group (ICS)') {
        const icsSheet =
          sheets.find((s) => s.name.toLowerCase().includes('ics') || s.name.toLowerCase().includes('group')) ||
          sheets[0];
        const parsed = mapRowsToOperators(icsSheet.rows, 'Grower Group (ICS)');
        if (parsed.length === 0) {
          throw new Error('No valid ICS operator rows found in the uploaded file.');
        }
        await api.bulkImportICS(parsed.map((o) => ({ ...o, operatorType: 'Grower Group (ICS)' })), 'replace');
        toast.success(`Uploaded ${parsed.length} ICS Grower Groups to database.`);
        await loadRecords();
        setExcelUploadStatus({
          type: 'success',
          message: `Successfully uploaded ${parsed.length} ICS Grower Groups from "${file.name}" to database.`
        });
        if (onSwitchTab) onSwitchTab('ics');
      } else {
        const farmerSheet =
          sheets.find((s) => s.name.toLowerCase().includes('farmer') || s.name.toLowerCase().includes('individual')) ||
          (sheets.length > 1 ? sheets[1] : sheets[0]);
        const parsed = mapRowsToOperators(farmerSheet.rows, 'Individual Farmer');
        if (parsed.length === 0) {
          throw new Error('No valid Farmers Operator rows found in the uploaded file.');
        }
        await api.bulkImportOperators(parsed.map((o) => ({ ...o, operatorType: 'Individual Farmer' })), 'replace');
        toast.success(`Uploaded ${parsed.length} Farmers Operators to database.`);
        await loadRecords();
        setExcelUploadStatus({
          type: 'success',
          message: `Successfully uploaded ${parsed.length} Farmers Operators from "${file.name}" to database.`
        });
        if (onSwitchTab) onSwitchTab('operators');
      }
    } catch (err) {
      setExcelUploadStatus({
        type: 'error',
        message: err.message || 'Failed to parse uploaded Excel/CSV file.'
      });
    } finally {
      setIsUploadingExcel(false);
      e.target.value = '';
    }
  };

  const handleDownloadExcel = () => {
    const headers = [
      'Sr. No',
      'Registration No.',
      'Name of the Operator',
      'Scope Issuance Date',
      'Date of Expiry',
      'Address',
      'Organic Status',
      'Contact Person',
      'Email',
      'Contact No',
      'Major Crops',
      'Remarks'
    ];
    const rows = typedOps.map((op, idx) => [
      idx + 1,
      op.registrationNumber || '',
      op.name || '',
      formatDateDDMMYYYY(op.validFrom, ''),
      formatDateDDMMYYYY(op.validUntil, ''),
      op.address || '',
      op.status || '',
      op.contactPerson || op.name || '',
      op.email || '',
      op.contactNumber || '',
      op.crops || (Array.isArray(op.cropTypes) ? op.cropTypes.join(', ') : ''),
      op.remarks || ''
    ]);
    exportToExcelCSV(isICS ? 'GOPCA_Active_ICS_Grower_Groups.csv' : 'GOPCA_Active_Operators.csv', headers, rows);
  };

  if (loading) {
    return <LoadingSpinner message={isICS ? 'Loading ICS grower groups...' : 'Loading individual operators...'} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            {isICS ? 'Active ICS Grower Group Registry' : 'Active Operator Registry (Individual)'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={icsFileInputRef}
            type="file"
            accept=".xlsx,.csv"
            className="hidden"
            onChange={(e) => handleExcelUpload(e, 'Grower Group (ICS)')}
          />
          <input
            ref={farmersFileInputRef}
            type="file"
            accept=".xlsx,.csv"
            className="hidden"
            onChange={(e) => handleExcelUpload(e, 'Individual Farmer')}
          />

          <button
            type="button"
            disabled={isUploadingExcel}
            onClick={() => (isICS ? icsFileInputRef.current?.click() : farmersFileInputRef.current?.click())}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#1B3826] bg-white border border-[#1B3826]/30 rounded-xl hover:bg-[#EBF2ED] transition-colors shadow-xs disabled:opacity-50"
          >
            {isICS ? <FileSpreadsheet className="w-4 h-4 text-[#8C6D37]" /> : <Upload className="w-4 h-4 text-[#8C6D37]" />}
            <span>{isUploadingExcel ? 'Uploading...' : (isICS ? 'Upload ICS Excel (.xlsx / .csv)' : 'Upload Farmers Excel (.xlsx / .csv)')}</span>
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
            onClick={() => onOpenAddModal(targetType)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
            <span>{isICS ? 'Add ICS Grower Group' : 'Add Farmer Operator'}</span>
          </button>
        </div>
      </div>

      {excelUploadStatus && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
            excelUploadStatus.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <span>{excelUploadStatus.message}</span>
          <button
            type="button"
            onClick={() => setExcelUploadStatus(null)}
            className="font-semibold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Count Bar */}
      <div className="bg-white rounded-2xl border border-[#D5CEBF] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs font-medium text-[#4A574E]">
          Showing <strong className="text-[#18231C]">{filteredCmsOps.length}</strong> of {typedOps.length}{' '}
          {isICS ? 'ICS Grower Groups' : 'Farmers Operators'}
        </div>

        <div className="relative min-w-[260px]">
          <Search className="w-3.5 h-3.5 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search reg no, name, address, crops, email..."
            className="w-full pl-8 pr-3 py-1.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs text-[#18231C] focus:outline-none focus:border-[#1B3826]"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[1500px]">
            <thead className="bg-[#FAF8F5] text-[#6A786F] text-[11px] uppercase tracking-wider border-b border-[#EDE7DC]">
              <tr>
                <th className="py-3 px-3">S. No.</th>
                <th className="py-3 px-3">Registration No.</th>
                <th className="py-3 px-3">{isICS ? 'Name of the ICS / Operator' : 'Name of the Operator'}</th>
                <th className="py-3 px-3">Scope Issuance Date</th>
                <th className="py-3 px-3">Date of Expiry</th>
                <th className="py-3 px-3">Complete Address with District & State</th>
                <th className="py-3 px-3">Organic Status</th>
                <th className="py-3 px-3">Contact Person</th>
                <th className="py-3 px-3 min-w-[240px]">Email ID</th>
                <th className="py-3 px-3">Contact No</th>
                <th className="py-3 px-3">Major Crops Certified</th>
                <th className="py-3 px-3">Remarks</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {pagination.paginatedItems.map((op, idx) => (
                <tr key={op.id || idx} className="hover:bg-[#FAF8F5] align-top">
                  <td className="py-3.5 px-3 font-mono text-[#8C6D37] font-semibold">
                    {pagination.startIndex + idx + 1}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[11px] text-[#718075] whitespace-nowrap">
                    {op.registrationNumber}
                  </td>
                  <td className="py-3.5 px-3 min-w-[200px] font-semibold text-[#18231C]">
                    {op.name}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[11px] text-[#526055] whitespace-nowrap">
                    {formatDateDDMMYYYY(op.validFrom)}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[11px] text-[#526055] whitespace-nowrap">
                    {formatDateDDMMYYYY(op.validUntil)}
                  </td>
                  <td className="py-3.5 px-3 text-[11px] text-[#526055] min-w-[220px]">
                    {op.address || `${op.village ? `VILLAGE-${op.village}, ` : ''}${op.taluka ? `TALUKA-${op.taluka}, ` : ''}DIST-${op.district}, STATE-GUJARAT`}
                  </td>
                  <td className="py-3.5 px-3 min-w-[160px]">
                    <div className="flex flex-wrap gap-1">
                      {splitStatusBadges(op.status).map((badge, bIdx) => (
                        <span
                          key={bIdx}
                          className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${getStatusBadgeClasses(badge)}`}
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-xs text-[#18231C] min-w-[140px]">
                    {op.contactPerson || op.name}
                  </td>
                  <td className="py-3.5 px-3 text-[11px] text-[#1B3826] min-w-[240px] whitespace-nowrap">
                    {op.email || '—'}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[11px] text-[#526055] whitespace-nowrap">
                    {op.contactNumber || '—'}
                  </td>
                  <td className="py-3.5 px-3 text-[11px] text-[#3A483E] min-w-[220px]">
                    {op.crops || (op.cropTypes && op.cropTypes.join(', ')) || '—'}
                  </td>
                  <td className="py-3.5 px-3 text-[11px] text-[#6F7D73] min-w-[100px]">
                    {op.remarks || '—'}
                  </td>
                  <td className="py-3.5 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setEditingOp(op)}
                      className="p-1.5 text-[#1B3826] hover:bg-[#EBF2ED] rounded-lg transition-colors mr-1"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (confirm(`Remove "${op.name}" from live register?`)) {
                          try {
                            if (isICS) await api.deleteICS(op.id);
                            else await api.deleteOperator(op.id);
                            toast.success('Record removed from register.');
                            loadRecords();
                          } catch (err) {
                            toast.error(err?.message || 'Failed to delete record.');
                          }
                        }
                      }}
                      className="p-1.5 text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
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
          itemLabel={isICS ? 'ICS groups' : 'operators'}
        />
      </div>

      <AddOperatorIcsModal
        isOpen={Boolean(editingOp)}
        initialType={targetType}
        editingItem={editingOp}
        onSaved={loadRecords}
        onClose={() => setEditingOp(null)}
      />
    </div>
  );
};
