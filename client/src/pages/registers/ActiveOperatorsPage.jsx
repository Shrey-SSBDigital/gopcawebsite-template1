import React, { useState, useMemo, useEffect } from 'react';
import { Search } from 'lucide-react';
import { api } from '../../services/api';
import { districtsList } from '../../data/districts';
import { formatDateDDMMYYYY } from '../../utils/dateFormat';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { usePagination, TablePagination } from '../../components/common/TablePagination';

export const ActiveOperatorsPage = ({ onNavigate }) => {
  const [pageCfg, setPageCfg] = useState({});
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('All');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getOperators(),
      api.getPageContent('active-individual').catch(() => null)
    ])
      .then(([res, pageRes]) => {
        if (Array.isArray(res?.operators)) setOperators(res.operators);
        if (pageRes?.page) setPageCfg(pageRes.page);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredIndividual = useMemo(() => {
    return (operators || []).filter((o) => {
      const isInd = o.operatorType !== 'Grower Group (ICS)';
      const matchDist = selectedDistrict === 'All' || o.district === selectedDistrict;
      const term = searchTerm.toLowerCase();
      const matchSearch =
        term === '' ||
        o.name?.toLowerCase().includes(term) ||
        o.registrationNumber?.toLowerCase().includes(term) ||
        (o.village || '').toLowerCase().includes(term) ||
        (o.crops || '').toLowerCase().includes(term) ||
        (o.cropTypes && o.cropTypes.some((c) => c.toLowerCase().includes(term)));
      return isInd && matchDist && matchSearch;
    });
  }, [operators, searchTerm, selectedDistrict]);

  const pagination = usePagination(filteredIndividual, 15, `active-individual|${searchTerm}|${selectedDistrict}`);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading active operators..." />;
  }

  return (
    <PageShell section="Public Registers" label="Active Individual Operators" onNavigate={onNavigate}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#17221A] leading-tight mb-2">
            {pageCfg.title || "Active Operator's List (Crop - Individual)"}
          </h1>
          <p className="text-xs sm:text-sm text-[#4A574E]">
            {pageCfg.subtitle || 'Public record maintained by the Gujarat Organic Products Certification Agency under NPOP accreditation NPOP/NAB/0028.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter records..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs text-[#1F2621] focus:outline-none focus:border-[#1B3826]"
            />
          </div>

          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs text-[#1F2621] focus:outline-none focus:border-[#1B3826]"
          >
            {districtsList.map((d) => (
              <option key={d} value={d}>
                {d === 'All' ? 'All Districts' : d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[1400px]">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-[#6A796F] font-semibold">
                <th className="py-3.5 px-3">S. No.</th>
                <th className="py-3.5 px-3">Registration No.</th>
                <th className="py-3.5 px-3">Name of the Operator</th>
                <th className="py-3.5 px-3">Scope Issuance Date</th>
                <th className="py-3.5 px-3">Date of Expiry</th>
                <th className="py-3.5 px-3">Complete Address with District &amp; State</th>
                <th className="py-3.5 px-3">Organic Status</th>
                <th className="py-3.5 px-3">Contact Person</th>
                <th className="py-3.5 px-3 min-w-[240px]">Email ID</th>
                <th className="py-3.5 px-3">Contact No</th>
                <th className="py-3.5 px-3">Major Crops Certified</th>
                <th className="py-3.5 px-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {pagination.paginatedItems.map((op, idx) => (
                <tr key={op.id || idx} className="hover:bg-[#FAF8F5]/80 transition-colors align-top">
                  <td className="py-3.5 px-3 font-mono text-[#8C6D37] font-semibold">{pagination.startIndex + idx + 1}</td>
                  <td className="py-3.5 px-3 font-mono text-[11px] text-[#18231C] whitespace-nowrap">{op.registrationNumber}</td>
                  <td className="py-3.5 px-3 font-semibold text-xs text-[#18231C] min-w-[190px]">{op.name}</td>
                  <td className="py-3.5 px-3 font-mono text-[11px] text-[#38463D] whitespace-nowrap">{formatDateDDMMYYYY(op.validFrom)}</td>
                  <td className="py-3.5 px-3 font-mono text-[11px] text-[#38463D] whitespace-nowrap">{formatDateDDMMYYYY(op.validUntil)}</td>
                  <td className="py-3.5 px-3 text-[11px] text-[#38463D] min-w-[220px]">
                    {op.address || `${op.village ? `VILLAGE-${op.village}, ` : ''}${op.taluka ? `TALUKA-${op.taluka}, ` : ''}DIST-${op.district}, STATE-GUJARAT`}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300">
                      {op.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-xs text-[#18231C] min-w-[140px]">{op.contactPerson || op.name}</td>
                  <td className="py-3.5 px-3 text-[11px] text-[#1B3826] min-w-[240px] whitespace-nowrap">
                    {op.email ? <a href={`mailto:${op.email}`} className="hover:underline">{op.email}</a> : '—'}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[11px] text-[#38463D] whitespace-nowrap">{op.contactNumber || '—'}</td>
                  <td className="py-3.5 px-3 text-[11px] text-[#334237] min-w-[220px]">
                    {op.crops || (op.cropTypes && op.cropTypes.join(', ')) || '—'}
                  </td>
                  <td className="py-3.5 px-3 text-[11px] text-[#6F7D73] min-w-[100px]">{op.remarks || '—'}</td>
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
          itemLabel="operators"
        />
      </div>
    </PageShell>
  );
};
