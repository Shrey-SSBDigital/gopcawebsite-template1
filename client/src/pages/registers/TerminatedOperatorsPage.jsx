import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { usePagination, TablePagination } from '../../components/common/TablePagination';

export const TerminatedOperatorsPage = ({ onNavigate }) => {
  const [pageCfg, setPageCfg] = useState({});
  const [terminatedOps, setTerminatedOps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getStatusOperators('terminated'),
      api.getPageContent('terminated').catch(() => null)
    ])
      .then(([res, pageRes]) => {
        if (Array.isArray(res?.records)) setTerminatedOps(res.records);
        if (pageRes?.page) setPageCfg(pageRes.page);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pagination = usePagination(terminatedOps, 15, 'terminated');

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading terminated operators..." />;
  }

  return (
    <PageShell section="Public Registers" label="Terminated Operators" onNavigate={onNavigate}>
      <div className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#17221A] leading-tight mb-2">
          {pageCfg.title || 'Terminated Operator List'}
        </h1>
        <p className="text-xs sm:text-sm text-[#4A574E]">
          {pageCfg.subtitle || 'Public record maintained by the Gujarat Organic Products Certification Agency under NPOP accreditation NPOP/NAB/0028.'}
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[700px]">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-red-800 font-semibold">
                <th className="py-3.5 px-4">Sr.</th>
                <th className="py-3.5 px-4">Operator Name &amp; Reg No.</th>
                <th className="py-3.5 px-4">Scope Certificate No.</th>
                <th className="py-3.5 px-4">Action Date</th>
                <th className="py-3.5 px-4">Violation Details &amp; Residue Finding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {pagination.paginatedItems.map((op, idx) => (
                <tr key={op.srNo || idx} className="hover:bg-red-50/40 transition-colors">
                  <td className="py-4 px-4 font-mono text-red-700 font-semibold">{op.srNo || pagination.startIndex + idx + 1}</td>
                  <td className="py-4 px-4">
                    <div className="font-semibold text-sm text-[#18231C]">{op.operatorName || op.name}</div>
                    <div className="text-[11px] text-[#6F7D73] font-mono mt-0.5">{op.registrationNo || op.regNo}</div>
                  </td>
                  <td className="py-4 px-4 font-mono text-[#526055]">{op.scopeCertificateNo || op.scopeCertNo || '—'}</td>
                  <td className="py-4 px-4 font-mono text-[#78887D]">{op.actionFromDate || op.actionDate || '—'}</td>
                  <td className="py-4 px-4 text-red-900 font-medium max-w-md">
                    {op.cbRemarks || op.remarks}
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
          itemLabel="terminated operators"
        />
      </div>
    </PageShell>
  );
};
