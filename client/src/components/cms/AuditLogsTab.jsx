import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { api } from '../../services/api';

const FILTER_TABS = [
  { id: 'ALL', label: 'All Activity' },
  { id: 'CUSTOMIZER', label: 'Site Customizer' },
  { id: 'CREATED', label: 'Created / Imported' },
  { id: 'UPDATED', label: 'Updated / Role' },
  { id: 'DELETED', label: 'Deleted' },
  { id: 'SECURITY', label: 'Users & Security' }
];

function getActionBadgeClasses(action = '') {
  if (action.includes('DELETE')) return 'bg-rose-50 text-rose-800 border-rose-200';
  if (action.includes('CREATE') || action.includes('BULK_IMPORT')) {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (action.includes('SITE_CUSTOMIZER')) return 'bg-indigo-50 text-indigo-800 border-indigo-200';
  if (action.includes('UPDATE') || action.includes('ROLE_CHANGE')) {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  if (action.includes('PASSWORD')) return 'bg-blue-50 text-blue-800 border-blue-200';
  return 'bg-gray-50 text-gray-800 border-gray-200';
}

function matchesCategory(action = '', category = 'ALL') {
  if (category === 'ALL') return true;
  if (category === 'CUSTOMIZER') return action.startsWith('SITE_CUSTOMIZER');
  if (category === 'CREATED') return action.includes('CREATE') || action.includes('BULK_IMPORT');
  if (category === 'UPDATED') return action.includes('UPDATE') || action.includes('ROLE_CHANGE');
  if (category === 'DELETED') return action.includes('DELETE');
  if (category === 'SECURITY') {
    return ['USER_CREATE', 'USER_DELETE', 'ROLE_CHANGE', 'PASSWORD_SET', 'PASSWORD_RESET_REQUEST'].includes(action);
  }
  return true;
}

export const AuditLogsTab = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await api.getAuditLogs();
      if (Array.isArray(res?.logs)) setLogs(res.logs);
    } catch (err) {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filteredLogs = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return logs.filter((l) => {
      const matchesCat = matchesCategory(l.action, filterType);
      const matchesSearch =
        !q ||
        (l.actorEmail || '').toLowerCase().includes(q) ||
        (l.actorRole || '').toLowerCase().includes(q) ||
        (l.targetEmail || '').toLowerCase().includes(q) ||
        (l.details || '').toLowerCase().includes(q) ||
        (l.action || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [logs, filterType, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            CMS Activity &amp; Security Audit Logs
          </h2>
          <p className="text-xs text-[#6A786F]">
            Tracks every CMS change performed by editors and admins — when, who, action, target, and what changed.
          </p>
        </div>

        <button
          type="button"
          onClick={loadLogs}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#D5CEBF] rounded-xl text-xs font-semibold text-[#1B3826] hover:bg-[#FAF8F5] shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
                filterType === tab.id
                  ? 'bg-[#1B3826] text-white font-semibold'
                  : 'bg-white text-[#4A574D] border border-[#DFD8CC] hover:bg-[#F2EDE2]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search who, action, details..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[780px]">
            <thead className="bg-[#FAF8F5] text-[#6A786F] text-[11px] uppercase tracking-wider border-b border-[#EDE7DC]">
              <tr>
                <th className="py-3 px-4">When</th>
                <th className="py-3 px-4">Who</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target</th>
                <th className="py-3 px-4">Details (What Changed)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {filteredLogs.map((log, idx) => (
                <tr key={log._id || idx} className="hover:bg-[#FAF8F5] align-top">
                  <td className="py-3 px-4 font-mono text-[11px] text-[#526055] whitespace-nowrap">
                    {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#18231C]">
                      {log.actorEmail || log.actorId || 'system'}
                    </div>
                    {log.actorRole && (
                      <span className="text-[10px] uppercase tracking-wider text-[#8C6D37] font-semibold">
                        {log.actorRole}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-mono font-semibold whitespace-nowrap ${getActionBadgeClasses(log.action)}`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#1B3826] font-medium">
                    {log.targetEmail || log.targetId || '—'}
                  </td>
                  <td className="py-3 px-4 text-[#445248] max-w-lg break-words">
                    {log.details || '—'}
                  </td>
                </tr>
              ))}
              {!loading && filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#718075]">
                    No audit logs recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
