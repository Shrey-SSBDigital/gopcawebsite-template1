import React from 'react';
import { Trash2 } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { formatDateDDMMYYYY } from '../../utils/dateFormat';

export const ApplicationsTab = () => {
  const { applications, updateApplicationStatus, deleteApplication } = useCMS();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#18231C]">
          Certification Applications Review Console
        </h2>
        <p className="text-xs text-[#6A786F]">
          Review submissions received via the public Apply portal, update statutory stages, and record scrutiny remarks.
        </p>
      </div>

      <div className="space-y-4">
        {applications.map((app) => (
          <div
            key={app.id}
            className="bg-white rounded-3xl border border-[#D5CEBF] p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-[#1B3826] px-2.5 py-1 bg-[#EBF2ED] rounded border border-[#CCE0D3]">
                  {app.applicationNo}
                </span>
                <span className="text-xs text-[#718075]">
                  Submitted: {formatDateDDMMYYYY(app.createdAt || Date.now())}
                </span>
              </div>

              <h3 className="font-serif text-xl font-bold text-[#18231C]">
                {app.formData?.fullName} — {app.formData?.entityName || 'Individual Farm'}
              </h3>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#526055]">
                <span>📞 {app.formData?.mobile}</span>
                <span>📍 {app.formData?.village}, {app.formData?.taluka}, {app.formData?.district}</span>
                <span>🌾 {app.formData?.primaryCrops} ({app.formData?.areaAcres} Ha)</span>
              </div>

              {app.officerRemarks && (
                <div className="text-[11px] text-[#78887D] italic bg-[#FAF8F5] p-2.5 rounded-xl border border-[#EDE7DC]">
                  Officer Log: {app.officerRemarks}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <select
                value={app.status}
                onChange={(e) => updateApplicationStatus(app.id, e.target.value, app.officerRemarks)}
                className="px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-semibold text-[#18231C]"
              >
                <option value="Submitted">Submitted</option>
                <option value="Under Review">Under Review</option>
                <option value="Field Inspection Scheduled">Field Inspection Scheduled</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  if (confirm(`Archive application ${app.applicationNo}?`)) {
                    deleteApplication(app.id);
                  }
                }}
                className="p-2 text-rose-700 hover:bg-rose-50 rounded-xl"
                title="Archive Application"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
