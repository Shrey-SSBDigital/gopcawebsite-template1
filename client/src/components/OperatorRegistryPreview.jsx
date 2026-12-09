import React, { useState, useMemo, useEffect } from 'react';
import { api } from '../services/api';
import { useSiteConfig } from '../context/SiteConfigContext';
import { districtsList } from '../data/districts';
import { formatDateDDMMYYYY } from '../utils/dateFormat';
import { usePagination, TablePagination } from './common/TablePagination';
import { Reveal } from './common/Reveal';
import { Search, Filter, ShieldCheck, MapPin, Eye, FileText } from 'lucide-react';

export const OperatorRegistryPreview = ({
  onSelectOperator,
  initialOperators = null,
  initialIcs = null
}) => {
  const { siteConfig } = useSiteConfig();
  const [operators, setOperators] = useState(Array.isArray(initialOperators) ? initialOperators : []);
  const [icsList, setIcsList] = useState(Array.isArray(initialIcs) ? initialIcs : []);

  useEffect(() => {
    if (Array.isArray(initialOperators) && Array.isArray(initialIcs)) {
      setOperators(initialOperators);
      setIcsList(initialIcs);
      return;
    }
    Promise.allSettled([api.getOperators(), api.getICS()]).then(([opsRes, icsRes]) => {
      if (opsRes.status === 'fulfilled' && Array.isArray(opsRes.value?.operators)) {
        setOperators(opsRes.value.operators);
      }
      if (icsRes.status === 'fulfilled' && Array.isArray(icsRes.value?.ics)) {
        setIcsList(icsRes.value.ics);
      }
    });
  }, [initialOperators, initialIcs]);
  const regCfg = siteConfig?.sections?.registry || {};
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('All');

  const allOperators = useMemo(() => {
    return [...(operators || []), ...(icsList || [])];
  }, [operators, icsList]);

  const filteredOperators = useMemo(() => {
    return allOperators.filter((op) => {
      const matchesDistrict = selectedDistrict === 'All' || op.district === selectedDistrict;
      const term = searchTerm.toLowerCase().trim();
      const matchesSearch =
        term === '' ||
        op.name?.toLowerCase().includes(term) ||
        op.registrationNumber?.toLowerCase().includes(term) ||
        op.village?.toLowerCase().includes(term) ||
        op.taluka?.toLowerCase().includes(term) ||
        (op.cropTypes && op.cropTypes.some((c) => c.toLowerCase().includes(term)));
      return matchesDistrict && matchesSearch;
    });
  }, [allOperators, searchTerm, selectedDistrict]);

  const pagination = usePagination(filteredOperators, 15, `${searchTerm}|${selectedDistrict}`);

  const getStatusBadge = (status) => {
    const val = String(status || '');
    if (val.includes('Suspended') || val.includes('Terminated')) {
      return {
        bg: 'bg-rose-50 text-rose-800 border-rose-300',
        dot: 'bg-rose-600'
      };
    }
    if (val.includes('Certified Organic')) {
      return {
        bg: 'bg-emerald-50 text-emerald-800 border-emerald-300',
        dot: 'bg-emerald-600'
      };
    }
    if (val.includes('C-2')) {
      return {
        bg: 'bg-amber-50 text-amber-800 border-amber-300',
        dot: 'bg-amber-500'
      };
    }
    if (val.includes('C-1') || val.includes('C-3')) {
      return {
        bg: 'bg-orange-50 text-orange-800 border-orange-300',
        dot: 'bg-orange-500'
      };
    }
    return {
      bg: 'bg-gray-50 text-gray-800 border-gray-300',
      dot: 'bg-gray-500'
    };
  };

  return (
    <section id="registry" className="py-16 sm:py-24 bg-[#FAF8F5] border-b border-[#E3DBD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <Reveal variant="up" className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-[0.2em] text-[#8C6D37] font-semibold mb-2">
              {regCfg.eyebrow || 'Public Transparency Register'}
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#17221A] leading-tight mb-2">
              {regCfg.title || 'Gujarat Certified Operator Registry'}
            </h2>
            <p className="text-xs sm:text-sm text-[#4A574E] leading-relaxed">
              {regCfg.description || 'Official public record of accredited individual farmers, grower groups (ICS), and processors certified by GOPCA under NPOP criteria.'}
            </p>
          </div>

          {/* Search & District Filter Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px]">
              <Search className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search operator, crop, reg no..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs text-[#1F2621] placeholder-[#8A978E] focus:outline-none focus:border-[#1B3826]"
              />
            </div>

            <div className="relative">
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs text-[#1F2621] focus:outline-none focus:border-[#1B3826] pr-8"
              >
                {districtsList.map((d) => (
                  <option key={d} value={d}>
                    {d === 'All' ? 'All Districts' : d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Reveal>

        {/* Table Container */}
        <Reveal variant="up" delay={120} className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[1400px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-[#6A796F] font-semibold">
                  <th className="py-3.5 px-3">S. No.</th>
                  <th className="py-3.5 px-3">Registration No.</th>
                  <th className="py-3.5 px-3">Name of the Operator</th>
                  <th className="py-3.5 px-3">Scope Issuance Date</th>
                  <th className="py-3.5 px-3">Date of Expiry</th>
                  <th className="py-3.5 px-3">Complete Address with District & State</th>
                  <th className="py-3.5 px-3">Organic Status</th>
                  <th className="py-3.5 px-3">Contact Person</th>
                  <th className="py-3.5 px-3 min-w-[240px]">Email ID</th>
                  <th className="py-3.5 px-3">Contact No</th>
                  <th className="py-3.5 px-3">Major Crops Certified</th>
                  <th className="py-3.5 px-3">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE7DC]">
                {filteredOperators.length === 0 ? (
                  <tr>
                    <td colSpan="12" className="py-12 text-center text-[#6A796F]">
                      No operators found matching your search or district criteria.
                    </td>
                  </tr>
                ) : (
                  pagination.paginatedItems.map((op, idx) => {
                    const badge = getStatusBadge(op.status);
                    return (
                      <tr key={op.id || idx} className="gopca-table-row align-top">
                        <td className="py-3.5 px-3 font-mono text-[#8C6D37] font-semibold">
                          {pagination.startIndex + idx + 1}
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[11px] text-[#18231C] whitespace-nowrap">
                          {op.registrationNumber}
                        </td>
                        <td className="py-3.5 px-3 min-w-[200px]">
                          <div className="font-semibold text-xs text-[#18231C]">
                            {op.name}
                          </div>
                          <span className="inline-block mt-1 text-[10px] font-medium text-[#8C6D37] bg-[#FAF8F5] px-1.5 py-0.5 rounded border border-[#E5DFD4]">
                            {op.operatorType}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[11px] text-[#38463D] whitespace-nowrap">
                          {formatDateDDMMYYYY(op.validFrom)}
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[11px] text-[#38463D] whitespace-nowrap">
                          {formatDateDDMMYYYY(op.validUntil)}
                        </td>
                        <td className="py-3.5 px-3 text-[11px] text-[#38463D] min-w-[220px] max-w-[280px]">
                          <div className="line-clamp-3">
                            {op.address || `${op.village ? `VILLAGE-${op.village}, ` : ''}${op.taluka ? `TALUKA-${op.taluka}, ` : ''}DIST-${op.district}, STATE-GUJARAT`}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${badge.bg}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}></span>
                            <span>{op.status}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-xs text-[#18231C] min-w-[140px]">
                          {op.contactPerson || op.name}
                        </td>
                        <td className="py-3.5 px-3 text-[11px] text-[#1B3826] min-w-[240px] whitespace-nowrap">
                          {op.email ? (
                            <a href={`mailto:${op.email}`} className="hover:underline">
                              {op.email}
                            </a>
                          ) : '—'}
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[11px] text-[#38463D] whitespace-nowrap">
                          {op.contactNumber || '—'}
                        </td>
                        <td className="py-3.5 px-3 text-[11px] text-[#3A483E] min-w-[240px] max-w-[340px]">
                          <div
                            className="line-clamp-3"
                            title={op.crops || (op.cropTypes && op.cropTypes.join(', ')) || ''}
                          >
                            {op.crops || (op.cropTypes && op.cropTypes.join(', ')) || '—'}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-[11px] text-[#6F7D73] min-w-[120px] max-w-[220px]">
                          <div className="line-clamp-3" title={op.remarks || ''}>
                            {op.remarks || '—'}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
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
            itemLabel="operators"
          />
        </Reveal>
      </div>
    </section>
  );
};
