import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, Edit, HelpCircle } from 'lucide-react';
import { api } from '../../services/api';
import { usePagination, TablePagination } from '../common/TablePagination';
import { LoadingSpinner } from '../common/LoadingSpinner';

export const FAQsTab = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const pagination = usePagination(faqs, 10, 'faqs');

  const loadFaqs = async () => {
    setLoading(true);
    try {
      const res = await api.getFAQs();
      if (Array.isArray(res?.faqs)) setFaqs(res.faqs);
    } catch (err) {
      toast.error(err?.message || 'Failed to load FAQs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  const [modalState, setModalState] = useState({ open: false, editingId: null });
  const [form, setForm] = useState({ questionNumber: '', question: '', answer: '' });

  const openAddModal = () => {
    const maxNum = faqs.length > 0 ? Math.max(...faqs.map((f) => Number(f.questionNumber) || 0)) : 0;
    setForm({ questionNumber: String(maxNum + 1), question: '', answer: '' });
    setModalState({ open: true, editingId: null });
  };

  const openEditModal = (faq, idx) => {
    setForm({
      questionNumber: String(faq.questionNumber || idx + 1),
      question: faq.question || faq.q || '',
      answer: faq.answer || faq.a || ''
    });
    setModalState({ open: true, editingId: faq.id });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.question.trim() || !form.answer.trim()) return;

    const payload = {
      questionNumber: Number(form.questionNumber) || faqs.length + 1,
      question: form.question.trim(),
      answer: form.answer.trim()
    };

    try {
      if (modalState.editingId) {
        await api.updateFAQ(modalState.editingId, payload);
        toast.success('FAQ updated.');
      } else {
        await api.addFAQ({ ...payload, id: `faq-${Date.now()}` });
        toast.success('FAQ added.');
      }
      setModalState({ open: false, editingId: null });
      await loadFaqs();
    } catch (err) {
      toast.error(err?.message || 'Failed to save FAQ.');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading FAQs..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            Frequently Asked Questions (FAQs)
          </h2>
          <p className="text-sm text-[#6A786F]">
            Manage {faqs.length} organic certification FAQs synced with MongoDB and displayed on /resources/faq.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors"
        >
          <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
          <span>Add FAQ</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[760px]">
            <thead className="bg-[#FAF8F5] text-[#6A786F] text-xs uppercase tracking-wider border-b border-[#EDE7DC]">
              <tr>
                <th className="py-3.5 px-4 w-20">Q. No</th>
                <th className="py-3.5 px-4 w-80">Question</th>
                <th className="py-3.5 px-4">Answer</th>
                <th className="py-3.5 px-4 text-right w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE7DC]">
              {pagination.paginatedItems.map((faq, idx) => {
                const qNum = faq.questionNumber || pagination.startIndex + idx + 1;
                return (
                  <tr key={faq.id || idx} className="hover:bg-[#FAF8F5] align-top">
                    <td className="py-4 px-4 font-mono font-bold text-[#8C6D37] text-sm">
                      Q{qNum}
                    </td>
                    <td className="py-4 px-4 font-semibold text-[#18231C] text-base leading-snug">
                      {faq.question || faq.q}
                    </td>
                    <td className="py-4 px-4 text-[#38463D] text-sm whitespace-pre-line leading-relaxed">
                      {faq.answer || faq.a}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(faq, pagination.startIndex + idx)}
                        className="p-1.5 text-[#1B3826] hover:bg-[#EBF2ED] rounded-lg mr-1"
                        title="Edit FAQ"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (confirm(`Delete FAQ Q${qNum}?`)) {
                            try {
                              await api.deleteFAQ(faq.id);
                              toast.success('FAQ deleted.');
                              await loadFaqs();
                            } catch (err) {
                              toast.error(err?.message || 'Failed to delete FAQ.');
                            }
                          }
                        }}
                        className="p-1.5 text-rose-700 hover:bg-rose-50 rounded-lg"
                        title="Delete FAQ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
          itemLabel="FAQs"
        />
      </div>

      {/* MODAL: ADD / EDIT FAQ */}
      {modalState.open && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-[#FAF8F5] rounded-3xl max-w-lg w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto">
            <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#D4A373]" />
                <h3 className="font-serif text-lg font-bold">
                  {modalState.editingId ? 'Edit FAQ' : 'Add FAQ'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalState({ open: false, editingId: null })}
                className="p-1 text-white/80"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-medium mb-1">Q. No</label>
                  <input
                    type="number"
                    min="1"
                    value={form.questionNumber}
                    onChange={(e) => setForm({ ...form, questionNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-sm font-mono"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block font-medium mb-1">Question *</label>
                  <input
                    type="text"
                    required
                    value={form.question}
                    onChange={(e) => setForm({ ...form, question: e.target.value })}
                    placeholder="e.g. What is Organic Certification?"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Answer *</label>
                <textarea
                  rows={6}
                  required
                  value={form.answer}
                  onChange={(e) => setForm({ ...form, answer: e.target.value })}
                  placeholder="Enter detailed statutory answer..."
                  className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-sm leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#EDE7DC]">
                <button
                  type="button"
                  onClick={() => setModalState({ open: false, editingId: null })}
                  className="px-4 py-2 text-xs font-medium text-[#505F55]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold uppercase text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C]"
                >
                  {modalState.editingId ? 'Update FAQ' : 'Save FAQ to Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
