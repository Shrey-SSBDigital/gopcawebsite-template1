import React from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';

export const SettingsTab = () => {
  const { exportBackupJson, resetToDefaults } = useCMS();

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#18231C]">
          System Data Administration &amp; Backups
        </h2>
        <p className="text-xs text-[#6A786F]">
          Export JSON snapshots, restore database states, or reset to official statutory defaults.
        </p>
      </div>

      <div className="p-6 bg-white rounded-3xl border border-[#D5CEBF] shadow-xs space-y-4">
        <h3 className="font-serif text-xl font-bold text-[#18231C]">
          1. Full JSON State Snapshot
        </h3>
        <p className="text-xs text-[#526055] leading-relaxed">
          Download a complete serialized backup containing all certified operators, submitted applications, gazette circulars, approved inputs, and staff records.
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

      <div className="p-6 bg-white rounded-3xl border border-[#D5CEBF] shadow-xs space-y-4">
        <h3 className="font-serif text-xl font-bold text-[#18231C]">
          2. Factory Reset to Official GOPCA Defaults
        </h3>
        <p className="text-xs text-[#526055] leading-relaxed">
          Re-seeds the database with the official Gujarat Organic Products Certification Agency registry data.
        </p>
        <button
          type="button"
          onClick={() => {
            if (confirm('Reset entire system state back to statutory GOPCA baseline?')) {
              resetToDefaults();
            }
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-rose-800 bg-rose-50 border border-rose-300 rounded-xl hover:bg-rose-100 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset to Official Defaults</span>
        </button>
      </div>
    </div>
  );
};
