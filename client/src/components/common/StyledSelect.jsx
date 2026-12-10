import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Search } from 'lucide-react';

export const StyledSelect = ({
  value,
  options = [],
  onChange,
  placeholder = 'Select...',
  ariaLabel,
  disabled = false,
  searchable = false,
  size = 'md',
  variant = 'cream',
  menuAlign = 'left',
  className = '',
  triggerClassName = ''
}) => {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuStyle, setMenuStyle] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const searchInputRef = useRef(null);

  const normalizedOptions = useMemo(
    () =>
      (options || []).map((opt) =>
        typeof opt === 'object' && opt !== null
          ? { value: opt.value, label: opt.label ?? String(opt.value) }
          : { value: opt, label: String(opt) }
      ),
    [options]
  );

  const activeOption = normalizedOptions.find(
    (opt) => String(opt.value) === String(value ?? '')
  );

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter((opt) =>
      String(opt.label).toLowerCase().includes(q)
    );
  }, [normalizedOptions, searchQuery]);

  const computeMenuPosition = () => {
    const el = triggerRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const minWidth = Math.max(rect.width, searchable ? 210 : 160);
    const width = Math.min(minWidth, window.innerWidth - 16);

    let left = menuAlign === 'right' ? rect.right - width : rect.left;
    if (left + width > window.innerWidth - 8) {
      left = Math.max(8, window.innerWidth - width - 8);
    }
    if (left < 8) left = 8;

    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUpward = spaceBelow < 240 && spaceAbove > spaceBelow;

    return openUpward
      ? {
          position: 'fixed',
          left: `${left}px`,
          bottom: `${window.innerHeight - rect.top + 6}px`,
          width: `${width}px`,
          zIndex: 160,
          transformOrigin: menuAlign === 'right' ? 'bottom right' : 'bottom left'
        }
      : {
          position: 'fixed',
          left: `${left}px`,
          top: `${rect.bottom + 6}px`,
          width: `${width}px`,
          zIndex: 160,
          transformOrigin: menuAlign === 'right' ? 'top right' : 'top left'
        };
  };

  useEffect(() => {
    if (!open) {
      setSearchQuery('');
      return;
    }

    setMenuStyle(computeMenuPosition());
    if (searchable) {
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }

    const handleOutside = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    const handleScrollOrResize = (e) => {
      if (e.type === 'scroll' && menuRef.current?.contains(e.target)) {
        return;
      }
      setOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [open, menuAlign, searchable]);

  const sizeCls =
    size === 'sm'
      ? 'px-2.5 py-1.5 rounded-lg text-xs'
      : 'px-3.5 py-2 rounded-xl text-xs';

  const bgCls = variant === 'white' ? 'bg-white' : 'bg-[#FAF8F5]';

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`w-full inline-flex items-center justify-between gap-2 border font-semibold transition-all disabled:opacity-55 disabled:cursor-not-allowed ${sizeCls} ${
          open
            ? 'bg-white border-[#1B3826] text-[#1B3826] ring-2 ring-[#1B3826]/12 shadow-xs'
            : `${bgCls} border-[#DFD8CC] text-[#18231C] hover:bg-[#F2EDE2] hover:border-[#CBBFA8]`
        } ${triggerClassName}`}
      >
        <span className="truncate text-left">
          {activeOption ? activeOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#8C6D37] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open &&
        menuStyle &&
        createPortal(
          <div
            ref={menuRef}
            style={menuStyle}
            className="rounded-2xl bg-white border border-[#D5CEBF] shadow-2xl p-1.5 gopca-dropdown-in"
          >
            {searchable && normalizedOptions.length > 6 && (
              <div className="px-1 pb-1.5 mb-1 border-b border-[#EDE7DC]">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#8C6D37] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter options..."
                    className="w-full pl-8 pr-2.5 py-1.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs text-[#18231C] focus:outline-none focus:border-[#1B3826]"
                  />
                </div>
              </div>
            )}

            <div className="max-h-60 overflow-y-auto space-y-0.5 pr-0.5">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-3 text-center text-xs text-[#78887D]">
                  No matching options
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = String(opt.value) === String(value ?? '');
                  return (
                    <button
                      key={String(opt.value)}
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
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[#D4A373] shrink-0" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
