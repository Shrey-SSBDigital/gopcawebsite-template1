import React, { useState, useMemo, useEffect } from 'react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { usePagination, TablePagination } from '../../components/common/TablePagination';

export const InspectionPlanPage = ({ onNavigate }) => {
  const [pageCfg, setPageCfg] = useState({});
  const [inspectionPlans, setInspectionPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlanYear, setSelectedPlanYear] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getInspectionPlans(),
      api.getPageContent('inspection-plan').catch(() => null)
    ])
      .then(([res, pageRes]) => {
        if (Array.isArray(res?.plans)) setInspectionPlans(res.plans);
        if (pageRes?.page) setPageCfg(pageRes.page);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const activeInspectionPlan = useMemo(() => {
    if (inspectionPlans.length === 0) {
      return { year: '2026', title: 'Annual Inspection Plan 2026', rows: [] };
    }
    return (
      inspectionPlans.find((p) => String(p.year) === String(selectedPlanYear)) ||
      inspectionPlans[0]
    );
  }, [inspectionPlans, selectedPlanYear]);

  const pagination = usePagination(activeInspectionPlan?.rows || [], 12, `inspection-plan|${activeInspectionPlan?.year}`);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading annual inspection plan..." />;
  }

  return (
    <PageShell section="Public Registers" label="Annual Inspection Plan" onNavigate={onNavigate}>
      <div className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#17221A] leading-tight mb-2">
          {pageCfg.title || activeInspectionPlan?.title || 'Annual Inspection Plan 2026'}
        </h1>
        <p className="text-xs sm:text-sm text-[#4A574E]">
          {pageCfg.subtitle || 'Public record maintained by the Gujarat Organic Products Certification Agency under NPOP accreditation NPOP/NAB/0028.'}
        </p>
      </div>

      <div className="space-y-4">
        {inspectionPlans.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-[#D5CEBF] p-3.5 shadow-xs">
            <span className="text-xs font-semibold text-[#6A796F] uppercase tracking-wider">
              Select Inspection Year:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {inspectionPlans.map((plan) => {
                const isCurrent = String(activeInspectionPlan?.year) === String(plan.year);
                return (
                  <button
                    key={plan.year}
                    type="button"
                    onClick={() => setSelectedPlanYear(String(plan.year))}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold transition-colors ${
                      isCurrent
                        ? 'bg-[#1B3826] text-white shadow-xs'
                        : 'bg-[#FAF8F5] text-[#445248] border border-[#DFD8CC] hover:bg-[#EFEAE0]'
                    }`}
                  >
                    {plan.year}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[700px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-[#6A796F] font-semibold">
                  <th className="py-3.5 px-4">Month</th>
                  <th className="py-3.5 px-4">Total Operators Target</th>
                  <th className="py-3.5 px-4">Announced Audits</th>
                  <th className="py-3.5 px-4">Additional Audits</th>
                  <th className="py-3.5 px-4">Unannounced Audits</th>
                  <th className="py-3.5 px-4">Samples to be Drawn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE7DC]">
                {pagination.paginatedItems.map((p, idx) => (
                  <tr key={idx} className="hover:bg-[#FAF8F5]/80 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-[#18231C]">{p.month}</td>
                    <td className="py-3.5 px-4 font-mono font-medium text-[#1B3826]">{p.numOperators || p.operators}</td>
                    <td className="py-3.5 px-4 font-mono">{p.announcedInspections || p.announced}</td>
                    <td className="py-3.5 px-4 font-mono">{p.additionalInspections || p.additional}</td>
                    <td className="py-3.5 px-4 font-mono text-amber-800 font-semibold">{p.unannouncedInspections || p.unannounced}</td>
                    <td className="py-3.5 px-4 font-mono text-[#2A4D37] font-semibold">{p.sampleDrawn || p.samples}</td>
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
            itemLabel="months"
          />
        </div>
      </div>
    </PageShell>
  );
};
