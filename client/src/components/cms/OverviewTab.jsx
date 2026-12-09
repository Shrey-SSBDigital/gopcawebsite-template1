import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../../services/api';
import { LoadingSpinner } from '../common/LoadingSpinner';

export const OverviewTab = ({ onAddOperator }) => {
  const [counts, setCounts] = useState({
    totalOperators: 0,
    staffCount: 0,
    approvedInputs: 0
  });
  const [pendingInquiries, setPendingInquiries] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.allSettled([api.getStats(), api.getInquiries()])
      .then(([statsRes, inqRes]) => {
        if (statsRes.status === 'fulfilled' && statsRes.value?.counts) {
          setCounts(statsRes.value.counts);
        }
        if (inqRes.status === 'fulfilled' && Array.isArray(inqRes.value?.inquiries)) {
          setPendingInquiries(inqRes.value.inquiries.filter((i) => i.status === 'Pending').length);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading dashboard overview..." />;
  }

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 bg-white rounded-3xl border border-[#D5CEBF] shadow-xs space-y-2 gopca-fade-up gopca-hover-lift">
          <span className="text-[11px] text-[#718075] uppercase tracking-wider font-semibold">
            Certified Operators
          </span>
          <div className="font-serif text-3xl font-bold text-[#1B3826]">
            {counts.totalOperators || 0}
          </div>
          <div className="text-[11px] text-[#718075]">
            Active in Live Public Registry
          </div>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-[#D5CEBF] shadow-xs space-y-2 gopca-fade-up gopca-hover-lift" style={{ animationDelay: '60ms' }}>
          <span className="text-[11px] text-[#718075] uppercase tracking-wider font-semibold">
            Personnel &amp; Staff
          </span>
          <div className="font-serif text-3xl font-bold text-[#8C6D37]">
            {counts.staffCount || 0}
          </div>
          <div className="text-[11px] text-[#718075]">
            Officers &amp; Field Inspectors
          </div>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-[#D5CEBF] shadow-xs space-y-2 gopca-fade-up gopca-hover-lift" style={{ animationDelay: '120ms' }}>
          <span className="text-[11px] text-[#718075] uppercase tracking-wider font-semibold">
            Approved Inputs
          </span>
          <div className="font-serif text-3xl font-bold text-[#1B3826]">
            {counts.approvedInputs || 0}
          </div>
          <div className="text-[11px] text-[#718075]">
            Approved Producers in Registry
          </div>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-[#D5CEBF] shadow-xs space-y-2 gopca-fade-up gopca-hover-lift" style={{ animationDelay: '180ms' }}>
          <span className="text-[11px] text-[#718075] uppercase tracking-wider font-semibold">
            Citizen Inquiries
          </span>
          <div className="font-serif text-3xl font-bold text-[#2A4D37]">
            {pendingInquiries}
          </div>
          <div className="text-[11px] text-[#718075]">
            Awaiting Officer Response
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-8 shadow-xs space-y-4 gopca-fade-up" style={{ animationDelay: '220ms' }}>
        <h2 className="font-serif text-xl font-bold text-[#18231C]">Quick Administrative Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onAddOperator('Individual Farmer')}
            className="gopca-btn-shine inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-all active:scale-[0.97] shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
            <span>Register Farmer Operator</span>
          </button>
          <button
            type="button"
            onClick={() => onAddOperator('Grower Group (ICS)')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#1B3826] bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl hover:bg-[#F2EDE2] transition-all active:scale-[0.98] shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-[#8C6D37]" />
            <span>Register ICS Grower Group</span>
          </button>
        </div>
      </div>
    </div>
  );
};
