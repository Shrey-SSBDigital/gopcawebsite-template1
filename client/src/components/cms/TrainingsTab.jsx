import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  Calendar as CalendarIcon,
  Table as TableIcon,
  MapPin,
  Clock,
  Users,
  Edit,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Phone,
  UserPlus
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../services/api';
import { formatDateDDMMYYYY } from '../../utils/dateFormat';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { usePagination, TablePagination } from '../common/TablePagination';
import { CmsConfirmDialog } from './CmsConfirmDialog';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

const toYMD = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatTime12h = (timeStr) => {
  if (!timeStr) return '—';
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(timeStr).trim());
  if (!match) return timeStr;
  let hours = Number(match[1]);
  const minutes = match[2];
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${suffix}`;
};

const createEmptyForm = (defaultDate = '') => ({
  date: defaultDate || toYMD(new Date()),
  time: '10:30',
  place: '',
  subject: '',
  description: '',
  members: [{ name: '', phone: '' }]
});

export const TrainingsTab = ({ onDataChange }) => {
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' | 'table'
  const [searchTerm, setSearchTerm] = useState('');
  const [filterYear, setFilterYear] = useState('All');
  const [filterMonth, setFilterMonth] = useState('All');

  // Calendar navigation state
  const [calendarCursor, setCalendarCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  // Schedule / Edit dialog state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(() => createEmptyForm());
  const [saving, setSaving] = useState(false);

  // Detail & Delete dialogs
  const [detailTraining, setDetailTraining] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadTrainings = async () => {
    setLoading(true);
    try {
      const res = await api.getTrainings();
      setTrainings(Array.isArray(res?.trainings) ? res.trainings : []);
    } catch (err) {
      toast.error(err?.message || 'Failed to load trainings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrainings();
  }, []);

  const availableYears = useMemo(() => {
    const yearsSet = new Set();
    const curY = new Date().getFullYear();
    for (let y = curY - 4; y <= curY + 4; y += 1) yearsSet.add(y);
    trainings.forEach((t) => {
      const y = Number(String(t.date || '').slice(0, 4));
      if (y >= 1990 && y <= 2100) yearsSet.add(y);
    });
    yearsSet.add(calendarCursor.getFullYear());
    return Array.from(yearsSet).sort((a, b) => a - b);
  }, [trainings, calendarCursor]);

  const filteredTrainings = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return trainings;
    return trainings.filter((t) => {
      const inFields =
        (t.subject || '').toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        (t.place || '').toLowerCase().includes(q) ||
        (t.date || '').toLowerCase().includes(q) ||
        formatDateDDMMYYYY(t.date).toLowerCase().includes(q);
      const inMembers = (t.members || []).some(
        (m) =>
          (m.name || '').toLowerCase().includes(q) ||
          (m.phone || '').toLowerCase().includes(q)
      );
      return inFields || inMembers;
    });
  }, [trainings, searchTerm]);

  const tableFilteredTrainings = useMemo(() => {
    return filteredTrainings.filter((t) => {
      const d = String(t.date || '');
      const matchesYear = filterYear === 'All' || d.slice(0, 4) === String(filterYear);
      const matchesMonth = filterMonth === 'All' || d.slice(5, 7) === String(filterMonth);
      return matchesYear && matchesMonth;
    });
  }, [filteredTrainings, filterYear, filterMonth]);

  const pagination = usePagination(
    tableFilteredTrainings,
    12,
    `${searchTerm}|${filterYear}|${filterMonth}`
  );

  // Group filtered trainings by YYYY-MM-DD for calendar view
  const trainingsByDate = useMemo(() => {
    const map = {};
    filteredTrainings.forEach((t) => {
      if (!t.date) return;
      if (!map[t.date]) map[t.date] = [];
      map[t.date].push(t);
    });
    return map;
  }, [filteredTrainings]);

  const calendarCells = useMemo(() => {
    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startWeekday = firstDayOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;

    const cells = [];
    for (let i = 0; i < totalCells; i += 1) {
      const cellDate = new Date(year, month, i - startWeekday + 1);
      cells.push({
        dateStr: toYMD(cellDate),
        dayNumber: cellDate.getDate(),
        inCurrentMonth: cellDate.getMonth() === month
      });
    }
    return cells;
  }, [calendarCursor]);

  const currentMonthPrefix = useMemo(() => {
    const y = calendarCursor.getFullYear();
    const m = String(calendarCursor.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }, [calendarCursor]);

  const monthTrainingsCount = useMemo(
    () => filteredTrainings.filter((t) => (t.date || '').startsWith(currentMonthPrefix)).length,
    [filteredTrainings, currentMonthPrefix]
  );

  const openAddDialog = (prefillDate = '') => {
    setEditingId(null);
    setFormState(createEmptyForm(prefillDate));
    setModalOpen(true);
  };

  const openEditDialog = (training) => {
    setEditingId(training.id);
    setFormState({
      date: training.date || '',
      time: training.time || '10:30',
      place: training.place || '',
      subject: training.subject || '',
      description: training.description || '',
      members:
        Array.isArray(training.members) && training.members.length > 0
          ? training.members.map((m) => ({ name: m.name || '', phone: m.phone || '' }))
          : [{ name: '', phone: '' }]
    });
    setDetailTraining(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setFormState(createEmptyForm());
  };

  const handleMemberChange = (idx, field, value) => {
    setFormState((prev) => {
      const nextMembers = prev.members.map((m, i) => (i === idx ? { ...m, [field]: value } : m));
      return { ...prev, members: nextMembers };
    });
  };

  const handleAddMemberRow = () => {
    setFormState((prev) => ({
      ...prev,
      members: [...prev.members, { name: '', phone: '' }]
    }));
  };

  const handleRemoveMemberRow = (idx) => {
    setFormState((prev) => {
      const nextMembers = prev.members.filter((_, i) => i !== idx);
      return {
        ...prev,
        members: nextMembers.length > 0 ? nextMembers : [{ name: '', phone: '' }]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const date = formState.date.trim();
    const time = formState.time.trim();
    const place = formState.place.trim();
    const subject = formState.subject.trim();
    const description = formState.description.trim();

    if (!date || !time || !place || !subject) {
      toast.error('Please enter date, time, place, and subject of training.');
      return;
    }

    const cleanedMembers = formState.members
      .map((m) => ({
        name: String(m.name || '').trim(),
        phone: String(m.phone || '').trim()
      }))
      .filter((m) => m.name || m.phone);

    const hasPartialMember = cleanedMembers.some((m) => !m.name || !m.phone);
    if (hasPartialMember) {
      toast.error('Each member entry must include both name and phone number.');
      return;
    }

    setSaving(true);
    try {
      const payload = { date, time, place, subject, description, members: cleanedMembers };
      if (editingId) {
        const res = await api.updateTraining(editingId, payload);
        if (res?.training) {
          setTrainings((prev) =>
            prev
              .map((t) => (t.id === editingId ? res.training : t))
              .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
          );
        }
        toast.success('Training schedule updated.');
      } else {
        const res = await api.addTraining(payload);
        if (res?.training) {
          setTrainings((prev) =>
            [...prev, res.training].sort((a, b) =>
              `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
            )
          );
          onDataChange?.();
        }
        toast.success('Training scheduled successfully.');
      }
      closeModal();
    } catch (err) {
      toast.error(err?.message || 'Failed to save training.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleteTarget(null);
    setDetailTraining(null);
    try {
      await api.deleteTraining(id);
      setTrainings((prev) => prev.filter((t) => t.id !== id));
      toast.success('Training removed.');
      onDataChange?.();
    } catch (err) {
      toast.error(err?.message || 'Failed to delete training.');
    }
  };

  const todayStr = toYMD(new Date());

  if (loading) {
    return <LoadingSpinner message="Loading trainings schedule..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">Trainings</h2>
          <p className="text-xs text-[#6A786F]">
            Schedule training sessions, assign participants with contact numbers, and switch between list and calendar views.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openAddDialog()}
          className="gopca-btn-shine inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] active:scale-[0.97] transition-all shadow-xs shrink-0"
        >
          <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
          <span>Schedule Training</span>
        </button>
      </div>

      {/* Controls Bar: Search, Filters & View Toggle */}
      <div className="bg-white rounded-2xl border border-[#D5CEBF] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search subject, place, date, or member..."
              className="w-full pl-9 pr-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs focus:outline-none focus:border-[#1B3826]"
            />
          </div>

          {viewMode === 'table' && (
            <>
              <select
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
                aria-label="Filter by month"
                className="px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs font-medium text-[#18231C] focus:outline-none focus:border-[#1B3826]"
              >
                <option value="All">All Months</option>
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={String(idx + 1).padStart(2, '0')}>
                    {name}
                  </option>
                ))}
              </select>

              <select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                aria-label="Filter by year"
                className="px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs font-medium text-[#18231C] focus:outline-none focus:border-[#1B3826]"
              >
                <option value="All">All Years</option>
                {availableYears.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>

              {(filterMonth !== 'All' || filterYear !== 'All' || searchTerm) && (
                <button
                  type="button"
                  onClick={() => {
                    setFilterMonth('All');
                    setFilterYear('All');
                    setSearchTerm('');
                  }}
                  className="px-2.5 py-2 text-[11px] font-semibold text-[#8C6D37] hover:text-[#18231C]"
                >
                  Clear
                </button>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-2 self-start lg:self-auto">
          <div className="inline-flex p-1 rounded-xl bg-[#FAF8F5] border border-[#DFD8CC]">
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'calendar'
                  ? 'bg-[#1B3826] text-white shadow-xs'
                  : 'text-[#47544B] hover:text-[#18231C]'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Calendar</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'table'
                  ? 'bg-[#1B3826] text-white shadow-xs'
                  : 'text-[#47544B] hover:text-[#18231C]'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table List</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table List View */}
      {viewMode === 'table' && (
        <div className="gopca-fade-in bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
          {tableFilteredTrainings.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border border-[#DFD8CC] flex items-center justify-center mx-auto text-[#8C6D37]">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div className="font-serif text-lg font-bold text-[#18231C]">
                {trainings.length === 0 ? 'No Trainings Scheduled' : 'No Matching Trainings'}
              </div>
              <p className="text-xs text-[#6A786F] max-w-md mx-auto">
                {trainings.length === 0
                  ? 'Click "Schedule Training" to add a training session with date, time, place, subject, and members.'
                  : 'No trainings match your selected month, year, or search criteria.'}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs min-w-[900px]">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-[#6A796F] font-semibold">
                      <th className="py-3.5 px-4">S. No.</th>
                      <th className="py-3.5 px-4">Date &amp; Time</th>
                      <th className="py-3.5 px-4">Subject of Training</th>
                      <th className="py-3.5 px-4">Place</th>
                      <th className="py-3.5 px-4">Members (Name &amp; Phone)</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE7DC]">
                    {pagination.paginatedItems.map((trn, idx) => {
                      const membersList = Array.isArray(trn.members) ? trn.members : [];
                      return (
                        <tr key={trn.id || idx} className="gopca-table-row align-top">
                          <td className="py-3.5 px-4 font-mono text-[#8C6D37] font-semibold">
                            {pagination.startIndex + idx + 1}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-mono font-semibold text-[#18231C]">
                              {formatDateDDMMYYYY(trn.date)}
                            </div>
                            <div className="text-[11px] text-[#6A786F] flex items-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3 text-[#8C6D37]" />
                              <span>{formatTime12h(trn.time)}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 min-w-[240px] max-w-[320px]">
                            <button
                              type="button"
                              onClick={() => setDetailTraining(trn)}
                              className="text-left font-semibold text-[#18231C] hover:text-[#1B3826] hover:underline"
                            >
                              {trn.subject}
                            </button>
                            {trn.description && (
                              <p className="text-[11px] text-[#5D6B60] mt-1 line-clamp-2 whitespace-pre-line">
                                {trn.description}
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-[#38463D] min-w-[160px]">
                            <div className="flex items-start gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#8C6D37] shrink-0 mt-0.5" />
                              <span>{trn.place}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 min-w-[250px]">
                            {membersList.length === 0 ? (
                              <span className="text-[#8C9B91]">No members added</span>
                            ) : (
                              <div className="space-y-1">
                                {membersList.slice(0, 3).map((m, mIdx) => (
                                  <div
                                    key={mIdx}
                                    className="inline-flex items-center gap-1.5 px-2 py-0.5 mr-1 rounded-lg bg-[#FAF8F5] border border-[#DFD8CC] text-[11px]"
                                  >
                                    <span className="font-medium text-[#18231C]">{m.name}</span>
                                    <span className="text-[#8C6D37] font-mono">· {m.phone}</span>
                                  </div>
                                ))}
                                {membersList.length > 3 && (
                                  <button
                                    type="button"
                                    onClick={() => setDetailTraining(trn)}
                                    className="text-[11px] font-semibold text-[#1B3826] hover:underline block mt-0.5"
                                  >
                                    +{membersList.length - 3} more ({membersList.length} total)
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setDetailTraining(trn)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#FAF8F5] text-[#18231C] border border-[#DFD8CC] hover:bg-[#F2EDE2] text-[11px] font-semibold"
                                title="View Details & Members"
                              >
                                <Users className="w-3.5 h-3.5 inline mr-1 text-[#8C6D37]" />
                                {membersList.length}
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditDialog(trn)}
                                className="p-1.5 rounded-lg bg-[#EBF2ED] text-[#1B3826] hover:bg-[#DCE8E0] transition-colors"
                                title="Edit Training"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(trn)}
                                className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
                                title="Delete Training"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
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
                itemLabel="trainings"
              />
            </>
          )}
        </div>
      )}

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <div className="gopca-fade-in bg-white rounded-3xl border border-[#D5CEBF] p-4 sm:p-6 shadow-xs space-y-4">
          {/* Calendar Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="font-serif text-xl font-bold text-[#18231C]">
                {MONTH_NAMES[calendarCursor.getMonth()]} {calendarCursor.getFullYear()}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#EBF2ED] text-[#1B3826]">
                {monthTrainingsCount} {monthTrainingsCount === 1 ? 'training' : 'trainings'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={calendarCursor.getMonth()}
                onChange={(e) =>
                  setCalendarCursor(
                    (prev) => new Date(prev.getFullYear(), Number(e.target.value), 1)
                  )
                }
                aria-label="Select calendar month"
                className="px-3 py-1.5 rounded-xl border border-[#DFD8CC] bg-[#FAF8F5] text-xs font-semibold text-[#18231C] focus:outline-none focus:border-[#1B3826]"
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx}>
                    {name}
                  </option>
                ))}
              </select>

              <select
                value={calendarCursor.getFullYear()}
                onChange={(e) =>
                  setCalendarCursor(
                    (prev) => new Date(Number(e.target.value), prev.getMonth(), 1)
                  )
                }
                aria-label="Select calendar year"
                className="px-3 py-1.5 rounded-xl border border-[#DFD8CC] bg-[#FAF8F5] text-xs font-mono font-semibold text-[#18231C] focus:outline-none focus:border-[#1B3826]"
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setCalendarCursor(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                    )
                  }
                  className="p-2 rounded-xl border border-[#DFD8CC] bg-[#FAF8F5] hover:bg-[#F2EDE2] text-[#18231C]"
                  title="Previous Month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    setCalendarCursor(new Date(now.getFullYear(), now.getMonth(), 1));
                  }}
                  className="px-3 py-1.5 rounded-xl border border-[#DFD8CC] bg-[#FAF8F5] hover:bg-[#F2EDE2] text-xs font-semibold text-[#18231C]"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCalendarCursor(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                    )
                  }
                  className="p-2 rounded-xl border border-[#DFD8CC] bg-[#FAF8F5] hover:bg-[#F2EDE2] text-[#18231C]"
                  title="Next Month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="overflow-x-auto">
            <div className="min-w-[700px] border border-[#E3DBD0] rounded-2xl overflow-hidden">
              <div className="grid grid-cols-7 bg-[#FAF8F5] border-b border-[#E3DBD0]">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="py-2.5 px-2 text-center text-[11px] font-semibold uppercase tracking-wider text-[#6A796F]"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 divide-x divide-y divide-[#EDE7DC]">
                {calendarCells.map((cell) => {
                  const dayTrainings = trainingsByDate[cell.dateStr] || [];
                  const isToday = cell.dateStr === todayStr;

                  return (
                    <div
                      key={cell.dateStr}
                      className={`min-h-[112px] p-2 flex flex-col gap-1.5 transition-colors group ${
                        cell.inCurrentMonth ? 'bg-white' : 'bg-[#FAF8F5]/70 text-[#9AA69E]'
                      } ${isToday ? 'bg-[#EBF2ED]/35' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-mono font-semibold w-6 h-6 rounded-full flex items-center justify-center ${
                            isToday
                              ? 'bg-[#1B3826] text-white'
                              : cell.inCurrentMonth
                              ? 'text-[#18231C]'
                              : 'text-[#A0ACA4]'
                          }`}
                        >
                          {cell.dayNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => openAddDialog(cell.dateStr)}
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded-md text-[#8C6D37] hover:bg-[#FAF8F5] hover:text-[#1B3826] transition-opacity"
                          title={`Schedule training on ${formatDateDDMMYYYY(cell.dateStr)}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1 overflow-y-auto max-h-[82px]">
                        {dayTrainings.map((trn) => (
                          <button
                            key={trn.id}
                            type="button"
                            onClick={() => setDetailTraining(trn)}
                            className="w-full text-left px-2 py-1 rounded-lg bg-[#EBF2ED] hover:bg-[#1B3826] text-[#1B3826] hover:text-white border border-[#C6D8CC] transition-colors text-[10px] leading-tight"
                          >
                            <div className="font-mono font-bold opacity-80">
                              {formatTime12h(trn.time)}
                            </div>
                            <div className="font-semibold truncate">{trn.subject}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#6A786F]">
            Tip: Hover any date cell and click <span className="font-semibold">+</span> to schedule a training on that date, or click an event pill to view participants and edit.
          </p>
        </div>
      )}

      {/* Schedule / Edit Training Dialog */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto gopca-fade-in"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col gopca-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1B3826] text-white px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#D4A373]" />
                <h3 className="font-serif text-lg font-bold">
                  {editingId ? 'Edit Training Schedule' : 'Schedule New Training'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#526055] block mb-1">
                    Training Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formState.date}
                    onChange={(e) => setFormState({ ...formState, date: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#526055] block mb-1">
                    Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={formState.time}
                    onChange={(e) => setFormState({ ...formState, time: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">
                  Subject of Training *
                </label>
                <input
                  type="text"
                  required
                  value={formState.subject}
                  onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                  placeholder="e.g. NPOP 8th Edition ICS Internal Inspector Workshop"
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">
                  Place / Venue *
                </label>
                <input
                  type="text"
                  required
                  value={formState.place}
                  onChange={(e) => setFormState({ ...formState, place: e.target.value })}
                  placeholder="e.g. GOPCA Conference Hall, Ahmedabad / Krishi Vigyan Kendra, Anand"
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  placeholder="Optional agenda, topics covered, or notes for this training session..."
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs leading-relaxed resize-y"
                />
              </div>

              {/* Members Section */}
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#DFD8CC] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#18231C] block">
                      Members ({formState.members.filter((m) => m.name.trim() || m.phone.trim()).length})
                    </span>
                    <span className="text-[10px] text-[#6A786F]">
                      Add participant / trainer names and phone numbers
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddMemberRow}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EBF2ED] text-[#1B3826] text-[11px] font-semibold hover:bg-[#DCE8E0]"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Add Member</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {formState.members.map((member, mIdx) => (
                    <div key={mIdx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={member.name}
                        onChange={(e) => handleMemberChange(mIdx, 'name', e.target.value)}
                        placeholder={`Member #${mIdx + 1} Name`}
                        className="col-span-6 px-2.5 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                      />
                      <input
                        type="text"
                        value={member.phone}
                        onChange={(e) => handleMemberChange(mIdx, 'phone', e.target.value)}
                        placeholder="Phone Number"
                        className="col-span-5 px-2.5 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveMemberRow(mIdx)}
                        className="col-span-1 p-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 flex items-center justify-center"
                        title="Remove member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E6DFD3] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-xs font-semibold text-[#526055] hover:bg-[#FAF8F5] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="gopca-btn-shine px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] disabled:opacity-50"
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                    ? 'Update Training'
                    : 'Schedule Training'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Training & Members Detail Modal */}
      {detailTraining && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 gopca-fade-in"
          onClick={() => setDetailTraining(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full border border-[#D5CEBF] shadow-2xl overflow-hidden gopca-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1B3826] text-white px-6 py-4 flex items-center justify-between">
              <div className="min-w-0 pr-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#D4A373]">
                  Scheduled Training
                </div>
                <h3 className="font-serif text-lg font-bold truncate">
                  {detailTraining.subject}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailTraining(null)}
                className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#DFD8CC]">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#78887D] block">
                    Date
                  </span>
                  <span className="font-mono font-bold text-[#18231C]">
                    {formatDateDDMMYYYY(detailTraining.date)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#78887D] block">
                    Time
                  </span>
                  <span className="font-mono font-bold text-[#18231C]">
                    {formatTime12h(detailTraining.time)}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] uppercase tracking-wider text-[#78887D] block">
                    Place / Venue
                  </span>
                  <span className="font-semibold text-[#18231C] flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#8C6D37] shrink-0" />
                    {detailTraining.place}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#526055]">
                  Description
                </div>
                <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#DFD8CC] text-[#2B372F] leading-relaxed whitespace-pre-line">
                  {detailTraining.description || 'No description added.'}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#526055]">
                  Members ({(detailTraining.members || []).length})
                </div>
                {(!detailTraining.members || detailTraining.members.length === 0) ? (
                  <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#DFD8CC] text-[#78887D]">
                    No members listed for this training.
                  </div>
                ) : (
                  <div className="max-h-56 overflow-y-auto divide-y divide-[#EDE7DC] rounded-2xl border border-[#DFD8CC]">
                    {detailTraining.members.map((m, i) => (
                      <div key={i} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#18231C]">{m.name}</span>
                        <a
                          href={`tel:${m.phone}`}
                          className="inline-flex items-center gap-1 font-mono text-[#1B3826] hover:underline"
                        >
                          <Phone className="w-3 h-3 text-[#8C6D37]" />
                          {m.phone}
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E6DFD3] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(detailTraining)}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => openEditDialog(detailTraining)}
                  className="px-4 py-2 rounded-xl bg-[#1B3826] text-white text-xs font-semibold hover:bg-[#132A1C]"
                >
                  Edit Training
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <CmsConfirmDialog
        isOpen={Boolean(deleteTarget)}
        icon={Trash2}
        tone="danger"
        title={deleteTarget ? `Delete "${deleteTarget.subject}"?` : ''}
        description="This will permanently remove the scheduled training session and its participant list."
        confirmLabel="Yes, Delete Training"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
