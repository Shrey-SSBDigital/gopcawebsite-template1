import React, { useState, useMemo, useEffect } from 'react';
import { Search } from 'lucide-react';
import { api } from '../../services/api';
import { formatDateDDMMYYYY } from '../../utils/dateFormat';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { usePagination, TablePagination } from '../../components/common/TablePagination';

export const ApprovedInputsPage = ({ onNavigate }) => {
  const [pageCfg, setPageCfg] = useState({});
  const [approvedInputs, setApprovedInputs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getInputs(),
      api.getPageContent('approved-inputs').catch(() => null)
    ])
      .then(([res, pageRes]) => {
        if (Array.isArray(res?.inputs)) setApprovedInputs(res.inputs);
        if (pageRes?.page) setPageCfg(pageRes.page);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredInputs = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return (approvedInputs || [])
      .map((group) => {
        const items =
          Array.isArray(group.products) && group.products.length > 0
            ? group.products
            : [{ productName: group.productName, use: group.use, validity: group.validity }];

        if (!term) return { ...group, products: items };

        const producerMatch = (group.producerName || group.producer || '').toLowerCase().includes(term);
        if (producerMatch) return { ...group, products: items };

        const matchingItems = items.filter(
          (p) =>
            (p.productName || '').toLowerCase().includes(term) ||
            (p.use || '').toLowerCase().includes(term)
        );
        return matchingItems.length > 0 ? { ...group, products: matchingItems } : null;
      })
      .filter(Boolean);
  }, [approvedInputs, searchTerm]);

  const pagination = usePagination(filteredInputs, 10, `approved-inputs|${searchTerm}`);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading approved inputs..." />;
  }

  return (
    <PageShell section="Public Registers" label="Approved Inputs" onNavigate={onNavigate}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#17221A] leading-tight mb-2">
            {pageCfg.title || 'Approved Commercial Inputs Register'}
          </h1>
          <p className="text-xs sm:text-sm text-[#4A574E]">
            {pageCfg.subtitle || 'Public record maintained by the Gujarat Organic Products Certification Agency under NPOP accreditation NPOP/NAB/0028.'}
          </p>
        </div>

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
      </div>

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[760px]">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-[#D5CEBF] text-[11px] uppercase tracking-wider text-[#6A796F] font-semibold">
                <th className="py-3.5 px-4 border-r border-[#EDE7DC] w-20">Sr. No</th>
                <th className="py-3.5 px-4 border-r border-[#EDE7DC] w-72">Producers Name</th>
                <th className="py-3.5 px-4 border-r border-[#EDE7DC]">Products</th>
                <th className="py-3.5 px-4 border-r border-[#EDE7DC]">Use</th>
                <th className="py-3.5 px-4 font-mono whitespace-nowrap">Validity</th>
              </tr>
            </thead>
            <tbody>
              {pagination.paginatedItems.map((group, gIdx) => {
                const items = group.products || [];
                return items.map((prod, pIdx) => (
                  <tr key={`${group.id || gIdx}-${pIdx}`} className="border-b border-[#EDE7DC] hover:bg-[#FAF8F5]/80 transition-colors">
                    {pIdx === 0 && (
                      <td
                        rowSpan={items.length}
                        className="py-4 px-4 font-mono text-[#8C6D37] font-bold align-middle border-r border-[#EDE7DC] bg-[#FAF8F5]/40"
                      >
                        {group.srNo || gIdx + 1}
                      </td>
                    )}
                    {pIdx === 0 && (
                      <td
                        rowSpan={items.length}
                        className="py-4 px-4 align-middle border-r border-[#EDE7DC] bg-white"
                      >
                        <div className="space-y-3">
                          <div className="font-semibold text-[#18231C] leading-snug">
                            {group.producerName || group.producer}
                          </div>
                          {group.producerLogo && (
                            <img
                              src={group.producerLogo}
                              alt={group.producerName || 'Producer Logo'}
                              className="max-h-16 max-w-[180px] object-contain"
                            />
                          )}
                        </div>
                      </td>
                    )}
                    <td className="py-3 px-4 font-medium text-[#1B3826] border-r border-[#EDE7DC]">
                      {prod.productName}
                    </td>
                    <td className="py-3 px-4 text-[#526055] border-r border-[#EDE7DC]">
                      {prod.use}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#2D5A3C] font-semibold whitespace-nowrap">
                      {formatDateDDMMYYYY(prod.validity, prod.validity)}
                    </td>
                  </tr>
                ));
              })}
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
          itemLabel="producers"
        />
      </div>
    </PageShell>
  );
};
