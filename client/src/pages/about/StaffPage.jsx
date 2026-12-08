import React, { useState, useEffect } from 'react';
import { Phone, Mail, UserCheck, MapPin } from 'lucide-react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { usePagination, TablePagination } from '../../components/common/TablePagination';

export const StaffPage = ({ onNavigate }) => {
  const [pageCfg, setPageCfg] = useState({});
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getStaff(),
      api.getPageContent('staff').catch(() => null)
    ])
      .then(([res, pageRes]) => {
        if (Array.isArray(res?.staff)) setStaff(res.staff);
        if (pageRes?.page) setPageCfg(pageRes.page);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const staffPagination = usePagination(staff, 10, 'staff');

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading Staff Directory..." />;
  }

  return (
    <PageShell section="GOPCA Directorate" label="Staff" onNavigate={onNavigate}>
      <div className="space-y-8">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
            {pageCfg.title || 'Personnel & Staff Directory'}
          </h1>
          <p className="text-sm sm:text-base text-[#46544A] leading-relaxed">
            {pageCfg.subtitle || 'Directory of executive leadership, quality managers, technical evaluators, and certified organic field inspectors stationed across Gujarat headquarters.'}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[760px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-[#6A796F] font-semibold">
                  <th className="py-3.5 px-4 w-36 sm:w-44">Profile Photo</th>
                  <th className="py-3.5 px-4">Name &amp; Headquarter</th>
                  <th className="py-3.5 px-4">Designation</th>
                  <th className="py-3.5 px-4">Contact Number</th>
                  <th className="py-3.5 px-4 min-w-[240px]">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE7DC]">
                {staffPagination.paginatedItems.map((member, idx) => (
                  <tr key={member.id || idx} className="hover:bg-[#FAF8F5]/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="w-28 h-36 sm:w-36 sm:h-44 aspect-[3/4] rounded-xl overflow-hidden bg-[#E8E2D5] border-2 border-[#D5CEBE] shadow-sm shrink-0">
                        {member.photo ? (
                          <img
                            src={member.photo}
                            alt={member.name}
                            className="w-full h-full object-cover object-top"
                            style={{ imageRendering: '-webkit-optimize-contrast' }}
                            onError={(e) => {
                              const tried = e.currentTarget.getAttribute('data-tried');
                              if (!tried && member.photo && member.photo.includes('%2c')) {
                                e.currentTarget.setAttribute('data-tried', '1');
                                e.currentTarget.src = decodeURIComponent(member.photo);
                              } else if (!tried && member.photo && member.photo.includes(',')) {
                                e.currentTarget.setAttribute('data-tried', '1');
                                e.currentTarget.src = encodeURI(member.photo);
                              } else {
                                e.currentTarget.style.display = 'none';
                                if (e.currentTarget.nextElementSibling) {
                                  e.currentTarget.nextElementSibling.style.display = 'flex';
                                }
                              }
                            }}
                          />
                        ) : null}
                        <div
                          className="w-full h-full flex flex-col items-center justify-center text-[#8C6D37] bg-[#FAF8F5]"
                          style={{ display: member.photo ? 'none' : 'flex' }}
                        >
                          <UserCheck className="w-8 h-8 opacity-40 mb-1" />
                          <span className="text-[10px] font-mono text-[#8C6D37]">Photo</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-sm sm:text-base text-[#18231C]">
                        {member.name}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[#6F7D73] mt-1">
                        <MapPin className="w-3.5 h-3.5 text-[#8C6D37] shrink-0" />
                        <span>HQ: {member.headquarter || 'Ahmedabad'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-mono text-[10px] uppercase font-bold px-2.5 py-1 rounded bg-[#FAF8F5] text-[#1B3826] border border-[#DFD8CC]">
                        {member.designation}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-[#38463D]">
                      {member.contactNumber ? (
                        <a href={`tel:${member.contactNumber}`} className="hover:text-[#1B3826] flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#8C6D37]" />
                          <span>{member.contactNumber}</span>
                        </a>
                      ) : '—'}
                    </td>
                    <td className="py-4 px-4 text-xs text-[#38463D] min-w-[240px] whitespace-nowrap">
                      {member.email ? (
                        <a href={`mailto:${member.email}`} className="text-[#1B3826] hover:underline flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#8C6D37] shrink-0" />
                          <span>{member.email}</span>
                        </a>
                      ) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TablePagination
            currentPage={staffPagination.currentPage}
            totalPages={staffPagination.totalPages}
            totalItems={staffPagination.totalItems}
            startIndex={staffPagination.startIndex}
            endIndex={staffPagination.endIndex}
            pageSize={staffPagination.pageSize}
            onPageChange={staffPagination.setCurrentPage}
            onPageSizeChange={staffPagination.setPageSize}
            itemLabel="staff members"
          />
        </div>
      </div>
    </PageShell>
  );
};
