import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Calendar as CalendarIcon, ChevronDown, ChevronLeft, ChevronRight, Check } from 'lucide-react';

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL_MONTHS = [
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
const MINI_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const toYMD = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const StyledSelect = ({
  value,
  options = [],
  onChange,
  ariaLabel,
  className = '',
  menuAlign = 'left'
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const activeOption = options.find((opt) => String(opt.value) === String(value));

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full inline-flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
          open
            ? 'bg-white border-[#1B3826] text-[#1B3826] ring-2 ring-[#1B3826]/10'
            : 'bg-[#FAF8F5] border-[#DFD8CC] text-[#18231C] hover:bg-[#F2EDE2]'
        }`}
      >
        <span className="truncate">{activeOption?.label ?? value}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#8C6D37] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute ${
            menuAlign === 'right' ? 'right-0' : 'left-0'
          } mt-1.5 min-w-[165px] max-h-64 overflow-y-auto rounded-2xl bg-white border border-[#D5CEBF] shadow-xl p-1.5 z-50 space-y-0.5 gopca-dropdown-in`}
        >
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors ${
                  isSelected
                    ? 'bg-[#1B3826] text-white font-semibold'
                    : 'text-[#2D3931] hover:bg-[#FAF8F5] font-medium'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#D4A373] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const MiniCalendarJump = ({
  cursorDate,
  selectedDate,
  eventDates = {},
  onJumpToDate
}) => {
  const [open, setOpen] = useState(false);
  const [pickerView, setPickerView] = useState('days'); // 'days' | 'months' | 'years'
  const [miniCursor, setMiniCursor] = useState(() => new Date(cursorDate));
  const popRef = useRef(null);

  useEffect(() => {
    setMiniCursor(new Date(cursorDate.getFullYear(), cursorDate.getMonth(), 1));
  }, [cursorDate]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (popRef.current && !popRef.current.contains(e.target)) {
        setOpen(false);
        setPickerView('days');
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const miniYear = miniCursor.getFullYear();
  const miniMonth = miniCursor.getMonth();
  const todayStr = toYMD(new Date());

  const miniCells = useMemo(() => {
    const first = new Date(miniYear, miniMonth, 1);
    const startWeekday = first.getDay();
    const daysInMonth = new Date(miniYear, miniMonth + 1, 0).getDate();
    const total = Math.ceil((startWeekday + daysInMonth) / 7) * 7;
    const cells = [];
    for (let i = 0; i < total; i += 1) {
      const d = new Date(miniYear, miniMonth, i - startWeekday + 1);
      cells.push({
        dateStr: toYMD(d),
        dayNumber: d.getDate(),
        inMonth: d.getMonth() === miniMonth
      });
    }
    return cells;
  }, [miniYear, miniMonth]);

  const yearBlockStart = Math.floor(miniYear / 12) * 12;
  const yearGrid = useMemo(
    () => Array.from({ length: 12 }, (_, idx) => yearBlockStart + idx),
    [yearBlockStart]
  );

  const handleSelectDay = (dateStr) => {
    onJumpToDate(dateStr);
    setOpen(false);
    setPickerView('days');
  };

  return (
    <div ref={popRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setPickerView('days');
        }}
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
          open
            ? 'bg-[#1B3826] text-white border-[#1B3826] shadow-xs'
            : 'bg-[#FAF8F5] border-[#DFD8CC] text-[#18231C] hover:bg-[#F2EDE2]'
        }`}
        title="Open mini calendar to jump by year, month, or date"
      >
        <CalendarIcon className={`w-3.5 h-3.5 ${open ? 'text-[#D4A373]' : 'text-[#8C6D37]'}`} />
        <span>
          {SHORT_MONTHS[cursorDate.getMonth()]} {cursorDate.getFullYear()}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-72 sm:w-80 rounded-3xl bg-white border border-[#D5CEBF] shadow-2xl p-4 z-50 space-y-3 gopca-dropdown-in">
          {/* Top Switcher Bar */}
          <div className="flex items-center justify-between gap-1.5 pb-2.5 border-b border-[#EDE7DC]">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPickerView((v) => (v === 'months' ? 'days' : 'months'))}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  pickerView === 'months'
                    ? 'bg-[#1B3826] text-white border-[#1B3826] shadow-xs'
                    : 'bg-[#EBF2ED] text-[#1B3826] border-[#B8CEBF] hover:bg-[#1B3826] hover:text-white hover:border-[#1B3826]'
                }`}
                title="Click to select month"
              >
                <span>{FULL_MONTHS[miniMonth]}</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-150 ${
                    pickerView === 'months' ? 'rotate-180 text-[#D4A373]' : 'opacity-80'
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => setPickerView((v) => (v === 'years' ? 'days' : 'years'))}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-all ${
                  pickerView === 'years'
                    ? 'bg-[#1B3826] text-white border-[#1B3826] shadow-xs'
                    : 'bg-[#F5EFE4] text-[#7A5D2B] border-[#DECFA9] hover:bg-[#1B3826] hover:text-white hover:border-[#1B3826]'
                }`}
                title="Click to select year"
              >
                <span>{miniYear}</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-150 ${
                    pickerView === 'years' ? 'rotate-180 text-[#D4A373]' : 'opacity-80'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  if (pickerView === 'years') {
                    setMiniCursor(new Date(miniYear - 12, miniMonth, 1));
                  } else if (pickerView === 'months') {
                    setMiniCursor(new Date(miniYear - 1, miniMonth, 1));
                  } else {
                    setMiniCursor(new Date(miniYear, miniMonth - 1, 1));
                  }
                }}
                className="p-1.5 rounded-lg hover:bg-[#FAF8F5] text-[#47544B] hover:text-[#18231C]"
                title="Previous"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (pickerView === 'years') {
                    setMiniCursor(new Date(miniYear + 12, miniMonth, 1));
                  } else if (pickerView === 'months') {
                    setMiniCursor(new Date(miniYear + 1, miniMonth, 1));
                  } else {
                    setMiniCursor(new Date(miniYear, miniMonth + 1, 1));
                  }
                }}
                className="p-1.5 rounded-lg hover:bg-[#FAF8F5] text-[#47544B] hover:text-[#18231C]"
                title="Next"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mini Year Grid */}
          {pickerView === 'years' && (
            <div className="grid grid-cols-3 gap-1.5">
              {yearGrid.map((yr) => {
                const isSelected = yr === cursorDate.getFullYear();
                const isEditingYr = yr === miniYear;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      const nextDate = new Date(yr, miniMonth, 1);
                      setMiniCursor(nextDate);
                      onJumpToDate(toYMD(nextDate), false);
                      setPickerView('months');
                    }}
                    className={`py-2 rounded-xl text-xs font-mono font-semibold transition-colors ${
                      isSelected
                        ? 'bg-[#1B3826] text-white'
                        : isEditingYr
                        ? 'bg-[#EBF2ED] text-[#1B3826]'
                        : 'bg-[#FAF8F5] text-[#2D3931] hover:bg-[#F2EDE2]'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          )}

          {/* Mini Month Grid */}
          {pickerView === 'months' && (
            <div className="grid grid-cols-3 gap-1.5">
              {SHORT_MONTHS.map((mName, mIdx) => {
                const isSelected =
                  mIdx === cursorDate.getMonth() && miniYear === cursorDate.getFullYear();
                return (
                  <button
                    key={mName}
                    type="button"
                    onClick={() => {
                      const nextDate = new Date(miniYear, mIdx, 1);
                      setMiniCursor(nextDate);
                      onJumpToDate(toYMD(nextDate), false);
                      setPickerView('days');
                    }}
                    className={`py-2 rounded-xl text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'bg-[#1B3826] text-white'
                        : 'bg-[#FAF8F5] text-[#2D3931] hover:bg-[#F2EDE2]'
                    }`}
                  >
                    {mName}
                  </button>
                );
              })}
            </div>
          )}

          {/* Mini Date Grid */}
          {pickerView === 'days' && (
            <div className="space-y-1.5">
              <div className="grid grid-cols-7 text-center">
                {MINI_DAYS.map((d) => (
                  <span
                    key={d}
                    className="text-[10px] font-semibold uppercase text-[#78887D] py-1"
                  >
                    {d}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1 text-center">
                {miniCells.map((cell) => {
                  const hasEvent = Boolean(eventDates[cell.dateStr]?.length);
                  const isToday = cell.dateStr === todayStr;
                  const isSelected = cell.dateStr === selectedDate;
                  return (
                    <button
                      key={cell.dateStr}
                      type="button"
                      onClick={() => handleSelectDay(cell.dateStr)}
                      className={`h-8 rounded-xl text-[11px] font-mono flex flex-col items-center justify-center relative transition-all ${
                        isSelected
                          ? 'bg-[#1B3826] text-white font-bold shadow-xs'
                          : isToday
                          ? 'bg-[#EBF2ED] text-[#1B3826] font-bold border border-[#8C6D37]/40'
                          : cell.inMonth
                          ? 'text-[#18231C] hover:bg-[#FAF8F5]'
                          : 'text-[#B2BDB6] hover:bg-[#FAF8F5]'
                      }`}
                    >
                      <span>{cell.dayNumber}</span>
                      {hasEvent && (
                        <span
                          className={`w-1 h-1 rounded-full mt-0.5 ${
                            isSelected ? 'bg-[#D4A373]' : 'bg-[#8C6D37]'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer Quick Actions */}
          <div className="pt-2 border-t border-[#EDE7DC] flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={() => handleSelectDay(todayStr)}
              className="font-semibold text-[#1B3826] hover:underline"
            >
              Jump to Today
            </button>
            <span className="text-[#78887D]">Click month/year or day</span>
          </div>
        </div>
      )}
    </div>
  );
};
