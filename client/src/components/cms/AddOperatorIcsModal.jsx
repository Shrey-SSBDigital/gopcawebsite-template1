import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { districtsList } from '../../data/districts';
import { formatDateDDMMYYYY } from '../../utils/dateFormat';
import { api } from '../../services/api';
import { StyledSelect } from '../common/StyledSelect';

const ORGANIC_STATUS_OPTIONS = [
  { value: 'Certified Organic', label: 'Certified Organic (ORGANIC)' },
  { value: 'In-Conversion (C-1)', label: 'C-1 (In-Conversion)' },
  { value: 'In-Conversion (C-2)', label: 'C-2 (In-Conversion)' },
  { value: 'In-Conversion (C-3)', label: 'C-3 (In-Conversion)' },
  { value: 'Suspended', label: 'Suspended' },
  { value: 'Terminated', label: 'Terminated' }
];

const parseStatusList = (statusVal) => {
  if (Array.isArray(statusVal)) return statusVal.filter(Boolean);
  const str = String(statusVal || '').trim();
  if (!str) return ['Certified Organic'];

  const matched = [];
  if (/\bCertified Organic\b|\bORG\b/i.test(str)) matched.push('Certified Organic');
  if (/C-1/i.test(str)) matched.push('In-Conversion (C-1)');
  if (/C-2/i.test(str)) matched.push('In-Conversion (C-2)');
  if (/C-3/i.test(str)) matched.push('In-Conversion (C-3)');
  if (/Suspended/i.test(str)) matched.push('Suspended');
  if (/Terminated/i.test(str)) matched.push('Terminated');

  return matched.length > 0 ? matched : [str];
};

const createEmptyOp = (operatorType = 'Individual Farmer') => ({
  name: '',
  registrationNumber: '',
  operatorType,
  validFrom: new Date().toISOString().slice(0, 10),
  validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  address: '',
  district: 'Junagadh',
  taluka: '',
  village: '',
  crops: '',
  cropTypes: '',
  totalAreaHectares: operatorType === 'Grower Group (ICS)' ? 45 : 2.5,
  farmerCount: operatorType === 'Grower Group (ICS)' ? 35 : undefined,
  status: 'Certified Organic',
  statusList: ['Certified Organic'],
  contactPerson: '',
  email: '',
  contactNumber: '',
  remarks: '',
  scopeCertificateNo: ''
});

const toDateInputValue = (val) => {
  if (!val) return '';
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const match = str.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (match) return `${match[3]}-${match[2]}-${match[1]}`;
  return '';
};

export const AddOperatorIcsModal = ({ isOpen, initialType = 'Individual Farmer', editingItem = null, onSaved, onClose }) => {
  const [newOp, setNewOp] = useState(() => createEmptyOp(initialType));
  const isEditing = Boolean(editingItem);

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      const parsedStatuses = parseStatusList(editingItem.status);
      setNewOp({
        ...createEmptyOp(editingItem.operatorType || initialType),
        ...editingItem,
        operatorType: editingItem.operatorType || initialType,
        validFrom: toDateInputValue(editingItem.validFrom),
        validUntil: toDateInputValue(editingItem.validUntil),
        statusList: parsedStatuses,
        status: parsedStatuses.join(', '),
        crops:
          editingItem.crops ||
          (Array.isArray(editingItem.cropTypes) ? editingItem.cropTypes.join(', ') : '')
      });
    } else {
      setNewOp(createEmptyOp(initialType));
    }
  }, [isOpen, initialType, editingItem]);

  if (!isOpen) return null;

  const toggleStatusOption = (val) => {
    setNewOp((prev) => {
      const current = Array.isArray(prev.statusList) ? prev.statusList : parseStatusList(prev.status);
      const next = current.includes(val)
        ? current.filter((item) => item !== val)
        : [...current, val];
      return {
        ...prev,
        statusList: next,
        status: next.join(', ')
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newOp.name) return;

    const selectedStatuses = Array.isArray(newOp.statusList) && newOp.statusList.length > 0
      ? newOp.statusList
      : parseStatusList(newOp.status);
    if (selectedStatuses.length === 0) {
      toast.error('Please select at least one Organic Status.');
      return;
    }

    const cropsStr = (newOp.crops || newOp.cropTypes || '').trim();
    const cropList = cropsStr
      ? cropsStr.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const fullAddress =
      (newOp.address || '').trim() ||
      `${newOp.village ? `VILLAGE-${newOp.village.toUpperCase()}, ` : ''}${newOp.taluka ? `TALUKA-${newOp.taluka.toUpperCase()}, ` : ''}DIST-${(newOp.district || 'GUJARAT').toUpperCase()}, STATE-GUJARAT`;

    const { statusList: _unusedStatusList, ...restOp } = newOp;
    const isIcsType = newOp.operatorType === 'Grower Group (ICS)';
    const payload = {
      ...restOp,
      id: isEditing ? editingItem.id : `${isIcsType ? 'op-ics' : 'op-ind'}-${Date.now()}`,
      status: selectedStatuses.join(', '),
      validFrom: formatDateDDMMYYYY(newOp.validFrom, ''),
      validUntil: formatDateDDMMYYYY(newOp.validUntil, ''),
      address: fullAddress,
      crops: cropsStr,
      cropTypes: cropList,
      contactPerson: newOp.contactPerson || newOp.name,
      scopeCertificateNo:
        newOp.scopeCertificateNo ||
        (newOp.registrationNumber ? newOp.registrationNumber.replace(/^ORG-/, 'ORG/SC/') : '')
    };

    try {
      if (isEditing) {
        if (isIcsType) await api.updateICS(editingItem.id, payload);
        else await api.updateOperator(editingItem.id, payload);
        toast.success(`${isIcsType ? 'ICS Group' : 'Operator'} updated.`);
      } else if (isIcsType) {
        await api.addICS(payload);
        toast.success(`ICS Group "${payload.name}" saved.`);
      } else {
        await api.addOperator(payload);
        toast.success(`Operator "${payload.name}" saved.`);
      }
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      toast.error(err?.message || 'Failed to save record.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-[#FAF8F5] rounded-3xl max-w-2xl w-full border border-[#D5CEBF] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="bg-[#1B3826] text-white px-5 py-4 flex items-center justify-between shrink-0">
          <h3 className="font-serif text-lg font-bold">
            {isEditing
              ? newOp.operatorType === 'Grower Group (ICS)'
                ? 'Edit ICS Grower Group'
                : 'Edit Farmer Operator'
              : newOp.operatorType === 'Grower Group (ICS)'
              ? 'Add ICS Grower Group'
              : 'Add Farmer Operator'}
          </h3>
          <button type="button" onClick={onClose} className="p-1 text-white/80 hover:text-white">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Registration No. *</label>
              <input
                type="text"
                required
                value={newOp.registrationNumber}
                onChange={(e) => setNewOp({ ...newOp, registrationNumber: e.target.value })}
                placeholder={newOp.operatorType === 'Grower Group (ICS)' ? 'e.g. ORG-2202-000684' : 'e.g. ORG-028-2609-000405'}
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Classification</label>
              <StyledSelect
                value={newOp.operatorType}
                onChange={(val) => setNewOp({ ...newOp, operatorType: val })}
                ariaLabel="Classification"
                variant="white"
                options={[
                  { value: 'Individual Farmer', label: 'Farmers Operator (Individual)' },
                  { value: 'Grower Group (ICS)', label: 'ICS Grower Group' }
                ]}
              />
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1">
              {newOp.operatorType === 'Grower Group (ICS)' ? 'Name of the ICS / Operator *' : 'Name of the Operator *'}
            </label>
            <input
              type="text"
              required
              value={newOp.name}
              onChange={(e) => setNewOp({ ...newOp, name: e.target.value })}
              placeholder={newOp.operatorType === 'Grower Group (ICS)' ? 'e.g. SHREE KALIBEL VIBHAG PRAKRUTIK KHETI MANDALI' : 'e.g. RAJNIKANT GORDHANBHAI ZALAVADIA'}
              className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Scope Issuance Date</label>
              <input
                type="date"
                value={newOp.validFrom}
                onChange={(e) => setNewOp({ ...newOp, validFrom: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Date of Expiry</label>
              <input
                type="date"
                value={newOp.validUntil}
                onChange={(e) => setNewOp({ ...newOp, validUntil: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block font-medium">Organic Status (Multi-select) *</label>
              <span className="text-[11px] text-[#6A786F]">
                {(newOp.statusList || []).length} selected
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-2.5 bg-white border border-[#DFD8CC] rounded-xl">
              {ORGANIC_STATUS_OPTIONS.map((opt) => {
                const checked = (newOp.statusList || []).includes(opt.value);
                return (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#EBF2ED] border-[#1B3826] text-[#1B3826] font-semibold'
                        : 'bg-[#FAF8F5] border-[#E5DFD3] text-[#526055] hover:bg-[#F2EFE8]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleStatusOption(opt.value)}
                      className="accent-[#1B3826] rounded"
                    />
                    <span className="truncate">{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1">Complete Address with District &amp; State *</label>
            <input
              type="text"
              required
              value={newOp.address}
              onChange={(e) => setNewOp({ ...newOp, address: e.target.value })}
              placeholder="VILLAGE-..., TALUKA-..., DIST-..., STATE-GUJARAT"
              className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium mb-1">District</label>
              <StyledSelect
                value={newOp.district}
                onChange={(val) => setNewOp({ ...newOp, district: val })}
                ariaLabel="District"
                variant="white"
                searchable
                options={districtsList.filter((d) => d !== 'All').map((d) => ({
                  value: d,
                  label: d
                }))}
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Taluka</label>
              <input
                type="text"
                value={newOp.taluka}
                onChange={(e) => setNewOp({ ...newOp, taluka: e.target.value })}
                placeholder="e.g. Veraval"
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Village</label>
              <input
                type="text"
                value={newOp.village}
                onChange={(e) => setNewOp({ ...newOp, village: e.target.value })}
                placeholder="e.g. Ambalgadh"
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium mb-1">Contact Person</label>
              <input
                type="text"
                value={newOp.contactPerson}
                onChange={(e) => setNewOp({ ...newOp, contactPerson: e.target.value })}
                placeholder="Full Name"
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Email ID</label>
              <input
                type="email"
                value={newOp.email}
                onChange={(e) => setNewOp({ ...newOp, email: e.target.value })}
                placeholder="email@example.com"
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Contact No</label>
              <input
                type="text"
                value={newOp.contactNumber}
                onChange={(e) => setNewOp({ ...newOp, contactNumber: e.target.value })}
                placeholder="10-digit mobile"
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1">Major Crops Certified (Comma separated) *</label>
            <textarea
              rows={2}
              required
              value={newOp.crops}
              onChange={(e) => setNewOp({ ...newOp, crops: e.target.value })}
              placeholder="e.g. Kesar Mango, Groundnut, Wheat, Finger Millet"
              className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Remarks</label>
            <input
              type="text"
              value={newOp.remarks}
              onChange={(e) => setNewOp({ ...newOp, remarks: e.target.value })}
              placeholder="Optional remarks"
              className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
            />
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
              className="px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#1B3826] rounded-xl hover:bg-[#132A1C]"
            >
              {isEditing
                ? 'Update Record'
                : newOp.operatorType === 'Grower Group (ICS)'
                ? 'Save ICS Record'
                : 'Save Operator Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
