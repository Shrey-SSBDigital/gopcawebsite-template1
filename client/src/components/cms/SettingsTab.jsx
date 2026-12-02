import React from 'react';
import { Download } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';

export const SettingsTab = () => {
  const { exportBackupJson } = useCMS();

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#18231C]">
          System Data Administration &amp; Backups
        </h2>
        <p className="text-xs text-[#6A786F]">
          Export JSON snapshots of the current GOPCA registry state.
        </p>
      </div>

      <div className="p-6 bg-white rounded-3xl border border-[#D5CEBF] shadow-xs space-y-4">
        <h3 className="font-serif text-xl font-bold text-[#18231C]">
          Full JSON State Snapshot
        </h3>
        <p className="text-xs text-[#526055] leading-relaxed">
          Download a complete serialized backup containing all certified operators, ICS groups, documents, approved inputs, staff, and CMS records.
        </p>
        <button
          type="button"
          onClick={exportBackupJson}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors shadow-xs"
        >
          <Download className="w-4 h-4 text-[#D4A373]" />
          <span>Export State JSON Backup</span>
        </button>
      </div>
    </div>
  );
};
