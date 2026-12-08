import React, { useState, useMemo, useEffect } from 'react';
import { api } from '../services/api';
import { useSiteConfig } from '../context/SiteConfigContext';
import { LoadingSpinner } from './common/LoadingSpinner';
import { districtsList } from '../data/staticData';
import { formatDateDDMMYYYY } from '../utils/dateFormat';
import { usePagination, TablePagination } from './common/TablePagination';
import { Search, MapPin, Eye, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';

export const RegistryViews = ({ registerType, onNavigate, onSelectOperator }) => {
  const { siteConfig } = useSiteConfig();
  const [operators, setOperators] = useState([]);
  const [icsList, setIcsList] = useState([]);
  const [approvedInputs, setApprovedInputs] = useState([]);
  const [inspectionPlans, setInspectionPlans] = useState([]);
  const [discontinuedOps, setDiscontinuedOps] = useState([]);
  const [terminatedOps, setTerminatedOps] = useState([]);
  const [suspendedOps, setSuspendedOps] = useState([]);
  const [loading, setLoading] = useState(true);
  const inspectionPlan = inspectionPlans[0]?.rows || [];

  useEffect(() => {
    setLoading(true);
    let req;
    if (registerType === 'active-individual' || registerType === 'farmer-details') {
      req = api.getOperators().then((res) => Array.isArray(res?.operators) && setOperators(res.operators));
    } else if (registerType === 'active-ics') {
      req = api.getICS().then((res) => Array.isArray(res?.ics) && setIcsList(res.ics));
    } else if (registerType === 'approved-inputs') {
      req = api.getInputs().then((res) => Array.isArray(res?.inputs) && setApprovedInputs(res.inputs));
    } else if (registerType === 'inspection-plan') {
      req = api.getInspectionPlans().then((res) => Array.isArray(res?.plans) && setInspectionPlans(res.plans));
    } else if (registerType === 'suspended') {
      req = api.getStatusOperators('suspended').then((res) => Array.isArray(res?.records) && setSuspendedOps(res.records));
    } else if (registerType === 'terminated') {
      req = api.getStatusOperators('terminated').then((res) => Array.isArray(res?.records) && setTerminatedOps(res.records));
    } else if (registerType === 'discontinued') {
      req = api.getStatusOperators('discontinued').then((res) => Array.isArray(res?.records) && setDiscontinuedOps(res.records));
    }
    Promise.resolve(req)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [registerType]);

  const pageCfg = siteConfig?.pages?.[registerType] || {};

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [selectedPlanYear, setSelectedPlanYear] = useState('');

  const activeInspectionPlan = useMemo(() => {
    if (inspectionPlans.length === 0) {
      return { year: '2026', title: 'Annual Inspection Plan 2026', rows: inspectionPlan || [] };
    }
    return (
      inspectionPlans.find((p) => String(p.year) === String(selectedPlanYear)) ||
      inspectionPlans[0]
    );
  }, [inspectionPlans, inspectionPlan, selectedPlanYear]);

  const filteredIndividual = useMemo(() => {
    return (operators || []).filter((o) => {
      const isInd = o.operatorType !== 'Grower Group (ICS)';
      const matchDist = selectedDistrict === 'All' || o.district === selectedDistrict;
      const term = searchTerm.toLowerCase();
      const matchSearch =
        term === '' ||
        o.name.toLowerCase().includes(term) ||
        o.registrationNumber.toLowerCase().includes(term) ||
        (o.village || '').toLowerCase().includes(term) ||
        (o.crops || '').toLowerCase().includes(term) ||
        (o.cropTypes && o.cropTypes.some((c) => c.toLowerCase().includes(term)));
      return isInd && matchDist && matchSearch;
    });
  }, [operators, searchTerm, selectedDistrict]);

  const filteredICS = useMemo(() => {
    return (icsList || []).filter((o) => {
      const matchDist = selectedDistrict === 'All' || o.district === selectedDistrict;
      const term = searchTerm.toLowerCase();
      const matchSearch =
        term === '' ||
        o.name.toLowerCase().includes(term) ||
        o.registrationNumber.toLowerCase().includes(term) ||
        (o.district || '').toLowerCase().includes(term) ||
        (o.crops || '').toLowerCase().includes(term);
      return matchDist && matchSearch;
    });
  }, [icsList, searchTerm, selectedDistrict]);

  const filteredInputs = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return approvedInputs
      .map((group) => {
        const items =
          Array.isArray(group.products) && group.products.length > 0
            ? group.products
            : [{ productName: group.productName, use: group.use, validity: group.validity }];

        if (!term) return { ...group, products: items };

        const producerMatch = (group.producerName || group.producer || '').toLowerCase().includes(term);
        if (producerMatch) return { ...group, products: items };

        const matchingItems = items.filter(
          (p) =>
            (p.productName || '').toLowerCase().includes(term) ||
            (p.use || '').toLowerCase().includes(term)
        );
        return matchingItems.length > 0 ? { ...group, products: matchingItems } : null;
      })
      .filter(Boolean);
  }, [approvedInputs, searchTerm]);

  const indPagination = usePagination(filteredIndividual, 15, `${registerType}|${searchTerm}|${selectedDistrict}`);
  const icsPagination = usePagination(filteredICS, 15, `${registerType}|${searchTerm}|${selectedDistrict}`);
  const inputsPagination = usePagination(filteredInputs, 10, `${registerType}|${searchTerm}`);
  const planPagination = usePagination(activeInspectionPlan?.rows || [], 12, `${registerType}|${activeInspectionPlan?.year}`);
  const suspendedPagination = usePagination(suspendedOps, 15, registerType);
  const terminatedPagination = usePagination(terminatedOps, 15, registerType);
  const discontinuedPagination = usePagination(discontinuedOps, 25, registerType);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading register data..." />;
  }

  const getTitle = () => {
    switch (registerType) {
      case 'active-individual':
        return "Active Operator's List (Crop - Individual)";
      case 'active-ics':
        return "Active Operator's List (Grower Group / ICS)";
      case 'farmer-details':
        return 'Grower Group Farmers Details';
      case 'approved-inputs':
        return 'GOPCA Approved Inputs List';
      case 'inspection-plan':
        return activeInspectionPlan?.title || `Annual Inspection Plan ${activeInspectionPlan?.year || '2026'}`;
      case 'discontinued':
        return 'List of Discontinued Operators';
      case 'terminated':
        return 'List of Terminated Operators';
      case 'suspended':
        return 'Suspended Operators List';
      default:
        return 'Statutory Operator Register';
    }
  };

  return (
    <div className="py-12 sm:py-16 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#8C6D37] uppercase tracking-widest font-semibold mb-3">
          <button onClick={() => onNavigate('home')} className="hover:underline">
            Home
          </button>
          <span>/</span>
          <span>Registers & Resources</span>
          <span>/</span>
          <span className="text-[#18231C]">{getTitle()}</span>
        </div>

        {/* Header with Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#17221A] leading-tight mb-2">
              {pageCfg.title || getTitle()}
            </h1>
            <p className="text-xs sm:text-sm text-[#4A574E]">
              {pageCfg.subtitle || 'Public record maintained by the Gujarat Organic Products Certification Agency under NPOP accreditation NPOP/NAB/0028.'}
            </p>
          </div>

          {/* Search Filter */}
          {['active-individual', 'active-ics', 'farmer-details', 'approved-inputs'].includes(registerType) && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[220px]">
                <Search className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter records..."
                  className="w-full pl-9 pr-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs text-[#1F2621] focus:outline-none focus:border-[#1B3826]"
                />
              </div>

              {['active-individual', 'active-ics'].includes(registerType) && (
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs text-[#1F2621] focus:outline-none focus:border-[#1B3826]"
                >
                  {districtsList.map((d) => (
                    <option key={d} value={d}>
                      {d === 'All' ? 'All Districts' : d}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
        </div>

        {/* View 1: Active Individual */}
        {registerType === 'active-individual' && (
          <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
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
                  {indPagination.paginatedItems.map((op, idx) => (
                    <tr key={op.id || idx} className="hover:bg-[#FAF8F5]/80 transition-colors align-top">
                      <td className="py-3.5 px-3 font-mono text-[#8C6D37] font-semibold">{indPagination.startIndex + idx + 1}</td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-[#18231C] whitespace-nowrap">{op.registrationNumber}</td>
                      <td className="py-3.5 px-3 font-semibold text-xs text-[#18231C] min-w-[190px]">{op.name}</td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-[#38463D] whitespace-nowrap">{formatDateDDMMYYYY(op.validFrom)}</td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-[#38463D] whitespace-nowrap">{formatDateDDMMYYYY(op.validUntil)}</td>
                      <td className="py-3.5 px-3 text-[11px] text-[#38463D] min-w-[220px]">
                        {op.address || `${op.village ? `VILLAGE-${op.village}, ` : ''}${op.taluka ? `TALUKA-${op.taluka}, ` : ''}DIST-${op.district}, STATE-GUJARAT`}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300">
                          {op.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#18231C] min-w-[140px]">{op.contactPerson || op.name}</td>
                      <td className="py-3.5 px-3 text-[11px] text-[#1B3826] min-w-[240px] whitespace-nowrap">
                        {op.email ? <a href={`mailto:${op.email}`} className="hover:underline">{op.email}</a> : '—'}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-[#38463D] whitespace-nowrap">{op.contactNumber || '—'}</td>
                      <td className="py-3.5 px-3 text-[11px] text-[#334237] min-w-[220px]">
                        {op.crops || (op.cropTypes && op.cropTypes.join(', ')) || '—'}
                      </td>
                      <td className="py-3.5 px-3 text-[11px] text-[#6F7D73] min-w-[100px]">{op.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <TablePagination
              currentPage={indPagination.currentPage}
              totalPages={indPagination.totalPages}
              totalItems={indPagination.totalItems}
              startIndex={indPagination.startIndex}
              endIndex={indPagination.endIndex}
              pageSize={indPagination.pageSize}
              onPageChange={indPagination.setCurrentPage}
              onPageSizeChange={indPagination.setPageSize}
              itemLabel="operators"
            />
          </div>
        )}

        {/* View 2: Active ICS Groups */}
        {registerType === 'active-ics' && (
          <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[1400px]">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-[#6A796F] font-semibold">
                    <th className="py-3.5 px-3">S. No.</th>
                    <th className="py-3.5 px-3">Registration No.</th>
                    <th className="py-3.5 px-3">Name of the Operator (ICS)</th>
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
                  {icsPagination.paginatedItems.map((op, idx) => (
                    <tr key={op.id || idx} className="hover:bg-[#FAF8F5]/80 transition-colors align-top">
                      <td className="py-3.5 px-3 font-mono text-[#8C6D37] font-semibold">{icsPagination.startIndex + idx + 1}</td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-[#18231C] whitespace-nowrap">{op.registrationNumber}</td>
                      <td className="py-3.5 px-3 font-semibold text-xs text-[#18231C] min-w-[220px]">{op.name}</td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-[#38463D] whitespace-nowrap">{formatDateDDMMYYYY(op.validFrom)}</td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-[#38463D] whitespace-nowrap">{formatDateDDMMYYYY(op.validUntil)}</td>
                      <td className="py-3.5 px-3 text-[11px] text-[#38463D] min-w-[220px]">
                        {op.address || `${op.village ? `VILLAGE-${op.village}, ` : ''}${op.taluka ? `TALUKA-${op.taluka}, ` : ''}DIST-${op.district}, STATE-GUJARAT`}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300">
                          {op.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#18231C] min-w-[140px]">{op.contactPerson || op.name}</td>
                      <td className="py-3.5 px-3 text-[11px] text-[#1B3826] min-w-[240px] whitespace-nowrap">
                        {op.email ? <a href={`mailto:${op.email}`} className="hover:underline">{op.email}</a> : '—'}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-[#38463D] whitespace-nowrap">{op.contactNumber || '—'}</td>
                      <td className="py-3.5 px-3 text-[11px] text-[#334237] min-w-[220px]">
                        {op.crops || (op.cropTypes && op.cropTypes.join(', ')) || '—'}
                      </td>
                      <td className="py-3.5 px-3 text-[11px] text-[#6F7D73] min-w-[100px]">{op.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <TablePagination
              currentPage={icsPagination.currentPage}
              totalPages={icsPagination.totalPages}
              totalItems={icsPagination.totalItems}
              startIndex={icsPagination.startIndex}
              endIndex={icsPagination.endIndex}
              pageSize={icsPagination.pageSize}
              onPageChange={icsPagination.setCurrentPage}
              onPageSizeChange={icsPagination.setPageSize}
              itemLabel="ICS groups"
            />
          </div>
        )}

        {/* View 3: Approved Inputs */}
        {registerType === 'approved-inputs' && (
          <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[760px]">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-[#D5CEBF] text-[11px] uppercase tracking-wider text-[#6A796F] font-semibold">
                    <th className="py-3.5 px-4 border-r border-[#EDE7DC] w-20">Sr. No</th>
                    <th className="py-3.5 px-4 border-r border-[#EDE7DC] w-72">Producers Name</th>
                    <th className="py-3.5 px-4 border-r border-[#EDE7DC]">Products</th>
                    <th className="py-3.5 px-4 border-r border-[#EDE7DC]">Use</th>
                    <th className="py-3.5 px-4 font-mono whitespace-nowrap">Validity</th>
                  </tr>
                </thead>
                <tbody>
                  {inputsPagination.paginatedItems.map((group, gIdx) => {
                    const items = group.products || [];
                    return items.map((prod, pIdx) => (
                      <tr key={`${group.id || gIdx}-${pIdx}`} className="border-b border-[#EDE7DC] hover:bg-[#FAF8F5]/80 transition-colors">
                        {pIdx === 0 && (
                          <td
                            rowSpan={items.length}
                            className="py-4 px-4 font-mono text-[#8C6D37] font-bold align-middle border-r border-[#EDE7DC] bg-[#FAF8F5]/40"
                          >
                            {group.srNo || gIdx + 1}
                          </td>
                        )}
                        {pIdx === 0 && (
                          <td
                            rowSpan={items.length}
                            className="py-4 px-4 align-middle border-r border-[#EDE7DC] bg-white"
                          >
                            <div className="space-y-3">
                              <div className="font-semibold text-[#18231C] leading-snug">
                                {group.producerName || group.producer}
                              </div>
                              {group.producerLogo && (
                                <img
                                  src={group.producerLogo}
                                  alt={group.producerName || 'Producer Logo'}
                                  className="max-h-16 max-w-[180px] object-contain"
                                />
                              )}
                            </div>
                          </td>
                        )}
                        <td className="py-3 px-4 font-medium text-[#1B3826] border-r border-[#EDE7DC]">
                          {prod.productName}
                        </td>
                        <td className="py-3 px-4 text-[#526055] border-r border-[#EDE7DC]">
                          {prod.use}
                        </td>
                        <td className="py-3 px-4 font-mono text-[#2D5A3C] font-semibold whitespace-nowrap">
                          {formatDateDDMMYYYY(prod.validity, prod.validity)}
                        </td>
                      </tr>
                    ));
                  })}
                </tbody>
              </table>
            </div>
            <TablePagination
              currentPage={inputsPagination.currentPage}
              totalPages={inputsPagination.totalPages}
              totalItems={inputsPagination.totalItems}
              startIndex={inputsPagination.startIndex}
              endIndex={inputsPagination.endIndex}
              pageSize={inputsPagination.pageSize}
              onPageChange={inputsPagination.setCurrentPage}
              onPageSizeChange={inputsPagination.setPageSize}
              itemLabel="producers"
            />
          </div>
        )}

        {/* View 5: Annual Inspection Plan (Year-wise) */}
        {registerType === 'inspection-plan' && (
          <div className="space-y-4">
            {inspectionPlans.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-[#D5CEBF] p-3.5 shadow-xs">
                <span className="text-xs font-semibold text-[#6A796F] uppercase tracking-wider">
                  Select Inspection Year:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {inspectionPlans.map((plan) => {
                    const isCurrent = String(activeInspectionPlan?.year) === String(plan.year);
                    return (
                      <button
                        key={plan.year}
                        type="button"
                        onClick={() => setSelectedPlanYear(String(plan.year))}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold transition-colors ${
                          isCurrent
                            ? 'bg-[#1B3826] text-white shadow-xs'
                            : 'bg-[#FAF8F5] text-[#445248] border border-[#DFD8CC] hover:bg-[#EFEAE0]'
                        }`}
                      >
                        {plan.year}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs min-w-[700px]">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-[#6A796F] font-semibold">
                      <th className="py-3.5 px-4">Month</th>
                      <th className="py-3.5 px-4">Total Operators Target</th>
                      <th className="py-3.5 px-4">Announced Audits</th>
                      <th className="py-3.5 px-4">Additional Audits</th>
                      <th className="py-3.5 px-4">Unannounced Audits</th>
                      <th className="py-3.5 px-4">Samples to be Drawn</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE7DC]">
                    {planPagination.paginatedItems.map((p, idx) => (
                      <tr key={idx} className="hover:bg-[#FAF8F5]/80 transition-colors">
                        <td className="py-3.5 px-4 font-semibold text-[#18231C]">{p.month}</td>
                        <td className="py-3.5 px-4 font-mono font-medium text-[#1B3826]">{p.numOperators || p.operators}</td>
                        <td className="py-3.5 px-4 font-mono">{p.announcedInspections || p.announced}</td>
                        <td className="py-3.5 px-4 font-mono">{p.additionalInspections || p.additional}</td>
                        <td className="py-3.5 px-4 font-mono text-amber-800 font-semibold">{p.unannouncedInspections || p.unannounced}</td>
                        <td className="py-3.5 px-4 font-mono text-[#2A4D37] font-semibold">{p.sampleDrawn || p.samples}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <TablePagination
                currentPage={planPagination.currentPage}
                totalPages={planPagination.totalPages}
                totalItems={planPagination.totalItems}
                startIndex={planPagination.startIndex}
                endIndex={planPagination.endIndex}
                pageSize={planPagination.pageSize}
                onPageChange={planPagination.setCurrentPage}
                onPageSizeChange={planPagination.setPageSize}
                itemLabel="months"
              />
            </div>
          </div>
        )}

        {/* View 6: Suspended Operators */}
        {registerType === 'suspended' && (
          <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[700px]">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-rose-800 font-semibold">
                    <th className="py-3.5 px-4">Sr.</th>
                    <th className="py-3.5 px-4">Operator Name & Reg No.</th>
                    <th className="py-3.5 px-4">District</th>
                    <th className="py-3.5 px-4">Status & Action Date</th>
                    <th className="py-3.5 px-4">Certification Body (CB) Remarks / Reasons</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE7DC]">
                  {suspendedPagination.paginatedItems.map((op, idx) => (
                    <tr key={op.srNo || idx} className="hover:bg-rose-50/40 transition-colors">
                      <td className="py-4 px-4 font-mono text-rose-700 font-semibold">{op.srNo || suspendedPagination.startIndex + idx + 1}</td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-sm text-[#18231C]">{op.operatorName || op.name}</div>
                        <div className="text-[11px] text-[#6F7D73] font-mono mt-0.5">{op.registrationNo || op.regNo}</div>
                      </td>
                      <td className="py-4 px-4">{op.district}</td>
                      <td className="py-4 px-4">
                        <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-semibold text-xs">
                          {op.action || 'Suspended'}
                        </span>
                        <div className="text-[10px] text-[#78887D] font-mono mt-0.5">Effective {op.actionFromDate}</div>
                      </td>
                      <td className="py-4 px-4 text-rose-900 italic max-w-md">
                        {op.cbRemarks || op.remarks || `Suspension active from ${op.actionFromDate || ''} to ${op.actionToDate || op.validityEnd || ''}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <TablePagination
              currentPage={suspendedPagination.currentPage}
              totalPages={suspendedPagination.totalPages}
              totalItems={suspendedPagination.totalItems}
              startIndex={suspendedPagination.startIndex}
              endIndex={suspendedPagination.endIndex}
              pageSize={suspendedPagination.pageSize}
              onPageChange={suspendedPagination.setCurrentPage}
              onPageSizeChange={suspendedPagination.setPageSize}
              itemLabel="suspended operators"
            />
          </div>
        )}

        {/* View 7: Terminated Operators */}
        {registerType === 'terminated' && (
          <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[700px]">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-red-800 font-semibold">
                    <th className="py-3.5 px-4">Sr.</th>
                    <th className="py-3.5 px-4">Operator Name & Reg No.</th>
                    <th className="py-3.5 px-4">Scope Certificate No.</th>
                    <th className="py-3.5 px-4">Action Date</th>
                    <th className="py-3.5 px-4">Violation Details & Residue Finding</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE7DC]">
                  {terminatedPagination.paginatedItems.map((op, idx) => (
                    <tr key={op.srNo || idx} className="hover:bg-red-50/40 transition-colors">
                      <td className="py-4 px-4 font-mono text-red-700 font-semibold">{op.srNo || terminatedPagination.startIndex + idx + 1}</td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-sm text-[#18231C]">{op.operatorName || op.name}</div>
                        <div className="text-[11px] text-[#6F7D73] font-mono mt-0.5">{op.registrationNo || op.regNo}</div>
                      </td>
                      <td className="py-4 px-4 font-mono text-[#526055]">{op.scopeCertificateNo || op.scopeCertNo || '—'}</td>
                      <td className="py-4 px-4 font-mono text-[#78887D]">{op.actionFromDate || op.actionDate || '—'}</td>
                      <td className="py-4 px-4 text-red-900 font-medium max-w-md">
                        {op.cbRemarks || op.remarks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <TablePagination
              currentPage={terminatedPagination.currentPage}
              totalPages={terminatedPagination.totalPages}
              totalItems={terminatedPagination.totalItems}
              startIndex={terminatedPagination.startIndex}
              endIndex={terminatedPagination.endIndex}
              pageSize={terminatedPagination.pageSize}
              onPageChange={terminatedPagination.setCurrentPage}
              onPageSizeChange={terminatedPagination.setPageSize}
              itemLabel="terminated operators"
            />
          </div>
        )}

        {/* View 8: Discontinued Operators */}
        {registerType === 'discontinued' && (
          <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[700px]">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-[#6A796F] font-semibold">
                    <th className="py-3.5 px-4">Sr.</th>
                    <th className="py-3.5 px-4">Operator Name & Reg No.</th>
                    <th className="py-3.5 px-4">Operator Type</th>
                    <th className="py-3.5 px-4">Registration Date</th>
                    <th className="py-3.5 px-4">Registered Address / Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE7DC]">
                  {discontinuedPagination.paginatedItems.map((op, idx) => (
                    <tr key={op.srNo || idx} className="hover:bg-[#FAF8F5]/80 transition-colors">
                      <td className="py-4 px-4 font-mono text-[#8C6D37] font-semibold">{op.srNo || discontinuedPagination.startIndex + idx + 1}</td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-sm text-[#18231C]">{op.operatorName || op.name}</div>
                        <div className="text-[11px] text-[#6F7D73] font-mono mt-0.5">{op.regNo || op.registrationNo}</div>
                      </td>
                      <td className="py-4 px-4 text-[#526055]">{op.operatorType || op.type || 'INDIVIDUAL PRODUCER'}</td>
                      <td className="py-4 px-4 font-mono text-[#78887D]">{formatDateDDMMYYYY(op.dateOfRegistration || op.date)}</td>
                      <td className="py-4 px-4 text-[#445248] max-w-xs">{op.address || op.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <TablePagination
              currentPage={discontinuedPagination.currentPage}
              totalPages={discontinuedPagination.totalPages}
              totalItems={discontinuedPagination.totalItems}
              startIndex={discontinuedPagination.startIndex}
              endIndex={discontinuedPagination.endIndex}
              pageSize={discontinuedPagination.pageSize}
              onPageChange={discontinuedPagination.setCurrentPage}
              onPageSizeChange={discontinuedPagination.setPageSize}
              itemLabel="discontinued operators"
            />
          </div>
        )}
      </div>
    </div>
  );
};
