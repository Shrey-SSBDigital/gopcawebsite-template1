import React from 'react';
import { Trash2 } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';

export const InquiriesTab = () => {
  const { inquiries, updateInquiryStatus, deleteInquiry } = useCMS();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#18231C]">
          Citizen &amp; Farmer Grievances Desk
        </h2>
        <p className="text-xs text-[#6A786F]">
          Inquiries and support requests submitted through the online public portal.
        </p>
      </div>

      <div className="space-y-4">
        {inquiries.map((inq) => (
          <div
            key={inq.id}
            className="bg-white rounded-2xl border border-[#D5CEBF] p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-sm text-[#18231C]">{inq.name}</span>
                <span className="text-xs text-[#718075]">📞 {inq.contact}</span>
                {inq.email && <span className="text-xs text-[#718075]">✉ {inq.email}</span>}
              </div>

              <div className="text-xs text-[#526055]">
                Location: {inq.address || 'Gujarat State'}
              </div>

              <p className="text-xs text-[#38463D] bg-[#FAF8F5] p-3 rounded-xl border border-[#EDE7DC] leading-relaxed">
                "{inq.message}"
              </p>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={inq.status}
                onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                className="px-3 py-1.5 bg-white border border-[#DFD8CC] rounded-xl text-xs font-semibold text-[#18231C]"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>

              <button
                type="button"
                onClick={() => deleteInquiry(inq.id)}
                className="p-2 text-rose-700 hover:bg-rose-50 rounded-lg"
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
