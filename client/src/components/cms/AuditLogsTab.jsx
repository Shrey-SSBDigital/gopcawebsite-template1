import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { api } from '../../services/api';

const ACTION_BADGE_MAP = {
  USER_CREATE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  USER_DELETE: 'bg-rose-50 text-rose-800 border-rose-200',
  ROLE_CHANGE: 'bg-amber-50 text-amber-800 border-amber-200',
  PASSWORD_SET: 'bg-blue-50 text-blue-800 border-blue-200',
  PASSWORD_RESET_REQUEST: 'bg-purple-50 text-purple-800 border-purple-200'
};

export const AuditLogsTab = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('ALL');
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
      const matchesAction = actionFilter === 'ALL' || l.action === actionFilter;
      const matchesSearch =
        !q ||
        (l.actorEmail || '').toLowerCase().includes(q) ||
        (l.targetEmail || '').toLowerCase().includes(q) ||
        (l.details || '').toLowerCase().includes(q) ||
        (l.action || '').toLowerCase().includes(q);
      return matchesAction && matchesSearch;
    });
  }, [logs, actionFilter, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            Security &amp; User Audit Logs
          </h2>
          <p className="text-xs text-[#6A786F]">
            Tracks who created/deleted users, changed roles, or set/reset passwords and when.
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

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'USER_CREATE', 'USER_DELETE', 'ROLE_CHANGE', 'PASSWORD_SET', 'PASSWORD_RESET_REQUEST'].map((act) => (
            <button
              key={act}
              type="button"
              onClick={() => setActionFilter(act)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
                actionFilter === act
                  ? 'bg-[#1B3826] text-white font-semibold'
                  : 'bg-white text-[#4A574D] border border-[#DFD8CC] hover:bg-[#F2EDE2]'
              }`}
            >
              {act}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search actor, target, details..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[740px]">
            <thead className="bg-[#FAF8F5] text-[#6A786F] text-[11px] uppercase tracking-wider border-b border-[#EDE7DC]">
              <tr>
                <th className="py-3 px-4">When</th>
                <th className="py-3 px-4">Actor (Who)</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target (Whom)</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {filteredLogs.map((log, idx) => (
                <tr key={log._id || idx} className="hover:bg-[#FAF8F5]">
                  <td className="py-3 px-4 font-mono text-[11px] text-[#526055] whitespace-nowrap">
                    {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                  </td>
                  <td className="py-3 px-4 font-medium text-[#18231C]">
                    {log.actorEmail || log.actorId || 'system'}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-mono font-semibold whitespace-nowrap ${
                        ACTION_BADGE_MAP[log.action] || 'bg-gray-50 text-gray-800 border-gray-200'
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#1B3826]">
                    {log.targetEmail || log.targetId || '—'}
                  </td>
                  <td className="py-3 px-4 text-[#445248] max-w-md">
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
