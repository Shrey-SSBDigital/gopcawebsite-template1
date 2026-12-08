import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { usePagination, TablePagination } from '../../components/common/TablePagination';

export const SuspendedOperatorsPage = ({ onNavigate }) => {
  const [pageCfg, setPageCfg] = useState({});
  const [suspendedOps, setSuspendedOps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getStatusOperators('suspended'),
      api.getPageContent('suspended').catch(() => null)
    ])
      .then(([res, pageRes]) => {
        if (Array.isArray(res?.records)) setSuspendedOps(res.records);
        if (pageRes?.page) setPageCfg(pageRes.page);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pagination = usePagination(suspendedOps, 15, 'suspended');

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading suspended operators..." />;
  }

  return (
    <PageShell section="Public Registers" label="Suspended Operators" onNavigate={onNavigate}>
      <div className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#17221A] leading-tight mb-2">
          {pageCfg.title || 'Suspended Operator List'}
        </h1>
        <p className="text-xs sm:text-sm text-[#4A574E]">
          {pageCfg.subtitle || 'Public record maintained by the Gujarat Organic Products Certification Agency under NPOP accreditation NPOP/NAB/0028.'}
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[700px]">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-rose-800 font-semibold">
                <th className="py-3.5 px-4">Sr.</th>
                <th className="py-3.5 px-4">Operator Name &amp; Reg No.</th>
                <th className="py-3.5 px-4">District</th>
                <th className="py-3.5 px-4">Status &amp; Action Date</th>
                <th className="py-3.5 px-4">Certification Body (CB) Remarks / Reasons</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {pagination.paginatedItems.map((op, idx) => (
                <tr key={op.srNo || idx} className="hover:bg-rose-50/40 transition-colors">
                  <td className="py-4 px-4 font-mono text-rose-700 font-semibold">{op.srNo || pagination.startIndex + idx + 1}</td>
                  <td className="py-4 px-4">
                    <div className="font-semibold text-sm text-[#18231C]">{op.operatorName || op.name}</div>
                    <div className="text-[11px] text-[#6F7D73] font-mono mt-0.5">{op.registrationNo || op.regNo}</div>
                  </td>
                  <td className="py-4 px-4">{op.district}</td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-semibold text-xs">
                      {op.action || 'Suspended'}
                    </span>
                    <div className="text-[10px] text-[#78887D] font-mono mt-0.5">Effective {op.actionFromDate}</div>
                  </td>
                  <td className="py-4 px-4 text-rose-900 italic max-w-md">
                    {op.cbRemarks || op.remarks || `Suspension active from ${op.actionFromDate || ''} to ${op.actionToDate || op.validityEnd || ''}`}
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
          itemLabel="suspended operators"
        />
      </div>
    </PageShell>
  );
};
