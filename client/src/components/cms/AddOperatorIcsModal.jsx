import React, { useState, useEffect } from 'react';
import { districtsList } from '../../data/staticData';
import { formatDateDDMMYYYY } from '../../utils/dateFormat';
import { useCMS } from '../../context/CMSContext';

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

export const AddOperatorIcsModal = ({ isOpen, initialType = 'Individual Farmer', editingItem = null, onClose }) => {
  const { addOperator, updateOperator, addICS, updateICS } = useCMS();
  const [newOp, setNewOp] = useState(() => createEmptyOp(initialType));
  const isEditing = Boolean(editingItem);

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setNewOp({
        ...createEmptyOp(editingItem.operatorType || initialType),
        ...editingItem,
        operatorType: editingItem.operatorType || initialType,
        validFrom: toDateInputValue(editingItem.validFrom),
        validUntil: toDateInputValue(editingItem.validUntil),
        crops:
          editingItem.crops ||
          (Array.isArray(editingItem.cropTypes) ? editingItem.cropTypes.join(', ') : '')
      });
    } else {
      setNewOp(createEmptyOp(initialType));
    }
  }, [isOpen, initialType, editingItem]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newOp.name) return;

    const cropsStr = (newOp.crops || newOp.cropTypes || '').trim();
    const cropList = cropsStr
      ? cropsStr.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const fullAddress =
      (newOp.address || '').trim() ||
      `${newOp.village ? `VILLAGE-${newOp.village.toUpperCase()}, ` : ''}${newOp.taluka ? `TALUKA-${newOp.taluka.toUpperCase()}, ` : ''}DIST-${(newOp.district || 'GUJARAT').toUpperCase()}, STATE-GUJARAT`;

    const payload = {
      ...newOp,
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

    if (isEditing) {
      if (newOp.operatorType === 'Grower Group (ICS)') {
        updateICS(editingItem.id, payload);
      } else {
        updateOperator(editingItem.id, payload);
      }
    } else if (newOp.operatorType === 'Grower Group (ICS)') {
      addICS(payload);
    } else {
      addOperator(payload);
    }
    onClose();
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
              <select
                value={newOp.operatorType}
                onChange={(e) => setNewOp({ ...newOp, operatorType: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
              >
                <option value="Individual Farmer">Farmers Operator (Individual)</option>
                <option value="Grower Group (ICS)">ICS Grower Group</option>
              </select>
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
            <div>
              <label className="block font-medium mb-1">Organic Status</label>
              <select
                value={newOp.status}
                onChange={(e) => setNewOp({ ...newOp, status: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
              >
                <option value="Certified Organic">Certified Organic (ORGANIC)</option>
                <option value="Certified Organic (ORG & C-2)">ORG &amp; C-2</option>
                <option value="In-Conversion (C-1)">C-1</option>
                <option value="In-Conversion (C-2)">C-2</option>
                <option value="In-Conversion (C-3)">C-3</option>
                <option value="In-Conversion (C-2 & C-1)">C-2 &amp; C-1</option>
              </select>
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
              <select
                value={newOp.district}
                onChange={(e) => setNewOp({ ...newOp, district: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#DFD8CC] rounded-xl text-xs"
              >
                {districtsList.filter((d) => d !== 'All').map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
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
                ? 'Update in Database'
                : newOp.operatorType === 'Grower Group (ICS)'
                ? 'Save ICS to Database'
                : 'Save Operator to Database'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
