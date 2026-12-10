import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  Calendar as CalendarIcon,
  Table as TableIcon,
  Clock,
  Users,
  Edit,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Bell,
  ClipboardList,
  Phone,
  UserPlus,
  FileText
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

const REMINDER_OPTIONS = [
  { value: 'None', label: 'No Reminder', offsetMs: 0 },
  { value: '15 minutes before', label: '15 minutes before', offsetMs: 15 * 60 * 1000 },
  { value: '30 minutes before', label: '30 minutes before', offsetMs: 30 * 60 * 1000 },
  { value: '1 hour before', label: '1 hour before', offsetMs: 60 * 60 * 1000 },
  { value: '1 day before', label: '1 day before', offsetMs: 24 * 60 * 60 * 1000 },
  { value: '2 days before', label: '2 days before', offsetMs: 2 * 24 * 60 * 60 * 1000 },
  { value: '1 week before', label: '1 week before', offsetMs: 7 * 24 * 60 * 60 * 1000 }
];

const RESULT_PRESETS = ['Scheduled', 'Completed', 'Action Required', 'Approved', 'Deferred'];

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

const getResultBadgeClass = (result) => {
  const val = String(result || '').toLowerCase();
  if (val.includes('completed') || val.includes('approved')) {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (val.includes('action') || val.includes('deferred')) {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  return 'bg-[#EBF2ED] text-[#1B3826] border-[#C6D8CC]';
};

const isReminderDue = (meeting) => {
  if (!meeting?.date || !meeting?.reminder || meeting.reminder === 'None') return false;
  const opt = REMINDER_OPTIONS.find((r) => r.value === meeting.reminder);
  if (!opt || opt.offsetMs <= 0) return false;
  const timePart = /^\d{2}:\d{2}$/.test(String(meeting.time || '').trim())
    ? meeting.time.trim()
    : '10:30';
  const start = new Date(`${meeting.date}T${timePart}:00`);
  if (Number.isNaN(start.getTime())) return false;
  const now = Date.now();
  const remindFrom = start.getTime() - opt.offsetMs;
  const expireAfter = start.getTime() + 12 * 60 * 60 * 1000;
  return now >= remindFrom && now <= expireAfter;
};

const createEmptyForm = (defaultDate = '') => ({
  subject: '',
  date: defaultDate || toYMD(new Date()),
  time: '11:00',
  reminder: '1 day before',
  result: 'Scheduled',
  minutesOfMeeting: '',
  members: [{ name: '', phone: '' }]
});

export const ManagementReviewTab = ({ onDataChange }) => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' | 'table'
  const [searchTerm, setSearchTerm] = useState('');
  const [filterYear, setFilterYear] = useState('All');
  const [filterMonth, setFilterMonth] = useState('All');

  const [calendarCursor, setCalendarCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(() => createEmptyForm());
  const [saving, setSaving] = useState(false);

  const [detailMeeting, setDetailMeeting] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadMeetings = async () => {
    setLoading(true);
    try {
      const res = await api.getManagementReviews();
      setMeetings(Array.isArray(res?.meetings) ? res.meetings : []);
    } catch (err) {
      toast.error(err?.message || 'Failed to load management review meetings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMeetings();
  }, []);

  const dueReminders = useMemo(() => meetings.filter(isReminderDue), [meetings]);

  const availableYears = useMemo(() => {
    const yearsSet = new Set();
    const curY = new Date().getFullYear();
    for (let y = curY - 4; y <= curY + 4; y += 1) yearsSet.add(y);
    meetings.forEach((m) => {
      const y = Number(String(m.date || '').slice(0, 4));
      if (y >= 1990 && y <= 2100) yearsSet.add(y);
    });
    yearsSet.add(calendarCursor.getFullYear());
    return Array.from(yearsSet).sort((a, b) => a - b);
  }, [meetings, calendarCursor]);

  const filteredMeetings = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return meetings;
    return meetings.filter((m) => {
      const inFields =
        (m.subject || '').toLowerCase().includes(q) ||
        (m.result || '').toLowerCase().includes(q) ||
        (m.minutesOfMeeting || '').toLowerCase().includes(q) ||
        (m.date || '').toLowerCase().includes(q) ||
        formatDateDDMMYYYY(m.date).toLowerCase().includes(q);
      const inMembers = (m.members || []).some(
        (mem) =>
          (mem.name || '').toLowerCase().includes(q) ||
          (mem.phone || '').toLowerCase().includes(q)
      );
      return inFields || inMembers;
    });
  }, [meetings, searchTerm]);

  const tableFilteredMeetings = useMemo(() => {
    return filteredMeetings.filter((m) => {
      const d = String(m.date || '');
      const matchesYear = filterYear === 'All' || d.slice(0, 4) === String(filterYear);
      const matchesMonth = filterMonth === 'All' || d.slice(5, 7) === String(filterMonth);
      return matchesYear && matchesMonth;
    });
  }, [filteredMeetings, filterYear, filterMonth]);

  const pagination = usePagination(
    tableFilteredMeetings,
    12,
    `${searchTerm}|${filterYear}|${filterMonth}`
  );

  const meetingsByDate = useMemo(() => {
    const map = {};
    filteredMeetings.forEach((m) => {
      if (!m.date) return;
      if (!map[m.date]) map[m.date] = [];
      map[m.date].push(m);
    });
    return map;
  }, [filteredMeetings]);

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

  const monthMeetingsCount = useMemo(
    () => filteredMeetings.filter((m) => (m.date || '').startsWith(currentMonthPrefix)).length,
    [filteredMeetings, currentMonthPrefix]
  );

  const openAddDialog = (prefillDate = '') => {
    setEditingId(null);
    setFormState(createEmptyForm(prefillDate));
    setModalOpen(true);
  };

  const openEditDialog = (meeting) => {
    setEditingId(meeting.id);
    setFormState({
      subject: meeting.subject || '',
      date: meeting.date || '',
      time: meeting.time || '11:00',
      reminder: meeting.reminder || 'None',
      result: meeting.result || 'Scheduled',
      minutesOfMeeting: meeting.minutesOfMeeting || '',
      members:
        Array.isArray(meeting.members) && meeting.members.length > 0
          ? meeting.members.map((m) => ({ name: m.name || '', phone: m.phone || '' }))
          : [{ name: '', phone: '' }]
    });
    setDetailMeeting(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setFormState(createEmptyForm());
  };

  const handleMemberChange = (idx, field, value) => {
    setFormState((prev) => ({
      ...prev,
      members: prev.members.map((m, i) => (i === idx ? { ...m, [field]: value } : m))
    }));
  };

  const handleAddMemberRow = () => {
    setFormState((prev) => ({
      ...prev,
      members: [...prev.members, { name: '', phone: '' }]
    }));
  };

  const handleRemoveMemberRow = (idx) => {
    setFormState((prev) => {
      const next = prev.members.filter((_, i) => i !== idx);
      return {
        ...prev,
        members: next.length > 0 ? next : [{ name: '', phone: '' }]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const subject = formState.subject.trim();
    const date = formState.date.trim();
    const time = formState.time.trim();
    const reminder = formState.reminder || 'None';
    const result = formState.result.trim() || 'Scheduled';
    const minutesOfMeeting = formState.minutesOfMeeting.trim();

    if (!subject || !date || !time) {
      toast.error('Please enter subject of meeting, date, and time.');
      return;
    }

    const cleanedMembers = formState.members
      .map((m) => ({
        name: String(m.name || '').trim(),
        phone: String(m.phone || '').trim()
      }))
      .filter((m) => m.name || m.phone);

    if (cleanedMembers.some((m) => !m.name || !m.phone)) {
      toast.error('Each member entry must include both name and phone number.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        subject,
        date,
        time,
        reminder,
        result,
        minutesOfMeeting,
        members: cleanedMembers
      };

      if (editingId) {
        const res = await api.updateManagementReview(editingId, payload);
        if (res?.meeting) {
          setMeetings((prev) =>
            prev
              .map((m) => (m.id === editingId ? res.meeting : m))
              .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
          );
        }
        toast.success('Management review meeting updated.');
      } else {
        const res = await api.addManagementReview(payload);
        if (res?.meeting) {
          setMeetings((prev) =>
            [...prev, res.meeting].sort((a, b) =>
              `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
            )
          );
          onDataChange?.();
        }
        toast.success('Management review meeting scheduled.');
      }
      closeModal();
    } catch (err) {
      toast.error(err?.message || 'Failed to save management review meeting.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleteTarget(null);
    setDetailMeeting(null);
    try {
      await api.deleteManagementReview(id);
      setMeetings((prev) => prev.filter((m) => m.id !== id));
      toast.success('Meeting removed.');
      onDataChange?.();
    } catch (err) {
      toast.error(err?.message || 'Failed to delete meeting.');
    }
  };

  const todayStr = toYMD(new Date());

  if (loading) {
    return <LoadingSpinner message="Loading management review meetings..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">Management Review</h2>
          <p className="text-xs text-[#6A786F]">
            Schedule internal management review meetings, set reminders, record minutes of meeting (MoM), outcomes, and attendees.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openAddDialog()}
          className="gopca-btn-shine inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] active:scale-[0.97] transition-all shadow-xs shrink-0"
        >
          <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
          <span>Schedule Meeting</span>
        </button>
      </div>

      {/* Active Reminders Alert Strip */}
      {dueReminders.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2 gopca-fade-in">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
            <Bell className="w-4 h-4 text-amber-700 animate-pulse" />
            <span>Active Meeting Reminders ({dueReminders.length})</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {dueReminders.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setDetailMeeting(m)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-xs text-amber-950 hover:bg-amber-100/60 transition-colors"
              >
                <span className="font-semibold">{m.subject}</span>
                <span className="font-mono text-[11px] text-amber-800">
                  {formatDateDDMMYYYY(m.date)} · {formatTime12h(m.time)}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-[10px] font-medium">
                  {m.reminder}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search, Filters & View Toggle */}
      <div className="bg-white rounded-2xl border border-[#D5CEBF] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-[#8C6D37] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search subject, result, minutes, date, or member..."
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

        <div className="inline-flex p-1 rounded-xl bg-[#FAF8F5] border border-[#DFD8CC] self-start lg:self-auto">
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

      {/* Table List View */}
      {viewMode === 'table' && (
        <div className="gopca-fade-in bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
          {tableFilteredMeetings.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border border-[#DFD8CC] flex items-center justify-center mx-auto text-[#8C6D37]">
                <ClipboardList className="w-6 h-6" />
              </div>
              <div className="font-serif text-lg font-bold text-[#18231C]">
                {meetings.length === 0
                  ? 'No Management Review Meetings Scheduled'
                  : 'No Matching Meetings'}
              </div>
              <p className="text-xs text-[#6A786F] max-w-md mx-auto">
                {meetings.length === 0
                  ? 'Click "Schedule Meeting" to add a review meeting with date, time, reminder, result, minutes of meeting, and members.'
                  : 'No meetings match your selected month, year, or search criteria.'}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs min-w-[1050px]">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#E3DBD0] text-[11px] uppercase tracking-wider text-[#6A796F] font-semibold">
                      <th className="py-3.5 px-4">S. No.</th>
                      <th className="py-3.5 px-4">Date &amp; Time</th>
                      <th className="py-3.5 px-4">Subject of Meeting</th>
                      <th className="py-3.5 px-4">Reminder</th>
                      <th className="py-3.5 px-4">Result</th>
                      <th className="py-3.5 px-4">Minute of Meeting</th>
                      <th className="py-3.5 px-4">Members (Name &amp; Phone)</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE7DC]">
                    {pagination.paginatedItems.map((m, idx) => {
                      const membersList = Array.isArray(m.members) ? m.members : [];
                      const due = isReminderDue(m);
                      return (
                        <tr key={m.id || idx} className="gopca-table-row align-top">
                          <td className="py-3.5 px-4 font-mono text-[#8C6D37] font-semibold">
                            {pagination.startIndex + idx + 1}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-mono font-semibold text-[#18231C]">
                              {formatDateDDMMYYYY(m.date)}
                            </div>
                            <div className="text-[11px] text-[#6A786F] flex items-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3 text-[#8C6D37]" />
                              <span>{formatTime12h(m.time)}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 min-w-[200px]">
                            <button
                              type="button"
                              onClick={() => setDetailMeeting(m)}
                              className="text-left font-semibold text-[#18231C] hover:text-[#1B3826] hover:underline"
                            >
                              {m.subject}
                            </button>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] border ${
                                due
                                  ? 'bg-amber-50 text-amber-800 border-amber-300 font-semibold'
                                  : m.reminder && m.reminder !== 'None'
                                  ? 'bg-[#FAF8F5] text-[#18231C] border-[#DFD8CC]'
                                  : 'bg-gray-50 text-[#78887D] border-gray-200'
                              }`}
                            >
                              <Bell className="w-3 h-3" />
                              <span>{m.reminder || 'None'}</span>
                            </span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getResultBadgeClass(
                                m.result
                              )}`}
                            >
                              {m.result || 'Scheduled'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 min-w-[220px] max-w-[280px] text-[#445248]">
                            {m.minutesOfMeeting ? (
                              <p className="line-clamp-2 whitespace-pre-line">{m.minutesOfMeeting}</p>
                            ) : (
                              <span className="text-[#8C9B91]">Not recorded yet</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 min-w-[230px]">
                            {membersList.length === 0 ? (
                              <span className="text-[#8C9B91]">No members added</span>
                            ) : (
                              <div className="space-y-1">
                                {membersList.slice(0, 2).map((mem, memIdx) => (
                                  <div
                                    key={memIdx}
                                    className="inline-flex items-center gap-1.5 px-2 py-0.5 mr-1 rounded-lg bg-[#FAF8F5] border border-[#DFD8CC] text-[11px]"
                                  >
                                    <span className="font-medium text-[#18231C]">{mem.name}</span>
                                    <span className="text-[#8C6D37] font-mono">· {mem.phone}</span>
                                  </div>
                                ))}
                                {membersList.length > 2 && (
                                  <button
                                    type="button"
                                    onClick={() => setDetailMeeting(m)}
                                    className="text-[11px] font-semibold text-[#1B3826] hover:underline block mt-0.5"
                                  >
                                    +{membersList.length - 2} more ({membersList.length} total)
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setDetailMeeting(m)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#FAF8F5] text-[#18231C] border border-[#DFD8CC] hover:bg-[#F2EDE2] text-[11px] font-semibold"
                                title="View Minutes & Members"
                              >
                                <FileText className="w-3.5 h-3.5 inline mr-1 text-[#8C6D37]" />
                                View
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditDialog(m)}
                                className="p-1.5 rounded-lg bg-[#EBF2ED] text-[#1B3826] hover:bg-[#DCE8E0] transition-colors"
                                title="Edit Meeting"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(m)}
                                className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
                                title="Delete Meeting"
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
                itemLabel="meetings"
              />
            </>
          )}
        </div>
      )}

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <div className="gopca-fade-in bg-white rounded-3xl border border-[#D5CEBF] p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="font-serif text-xl font-bold text-[#18231C]">
                {MONTH_NAMES[calendarCursor.getMonth()]} {calendarCursor.getFullYear()}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#EBF2ED] text-[#1B3826]">
                {monthMeetingsCount} {monthMeetingsCount === 1 ? 'meeting' : 'meetings'}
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
                  const dayMeetings = meetingsByDate[cell.dateStr] || [];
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
                          title={`Schedule meeting on ${formatDateDDMMYYYY(cell.dateStr)}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1 overflow-y-auto max-h-[82px]">
                        {dayMeetings.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setDetailMeeting(m)}
                            className="w-full text-left px-2 py-1 rounded-lg bg-[#EBF2ED] hover:bg-[#1B3826] text-[#1B3826] hover:text-white border border-[#C6D8CC] transition-colors text-[10px] leading-tight"
                          >
                            <div className="font-mono font-bold opacity-80">
                              {formatTime12h(m.time)}
                            </div>
                            <div className="font-semibold truncate">{m.subject}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Schedule / Edit Meeting Dialog */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto gopca-fade-in"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col gopca-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1B3826] text-white px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#D4A373]" />
                <h3 className="font-serif text-lg font-bold">
                  {editingId ? 'Edit Management Review Meeting' : 'Schedule Meeting'}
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
              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">
                  Subject of Meeting *
                </label>
                <input
                  type="text"
                  required
                  value={formState.subject}
                  onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                  placeholder="e.g. Annual ISO/IEC 17065 Management Review & Impartiality Audit"
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#526055] block mb-1">
                    Date *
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
                <div>
                  <label className="text-[11px] font-semibold text-[#526055] block mb-1">
                    Reminder Option
                  </label>
                  <select
                    value={formState.reminder}
                    onChange={(e) => setFormState({ ...formState, reminder: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                  >
                    {REMINDER_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <label className="text-[11px] font-semibold text-[#526055]">
                    Result / Outcome
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {RESULT_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setFormState({ ...formState, result: preset })}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors ${
                          formState.result === preset
                            ? 'bg-[#1B3826] text-white border-[#1B3826]'
                            : 'bg-[#FAF8F5] text-[#526055] border-[#DFD8CC] hover:bg-[#F2EDE2]'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  value={formState.result}
                  onChange={(e) => setFormState({ ...formState, result: e.target.value })}
                  placeholder="e.g. Scheduled, Completed, Action Required, Approved..."
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#526055] block mb-1">
                  Minute of Meeting (MoM)
                </label>
                <textarea
                  rows={4}
                  value={formState.minutesOfMeeting}
                  onChange={(e) =>
                    setFormState({ ...formState, minutesOfMeeting: e.target.value })
                  }
                  placeholder="Record discussion summary, resolutions, corrective actions, and follow-up points..."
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
                      Add meeting attendees with name and phone number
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

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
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
                    ? 'Update Meeting'
                    : 'Schedule Meeting'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Meeting Details & Minutes Modal */}
      {detailMeeting && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 gopca-fade-in"
          onClick={() => setDetailMeeting(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full border border-[#D5CEBF] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col gopca-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1B3826] text-white px-6 py-4 flex items-center justify-between shrink-0">
              <div className="min-w-0 pr-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#D4A373]">
                  Management Review Meeting
                </div>
                <h3 className="font-serif text-lg font-bold truncate">
                  {detailMeeting.subject}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailMeeting(null)}
                className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#DFD8CC]">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#78887D] block">
                    Date
                  </span>
                  <span className="font-mono font-bold text-[#18231C]">
                    {formatDateDDMMYYYY(detailMeeting.date)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#78887D] block">
                    Time
                  </span>
                  <span className="font-mono font-bold text-[#18231C]">
                    {formatTime12h(detailMeeting.time)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#78887D] block">
                    Reminder
                  </span>
                  <span className="font-semibold text-[#18231C]">
                    {detailMeeting.reminder || 'None'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#78887D] block">
                    Result
                  </span>
                  <span
                    className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getResultBadgeClass(
                      detailMeeting.result
                    )}`}
                  >
                    {detailMeeting.result || 'Scheduled'}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#526055]">
                  Minute of Meeting (MoM)
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#DFD8CC] text-[#2B372F] leading-relaxed whitespace-pre-line">
                  {detailMeeting.minutesOfMeeting || 'No minutes recorded yet.'}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#526055]">
                  Members ({(detailMeeting.members || []).length})
                </div>
                {!detailMeeting.members || detailMeeting.members.length === 0 ? (
                  <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#DFD8CC] text-[#78887D]">
                    No members listed for this meeting.
                  </div>
                ) : (
                  <div className="max-h-48 overflow-y-auto divide-y divide-[#EDE7DC] rounded-2xl border border-[#DFD8CC]">
                    {detailMeeting.members.map((mem, i) => (
                      <div key={i} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#18231C]">{mem.name}</span>
                        <a
                          href={`tel:${mem.phone}`}
                          className="inline-flex items-center gap-1 font-mono text-[#1B3826] hover:underline"
                        >
                          <Phone className="w-3 h-3 text-[#8C6D37]" />
                          {mem.phone}
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E6DFD3] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(detailMeeting)}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => openEditDialog(detailMeeting)}
                  className="px-4 py-2 rounded-xl bg-[#1B3826] text-white text-xs font-semibold hover:bg-[#132A1C]"
                >
                  Edit Meeting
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
        description="This will permanently remove the management review meeting, minutes, and attendee list."
        confirmLabel="Yes, Delete Meeting"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
