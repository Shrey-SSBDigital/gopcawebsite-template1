import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { formatDateDDMMYYYY } from '../../utils/dateFormat';

const INITIAL_CIRCULAR_FORM = {
  referenceNo: '',
  title: '',
  category: 'NPOP Directive',
  summary: '',
  isImportant: true
};

export const PublishCircularModal = ({ isOpen, onClose, editingItem = null }) => {
  const { addCircular, updateCircular } = useCMS();
  const [newCirc, setNewCirc] = useState(INITIAL_CIRCULAR_FORM);

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setNewCirc({
        referenceNo: editingItem.referenceNo || '',
        title: editingItem.title || '',
        category: editingItem.category || 'NPOP Directive',
        summary: editingItem.summary || '',
        isImportant: editingItem.isImportant ?? true
      });
    } else {
      setNewCirc(INITIAL_CIRCULAR_FORM);
    }
  }, [isOpen, editingItem]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newCirc.title) return;
    if (editingItem?.id) {
      updateCircular(editingItem.id, newCirc);
    } else {
      addCircular(newCirc);
    }
    setNewCirc(INITIAL_CIRCULAR_FORM);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-[#FAF8F5] rounded-3xl max-w-lg w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto">
        <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold">
            {editingItem ? 'Edit Gazette Circular' : 'Publish Gazette Circular'}
          </h3>
          <button type="button" onClick={onClose} className="p-1 text-white/80">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Reference No.</label>
              <input
                type="text"
                value={newCirc.referenceNo}
                onChange={(e) => setNewCirc({ ...newCirc, referenceNo: e.target.value })}
                placeholder="GOPCA/CIR/2026/05"
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl font-mono text-xs"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Category</label>
              <select
                value={newCirc.category}
                onChange={(e) => setNewCirc({ ...newCirc, category: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
              >
                <option value="NPOP Directive">NPOP Directive</option>
                <option value="Inspection Schedule">Inspection Schedule</option>
                <option value="General Notice">General Notice</option>
                <option value="Fee Revision">Fee Revision</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1">Circular Title *</label>
            <input
              type="text"
              required
              value={newCirc.title}
              onChange={(e) => setNewCirc({ ...newCirc, title: e.target.value })}
              placeholder="e.g. Implementation of ICS Audit Guidelines 2026"
              className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Summary / Directives</label>
            <textarea
              rows={3}
              value={newCirc.summary}
              onChange={(e) => setNewCirc({ ...newCirc, summary: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
            ></textarea>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#EDE7DC]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#505F55]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold uppercase text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C]"
            >
              {editingItem ? 'Update Notice' : 'Publish Notice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const CircularsTab = ({ onOpenPublishModal }) => {
  const { circulars, deleteCircular } = useCMS();
  const [editingCirc, setEditingCirc] = useState(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            Gazette Circulars &amp; Directives
          </h2>
          <p className="text-xs text-[#6A786F]">
            Publish and manage administrative circulars displayed in the public notifications section.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPublishModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors"
        >
          <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
          <span>Publish Gazette Circular</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {circulars.map((circ) => (
          <div
            key={circ.id}
            className="bg-white rounded-2xl border border-[#D5CEBF] p-5 shadow-xs flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[11px] font-bold text-[#8C6D37]">
                  {circ.referenceNo}
                </span>
                <span className="text-[11px] text-[#718075]">{formatDateDDMMYYYY(circ.date)}</span>
              </div>

              <h3 className="font-serif text-lg font-bold text-[#18231C]">
                {circ.title}
              </h3>

              <p className="text-xs text-[#526055] leading-relaxed">
                {circ.summary}
              </p>
            </div>

            <div className="pt-3 border-t border-[#EDE7DC] flex items-center justify-between">
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#EBF2ED] text-[#1B3826]">
                {circ.category}
              </span>

              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditingCirc(circ)}
                  className="p-1 text-[#1B3826] hover:bg-[#EFECE4] rounded"
                  title="Edit Circular"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteCircular(circ.id)}
                  className="p-1 text-rose-700 hover:bg-rose-50 rounded"
                  title="Delete Circular"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <PublishCircularModal
        isOpen={Boolean(editingCirc)}
        editingItem={editingCirc}
        onClose={() => setEditingCirc(null)}
      />
    </div>
  );
};
