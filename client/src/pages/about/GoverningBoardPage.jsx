import React, { useState, useEffect } from 'react';
import { Phone, Mail, UserCheck } from 'lucide-react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { usePagination, TablePagination } from '../../components/common/TablePagination';

export const GoverningBoardPage = ({ onNavigate }) => {
  const [pageCfg, setPageCfg] = useState({});
  const [governingBoard, setGoverningBoard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getGoverningBoard(),
      api.getPageContent('governing-board').catch(() => null)
    ])
      .then(([res, pageRes]) => {
        if (Array.isArray(res?.governingBoard)) setGoverningBoard(res.governingBoard);
        if (pageRes?.page) setPageCfg(pageRes.page);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const boardPagination = usePagination(governingBoard, 10, 'governing-board');

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading Governing Board..." />;
  }

  return (
    <PageShell section="GOPCA Directorate" label="Governing Board" onNavigate={onNavigate}>
      <div className="space-y-8">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
            {pageCfg.title || 'Governing Board of Gujarat'}
          </h1>
          <p className="text-sm sm:text-base text-[#46544A] leading-relaxed">
            {pageCfg.subtitle || 'The apex policymaking authority of GOPCA, composed of senior administrative leadership from the Government of Gujarat.'}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[700px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-[#6A796F] font-semibold">
                  <th className="py-3.5 px-4 w-32 sm:w-36">Profile Photo</th>
                  <th className="py-3.5 px-4">Name &amp; Address</th>
                  <th className="py-3.5 px-4">Designation / Role</th>
                  <th className="py-3.5 px-4">Contact Number</th>
                  <th className="py-3.5 px-4 min-w-[240px]">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE7DC]">
                {boardPagination.paginatedItems.map((m, idx) => (
                  <tr key={m.id || idx} className="hover:bg-[#FAF8F5]/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="w-20 h-26 sm:w-24 sm:h-32 aspect-[3/4] rounded-xl overflow-hidden bg-[#E7E0D2] border-2 border-[#D5CEBE] shadow-sm shrink-0">
                        {m.photo ? (
                          <img
                            src={m.photo}
                            alt={m.name}
                            className="w-full h-full object-cover object-top"
                            style={{ imageRendering: '-webkit-optimize-contrast' }}
                            onError={(e) => {
                              const tried = e.currentTarget.getAttribute('data-tried');
                              if (!tried && m.photo && m.photo.includes('%2c')) {
                                e.currentTarget.setAttribute('data-tried', '1');
                                e.currentTarget.src = decodeURIComponent(m.photo);
                              } else if (!tried && m.photo && m.photo.includes(',')) {
                                e.currentTarget.setAttribute('data-tried', '1');
                                e.currentTarget.src = encodeURI(m.photo);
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
                          style={{ display: m.photo ? 'none' : 'flex' }}
                        >
                          <UserCheck className="w-8 h-8 opacity-40 mb-1" />
                          <span className="text-[10px] font-mono text-[#8C6D37]">Photo</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-sm text-[#18231C]">
                        {m.name}
                      </div>
                      <div className="text-[11px] text-[#6F7D73] mt-1 max-w-sm leading-relaxed">
                        {m.address || m.rawName}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded text-xs font-semibold ${
                          m.role === 'Chairman'
                            ? 'bg-[#1B3826] text-white shadow-sm'
                            : m.role === 'Member Secretary'
                            ? 'bg-[#8C6D37] text-white shadow-sm'
                            : 'bg-[#EBF2ED] text-[#1B3826] border border-[#CCE0D3]'
                        }`}
                      >
                        {m.role || m.designation}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-[#38463D]">
                      {m.contactNumber ? (
                        <a href={`tel:${m.contactNumber}`} className="hover:text-[#1B3826] flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#8C6D37]" />
                          <span>{m.contactNumber}</span>
                        </a>
                      ) : '—'}
                    </td>
                    <td className="py-4 px-4 text-xs text-[#38463D] min-w-[240px] whitespace-nowrap">
                      {m.email ? (
                        <a href={`mailto:${m.email}`} className="text-[#1B3826] hover:underline flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#8C6D37] shrink-0" />
                          <span>{m.email}</span>
                        </a>
                      ) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TablePagination
            currentPage={boardPagination.currentPage}
            totalPages={boardPagination.totalPages}
            totalItems={boardPagination.totalItems}
            startIndex={boardPagination.startIndex}
            endIndex={boardPagination.endIndex}
            pageSize={boardPagination.pageSize}
            onPageChange={boardPagination.setCurrentPage}
            onPageSizeChange={boardPagination.setPageSize}
            itemLabel="board members"
          />
        </div>
      </div>
    </PageShell>
  );
};
