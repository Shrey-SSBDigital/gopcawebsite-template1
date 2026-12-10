import React from 'react';
import { createPortal } from 'react-dom';
import { Save } from 'lucide-react';

export const CmsConfirmDialog = ({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  icon: Icon = Save,
  tone = 'amber',
  onCancel,
  onConfirm
}) => {
  if (!isOpen) return null;

  const badgeStyle =
    tone === 'green'
      ? 'bg-emerald-50 border-emerald-200 text-[#1B3826]'
      : tone === 'danger'
      ? 'bg-rose-50 border-rose-200 text-rose-700'
      : 'bg-amber-50 border-amber-200 text-[#8C6D37]';

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 gopca-fade-in"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl border border-[#D5CEBF] shadow-2xl p-6 space-y-4 gopca-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 ${badgeStyle}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-bold text-[#18231C]">
              {title}
            </h3>
            <p className="text-xs text-[#526055] mt-1 leading-relaxed">
              {description}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#EDE7DC]">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold text-[#526055] bg-[#FAF8F5] border border-[#D5CEBF] rounded-xl hover:bg-[#EDE7DC] transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
