import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, Upload, X, Edit } from 'lucide-react';
import { api } from '../../services/api';
import { formatDateDDMMYYYY } from '../../utils/dateFormat';
import { readAndResizeImage } from '../../utils/imageUpload';
import { usePagination, TablePagination } from '../common/TablePagination';
import { LoadingSpinner } from '../common/LoadingSpinner';

const createEmptyProduct = () => ({
  productName: '',
  use: 'Bio Fertilizer',
  validity: '31-12-2026'
});

const getProducts = (group) =>
  Array.isArray(group.products) && group.products.length > 0
    ? group.products
    : [
        {
          productName: group.productName || '',
          use: group.use || '',
          validity: group.validity || ''
        }
      ];

export const ApprovedInputsTab = () => {
  const [approvedInputs, setApprovedInputs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadInputs = async () => {
    setLoading(true);
    try {
      const res = await api.getInputs();
      if (Array.isArray(res?.inputs)) setApprovedInputs(res.inputs);
    } catch (err) {
      toast.error(err?.message || 'Failed to load approved inputs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInputs();
  }, []);

  const [showAddInputModal, setShowAddInputModal] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [srNo, setSrNo] = useState('');
  const [producerName, setProducerName] = useState('');
  const [producerLogo, setProducerLogo] = useState('');
  const [logoFileName, setLogoFileName] = useState('');
  const [products, setProducts] = useState([createEmptyProduct()]);
  const logoInputRef = useRef(null);
  const pagination = usePagination(approvedInputs, 10, 'inputs');

  const totalProductsCount = approvedInputs.reduce((sum, g) => sum + getProducts(g).length, 0);

  const openModal = () => {
    const maxSr = approvedInputs.reduce((max, item) => {
      const nums = String(item.srNo || '')
        .split(/\s+/)
        .map((n) => parseInt(n, 10))
        .filter((n) => !Number.isNaN(n));
      return Math.max(max, ...(nums.length ? nums : [0]));
    }, 0);
    setEditingGroupId(null);
    setSrNo(String(maxSr + 1));
    setProducerName('');
    setProducerLogo('');
    setLogoFileName('');
    setProducts([createEmptyProduct()]);
    if (logoInputRef.current) logoInputRef.current.value = '';
    setShowAddInputModal(true);
  };

  const openEditModal = (group) => {
    setEditingGroupId(group.id);
    setSrNo(String(group.srNo || ''));
    setProducerName(group.producerName || group.producer || '');
    setProducerLogo(group.producerLogo || '');
    setLogoFileName('');
    const items = getProducts(group).map((p) => ({
      productName: p.productName || '',
      use: p.use || '',
      validity: p.validity || ''
    }));
    setProducts(items.length > 0 ? items : [createEmptyProduct()]);
    if (logoInputRef.current) logoInputRef.current.value = '';
    setShowAddInputModal(true);
  };

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndResizeImage(file, 400);
      setProducerLogo(dataUrl);
      setLogoFileName(file.name);
    } catch (err) {
      alert(err.message);
      e.target.value = '';
    }
  };

  const handleProductChange = (idx, field, value) => {
    setProducts((prev) => prev.map((p, i) => (i === idx ? { ...p, [field]: value } : p)));
  };

  const handleAddProductRow = () => {
    setProducts((prev) => [...prev, createEmptyProduct()]);
  };

  const handleRemoveProductRow = (idx) => {
    setProducts((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validProducts = products.filter((p) => p.productName.trim());
    if (!producerName.trim() || validProducts.length === 0) return;

    const payload = {
      srNo: srNo.trim(),
      producerName: producerName.trim(),
      producerLogo,
      products: validProducts.map((p) => ({
        productName: p.productName.trim(),
        use: p.use.trim(),
        validity: p.validity.trim()
      }))
    };

    try {
      if (editingGroupId) {
        await api.updateInput(editingGroupId, payload);
        toast.success('Approved input updated.');
      } else {
        await api.addInput({ ...payload, id: `inp-grp-${Date.now()}` });
        toast.success(`Approved input group "${payload.producerName}" published.`);
      }
      setEditingGroupId(null);
      setShowAddInputModal(false);
      await loadInputs();
    } catch (err) {
      toast.error(err?.message || 'Failed to save approved input.');
    }
  };

  const handleDeleteProductFromGroup = async (group, prodIdx) => {
    const items = getProducts(group);
    try {
      if (items.length <= 1) {
        if (confirm(`Remove "${group.producerName}" and its product from database?`)) {
          await api.deleteInput(group.id);
          toast.success('Producer group removed.');
          await loadInputs();
        }
        return;
      }
      const nextProducts = items.filter((_, i) => i !== prodIdx);
      await api.updateInput(group.id, { products: nextProducts });
      toast.success('Product removed.');
      await loadInputs();
    } catch (err) {
      toast.error(err?.message || 'Failed to update products.');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading approved inputs..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18231C]">
            GOPCA Approved Inputs Registry
          </h2>
          <p className="text-xs text-[#6A786F]">
            {approvedInputs.length} approved producers ({totalProductsCount} products) stored in MongoDB.
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C] transition-colors"
        >
          <Plus className="w-3.5 h-3.5 text-[#D4A373]" />
          <span>Add Approved Input</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[820px]">
            <thead className="bg-[#FAF8F5] text-[#6A786F] text-[11px] uppercase tracking-wider border-b border-[#D5CEBF]">
              <tr>
                <th className="py-3 px-4 border-r border-[#EDE7DC] w-20">Sr. No</th>
                <th className="py-3 px-4 border-r border-[#EDE7DC] w-72">Producers Name</th>
                <th className="py-3 px-4 border-r border-[#EDE7DC]">Products</th>
                <th className="py-3 px-4 border-r border-[#EDE7DC]">Use</th>
                <th className="py-3 px-4 border-r border-[#EDE7DC] whitespace-nowrap">Validity</th>
                <th className="py-3 px-4 text-right w-24">Action</th>
              </tr>
            </thead>
            <tbody>
              {pagination.paginatedItems.map((group, gIdx) => {
                const items = getProducts(group);
                return items.map((prod, pIdx) => (
                  <tr key={`${group.id || gIdx}-${pIdx}`} className="border-b border-[#EDE7DC] hover:bg-[#FAF8F5]/60">
                    {pIdx === 0 && (
                      <td
                        rowSpan={items.length}
                        className="py-4 px-4 font-mono font-bold text-[#8C6D37] align-middle border-r border-[#EDE7DC] bg-[#FAF8F5]/40"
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
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openEditModal(group)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1B3826] hover:underline"
                            >
                              <Edit className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (confirm(`Remove entire producer "${group.producerName}" (${items.length} products) from database?`)) {
                                  try {
                                    await api.deleteInput(group.id);
                                    toast.success('Producer group removed.');
                                    await loadInputs();
                                  } catch (err) {
                                    toast.error(err?.message || 'Failed to remove producer group.');
                                  }
                                }
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-700 hover:underline"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Remove Producer</span>
                            </button>
                          </div>
                        </div>
                      </td>
                    )}
                    <td className="py-3 px-4 font-medium text-[#1B3826] border-r border-[#EDE7DC]">
                      {prod.productName}
                    </td>
                    <td className="py-3 px-4 text-[#526055] border-r border-[#EDE7DC]">
                      {prod.use}
                    </td>
                    <td className="py-3 px-4 font-mono text-emerald-800 font-semibold whitespace-nowrap border-r border-[#EDE7DC]">
                      {formatDateDDMMYYYY(prod.validity, prod.validity)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(group)}
                          className="p-1.5 text-[#1B3826] hover:bg-[#EFECE4] rounded-lg"
                          title="Edit Producer & Products"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProductFromGroup(group, pIdx)}
                          className="p-1.5 text-rose-700 hover:bg-rose-50 rounded-lg"
                          title="Remove Product Row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ));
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
          itemLabel="producers"
        />
      </div>

      {/* MODAL: ADD APPROVED INPUT (PRODUCER + MULTIPLE PRODUCTS) */}
      {showAddInputModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-[#FAF8F5] rounded-3xl max-w-2xl w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
            <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between shrink-0">
              <h3 className="font-serif text-lg font-bold">
                {editingGroupId ? 'Edit GOPCA Approved Input' : 'Add GOPCA Approved Input'}
              </h3>
              <button type="button" onClick={() => setShowAddInputModal(false)} className="p-1 text-white/80">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-medium mb-1">Sr. No *</label>
                  <input
                    type="text"
                    required
                    value={srNo}
                    onChange={(e) => setSrNo(e.target.value)}
                    placeholder="e.g. 9"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block font-medium mb-1">Producers Name *</label>
                  <input
                    type="text"
                    required
                    value={producerName}
                    onChange={(e) => setProducerName(e.target.value)}
                    placeholder="e.g. KRIBHCO / GSFC Agro Chemicals"
                    className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1.5">Producer Logo (Optional)</label>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                />
                <div className="flex items-center gap-3">
                  {producerLogo && (
                    <div className="h-14 px-2 rounded-xl bg-white border border-[#D5CEBE] flex items-center justify-center shrink-0">
                      <img src={producerLogo} alt="Producer Logo Preview" className="max-h-12 max-w-[140px] object-contain" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1B3826] bg-white border border-[#D5CEBF] rounded-xl hover:bg-[#EFECE4] transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#8C6D37]" />
                    <span>{producerLogo ? 'Change Logo' : 'Upload Logo'}</span>
                  </button>
                  {producerLogo && (
                    <button
                      type="button"
                      onClick={() => {
                        setProducerLogo('');
                        setLogoFileName('');
                        if (logoInputRef.current) logoInputRef.current.value = '';
                      }}
                      className="px-3 py-2 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-100"
                    >
                      Remove
                    </button>
                  )}
                  {logoFileName && (
                    <span className="text-[11px] text-[#526055] truncate max-w-[180px]">{logoFileName}</span>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#EDE7DC]">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-[#18231C]">Products &amp; Validity *</label>
                  <button
                    type="button"
                    onClick={handleAddProductRow}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold text-[#1B3826] bg-[#EBF2ED] border border-[#CDE0D3] rounded-lg hover:bg-[#DCE9E0]"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Product Row</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {products.map((prod, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 bg-white rounded-xl border border-[#DFD8CC] items-center">
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          required
                          value={prod.productName}
                          onChange={(e) => handleProductChange(idx, 'productName', e.target.value)}
                          placeholder="Product Name *"
                          className="w-full px-2.5 py-1.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-lg text-xs"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          value={prod.use}
                          onChange={(e) => handleProductChange(idx, 'use', e.target.value)}
                          placeholder="Use / Category"
                          className="w-full px-2.5 py-1.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-lg text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <input
                          type="text"
                          value={prod.validity}
                          onChange={(e) => handleProductChange(idx, 'validity', e.target.value)}
                          placeholder="DD-MM-YYYY"
                          className="w-full px-2.5 py-1.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-lg text-xs font-mono"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          disabled={products.length === 1}
                          onClick={() => handleRemoveProductRow(idx)}
                          className="p-1 text-rose-700 hover:bg-rose-50 rounded disabled:opacity-30"
                          title="Remove row"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#EDE7DC]">
                <button
                  type="button"
                  onClick={() => setShowAddInputModal(false)}
                  className="px-4 py-2 text-xs font-medium text-[#505F55]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold uppercase text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C]"
                >
                  {editingGroupId ? 'Update Approved Input' : 'Save to Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
