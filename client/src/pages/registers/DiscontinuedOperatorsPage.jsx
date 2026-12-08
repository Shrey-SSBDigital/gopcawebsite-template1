import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { formatDateDDMMYYYY } from '../../utils/dateFormat';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { usePagination, TablePagination } from '../../components/common/TablePagination';

export const DiscontinuedOperatorsPage = ({ onNavigate }) => {
  const [pageCfg, setPageCfg] = useState({});
  const [discontinuedOps, setDiscontinuedOps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getStatusOperators('discontinued'),
      api.getPageContent('discontinued').catch(() => null)
    ])
      .then(([res, pageRes]) => {
        if (Array.isArray(res?.records)) setDiscontinuedOps(res.records);
        if (pageRes?.page) setPageCfg(pageRes.page);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pagination = usePagination(discontinuedOps, 25, 'discontinued');

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading discontinued operators..." />;
  }

  return (
    <PageShell section="Public Registers" label="Discontinued Operators" onNavigate={onNavigate}>
      <div className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#17221A] leading-tight mb-2">
          {pageCfg.title || 'Discontinued Operator List'}
        </h1>
        <p className="text-xs sm:text-sm text-[#4A574E]">
          {pageCfg.subtitle || 'Public record maintained by the Gujarat Organic Products Certification Agency under NPOP accreditation NPOP/NAB/0028.'}
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[700px]">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-[#6A796F] font-semibold">
                <th className="py-3.5 px-4">Sr.</th>
                <th className="py-3.5 px-4">Operator Name &amp; Reg No.</th>
                <th className="py-3.5 px-4">Operator Type</th>
                <th className="py-3.5 px-4">Registration Date</th>
                <th className="py-3.5 px-4">Registered Address / Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {pagination.paginatedItems.map((op, idx) => (
                <tr key={op.srNo || idx} className="hover:bg-[#FAF8F5]/80 transition-colors">
                  <td className="py-4 px-4 font-mono text-[#8C6D37] font-semibold">{op.srNo || pagination.startIndex + idx + 1}</td>
                  <td className="py-4 px-4">
                    <div className="font-semibold text-sm text-[#18231C]">{op.operatorName || op.name}</div>
                    <div className="text-[11px] text-[#6F7D73] font-mono mt-0.5">{op.regNo || op.registrationNo}</div>
                  </td>
                  <td className="py-4 px-4 text-[#526055]">{op.operatorType || op.type || 'INDIVIDUAL PRODUCER'}</td>
                  <td className="py-4 px-4 font-mono text-[#78887D]">{formatDateDDMMYYYY(op.dateOfRegistration || op.date)}</td>
                  <td className="py-4 px-4 text-[#445248] max-w-xs">{op.address || op.reason}</td>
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
          itemLabel="discontinued operators"
        />
      </div>
    </PageShell>
  );
};
