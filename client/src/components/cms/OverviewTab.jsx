import React from 'react';
import { Plus } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';

export const OverviewTab = ({ onAddOperator, onPublishCircular, onViewApplications }) => {
  const { operators, icsList, approvedInputs, inquiries, applications, updateApplicationStatus } = useCMS();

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
            Pending Applications
          </span>
          <div className="font-serif text-3xl font-bold text-[#8C6D37]">
            {applications.filter((a) => a.status === 'Submitted' || a.status === 'Under Review').length}
          </div>
          <div className="text-[11px] text-[#718075]">
            Awaiting Scrutiny / Inspection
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
            Commercial Bio-Formulations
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

      {/* Recent Submitted Applications Table */}
      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
        <div className="p-5 border-b border-[#EDE7DC] flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-[#18231C]">
            Recent Applications Requiring Action
          </h3>
          <button
            type="button"
            onClick={onViewApplications}
            className="text-xs font-semibold text-[#8C6D37] hover:underline"
          >
            View All ({applications.length}) →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] text-[#6A786F] text-[11px] uppercase tracking-wider border-b border-[#EDE7DC]">
              <tr>
                <th className="py-3 px-4">App No.</th>
                <th className="py-3 px-4">Applicant</th>
                <th className="py-3 px-4">District / Area</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Quick Workflow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {applications.slice(0, 5).map((app) => (
                <tr key={app.id} className="hover:bg-[#FAF8F5]">
                  <td className="py-3.5 px-4 font-mono font-semibold text-[#1B3826]">
                    {app.applicationNo}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[#18231C]">
                      {app.formData?.fullName || 'Applicant'}
                    </div>
                    <div className="text-[11px] text-[#718075]">
                      {app.formData?.mobile}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    {app.formData?.district} ({app.formData?.areaAcres} Ha)
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-300">
                      {app.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        updateApplicationStatus(
                          app.id,
                          app.status === 'Submitted' ? 'Under Review' : 'Approved',
                          'Status advanced in officer console'
                        );
                      }}
                      className="px-2.5 py-1 text-xs font-medium text-[#1B3826] bg-[#FAF8F5] border border-[#DFD8CC] rounded-lg hover:bg-[#1B3826] hover:text-white transition-all"
                    >
                      Advance Status →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
