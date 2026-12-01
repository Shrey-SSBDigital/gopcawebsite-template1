import React from 'react';
import { Plus } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';

export const OverviewTab = ({ onAddOperator, onPublishCircular }) => {
  const { operators, icsList, staff, approvedInputs, inquiries } = useCMS();

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 bg-white rounded-3xl border border-[#D5CEBF] shadow-xs space-y-2">
          <span className="text-[11px] text-[#718075] uppercase tracking-wider font-semibold">
            Certified Operators
          </span>
          <div className="font-serif text-3xl font-bold text-[#1B3826]">
            {operators.length + icsList.length}
          </div>
          <div className="text-[11px] text-[#718075]">
            Active in Live Public Registry
          </div>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-[#D5CEBF] shadow-xs space-y-2">
          <span className="text-[11px] text-[#718075] uppercase tracking-wider font-semibold">
            Personnel &amp; Staff
          </span>
          <div className="font-serif text-3xl font-bold text-[#8C6D37]">
            {staff.length}
          </div>
          <div className="text-[11px] text-[#718075]">
            Officers &amp; Field Inspectors
          </div>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-[#D5CEBF] shadow-xs space-y-2">
          <span className="text-[11px] text-[#718075] uppercase tracking-wider font-semibold">
            Approved Inputs
          </span>
          <div className="font-serif text-3xl font-bold text-[#1B3826]">
            {approvedInputs.length}
          </div>
          <div className="text-[11px] text-[#718075]">
            Approved Producers in Registry
          </div>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-[#D5CEBF] shadow-xs space-y-2">
          <span className="text-[11px] text-[#718075] uppercase tracking-wider font-semibold">
            Citizen Inquiries
          </span>
          <div className="font-serif text-3xl font-bold text-[#2A4D37]">
            {inquiries.filter((i) => i.status === 'Pending').length}
          </div>
          <div className="text-[11px] text-[#718075]">
            Awaiting Officer Response
          </div>
        </div>
      </div>

      {/* Quick Action Banner */}
      <div className="p-6 bg-[#EAF2ED] rounded-3xl border border-[#CDE0D3] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-xl font-bold text-[#1B3826]">
            Directorate Fast-Action Console
          </h3>
          <p className="text-xs text-[#35533F] mt-0.5">
            Direct statutory control for adding certified operators, publishing official circulars, and updating inspection workflows.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onAddOperator('Individual Farmer')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
            <span>Add Farmer Operator</span>
          </button>

          <button
            type="button"
            onClick={() => onAddOperator('Grower Group (ICS)')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#2A4D37] rounded-xl hover:bg-[#1B3826] transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
            <span>Add ICS Group</span>
          </button>

          <button
            type="button"
            onClick={onPublishCircular}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#1B3826] bg-white border border-[#CDE0D3] rounded-xl hover:bg-[#FAF8F5] transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[#8C6D37]" />
            <span>Publish Circular</span>
          </button>
        </div>
      </div>
    </div>
  );
};
