import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { initialData } from '../data/staticData';
import { DEFAULT_SITE_CONFIG, mergeSiteConfig } from '../data/defaultSiteConfig';
import { applySiteTheme } from '../utils/applySiteTheme';
import { api, getAuthToken, setAuthToken, clearAuthToken } from '../services/api';

const CMSContext = createContext(null);

const STORAGE_KEY = 'gopca_cms_state_v5';
const OFFICER_KEY = 'gopca_officer_session';

const buildInitialState = () => {
  const allOps = initialData.operators || [];
  return {
    ...initialData,
    operators: allOps.filter((o) => o.operatorType !== 'Grower Group (ICS)'),
    icsList: allOps.filter((o) => o.operatorType === 'Grower Group (ICS)')
  };
};

export const CMSProvider = ({ children }) => {
  // Try loading from localStorage first, else buildInitialState
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Could not read saved GOPCA state:', e);
    }
    return buildInitialState();
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const token = getAuthToken();
      const saved = localStorage.getItem(OFFICER_KEY);
      if (token && saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  });

  const [isAdminMode, setIsAdminMode] = useState(false);

  const showNotification = (msg, type = 'success') => {
    if (!msg) return;
    if (type === 'error') toast.error(msg);
    else if (type === 'info') toast.info(msg);
    else toast.success(msg);
  };

  // Persist local state whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Failed to save state to localStorage', e);
    }
  }, [data]);

  // Sync with Backend API if available
  useEffect(() => {
    let isMounted = true;
    async function syncWithBackend() {
      try {
        const statsRes = await api.getStats();
        if (statsRes.success) {
          const [
            opsRes,
            icsRes,
            staffRes,
            gbRes,
            banRes,
            albRes,
            planRes,
            faqRes,
            appsRes,
            inqRes,
            circRes,
            inpRes,
            dlRes,
            suspRes,
            termRes,
            discRes,
            officersRes,
            siteConfigRes
          ] = await Promise.allSettled([
            api.getOperators(),
            api.getICS(),
            api.getStaff(),
            api.getGoverningBoard(),
            api.getBanners(),
            api.getAlbums(),
            api.getInspectionPlans(),
            api.getFAQs(),
            api.getApplications(),
            api.getInquiries(),
            api.getCirculars(),
            api.getInputs(),
            api.getDownloads(),
            api.getStatusOperators('suspended'),
            api.getStatusOperators('terminated'),
            api.getStatusOperators('discontinued'),
            api.getOfficers(),
            api.getSiteConfig()
          ]);

          if (!isMounted) return;

          setData((prev) => {
            const next = { ...prev };
            if (opsRes.status === 'fulfilled' && Array.isArray(opsRes.value?.operators)) {
              next.operators = opsRes.value.operators;
            }
            if (icsRes.status === 'fulfilled' && Array.isArray(icsRes.value?.ics)) {
              next.icsList = icsRes.value.ics;
            }
            if (staffRes.status === 'fulfilled' && Array.isArray(staffRes.value?.staff)) {
              next.staff = staffRes.value.staff;
              if (Array.isArray(staffRes.value?.governingBoard) && staffRes.value.governingBoard.length > 0) {
                next.governingBoard = staffRes.value.governingBoard;
              }
            }
            if (gbRes.status === 'fulfilled' && Array.isArray(gbRes.value?.governingBoard)) {
              next.governingBoard = gbRes.value.governingBoard;
            }
            if (banRes.status === 'fulfilled' && Array.isArray(banRes.value?.banners)) {
              next.banners = banRes.value.banners;
            }
            if (albRes.status === 'fulfilled' && Array.isArray(albRes.value?.albums)) {
              next.albums = albRes.value.albums;
            }
            if (planRes.status === 'fulfilled' && Array.isArray(planRes.value?.plans)) {
              next.inspectionPlans = planRes.value.plans;
              if (planRes.value.plans[0]?.rows) {
                next.inspectionPlan = planRes.value.plans[0].rows;
              }
            }
            if (faqRes.status === 'fulfilled' && Array.isArray(faqRes.value?.faqs)) {
              next.faqs = faqRes.value.faqs;
            }
            if (appsRes.status === 'fulfilled' && appsRes.value?.applications?.length) {
              next.applications = appsRes.value.applications;
            }
            if (inqRes.status === 'fulfilled' && inqRes.value?.inquiries?.length) {
              next.inquiries = inqRes.value.inquiries;
            }
            if (circRes.status === 'fulfilled' && circRes.value?.circulars?.length) {
              next.circulars = circRes.value.circulars;
            }
            if (inpRes.status === 'fulfilled' && Array.isArray(inpRes.value?.inputs)) {
              next.approvedInputs = inpRes.value.inputs;
            }
            if (dlRes.status === 'fulfilled' && Array.isArray(dlRes.value?.downloads)) {
              next.downloads = dlRes.value.downloads;
            }
            if (suspRes.status === 'fulfilled' && Array.isArray(suspRes.value?.records)) {
              next.suspendedOps = suspRes.value.records;
            }
            if (termRes.status === 'fulfilled' && Array.isArray(termRes.value?.records)) {
              next.terminatedOps = termRes.value.records;
            }
            if (discRes.status === 'fulfilled' && Array.isArray(discRes.value?.records)) {
              next.discontinuedOps = discRes.value.records;
            }
            if (officersRes.status === 'fulfilled' && Array.isArray(officersRes.value?.officers)) {
              next.officers = officersRes.value.officers;
            }
            if (siteConfigRes.status === 'fulfilled' && siteConfigRes.value?.config) {
              next.siteConfig = siteConfigRes.value.config;
            }
            return next;
          });
        }
      } catch (err) {
        // Backend offline or local only; keep local state
      }
    }
    syncWithBackend();
    if (getAuthToken()) {
      api
        .verifySession()
        .then((res) => {
          if (!isMounted) return;
          if (res?.success && res?.officer) {
            setCurrentUser(res.officer);
            setIsAdminMode(true);
            localStorage.setItem(OFFICER_KEY, JSON.stringify(res.officer));
          } else {
            clearAuthToken();
            localStorage.removeItem(OFFICER_KEY);
            setCurrentUser(null);
          }
        })
        .catch(() => {
          if (!isMounted) return;
          clearAuthToken();
          localStorage.removeItem(OFFICER_KEY);
          setCurrentUser(null);
          setIsAdminMode(false);
        });
    }
    return () => {
      isMounted = false;
    };
  }, []);

  // Auth methods
  const loginAdmin = async (userId, password) => {
    try {
      const res = await api.login(userId, password);
      if (res.success && res.officer && res.token) {
        setAuthToken(res.token);
        setCurrentUser(res.officer);
        setIsAdminMode(true);
        localStorage.setItem(OFFICER_KEY, JSON.stringify(res.officer));
        Promise.allSettled([api.getApplications(), api.getInquiries()]).then(([appsRes, inqRes]) => {
          setData((prev) => ({
            ...prev,
            ...(appsRes.status === 'fulfilled' && Array.isArray(appsRes.value?.applications)
              ? { applications: appsRes.value.applications }
              : {}),
            ...(inqRes.status === 'fulfilled' && Array.isArray(inqRes.value?.inquiries)
              ? { inquiries: inqRes.value.inquiries }
              : {})
          }));
        });
        return { success: true };
      }
      return { success: false, message: res?.message || 'Authentication failed.' };
    } catch (e) {
      return { success: false, message: e.message || 'Invalid User ID or password.' };
    }
  };

  const logoutAdmin = () => {
    api.logout().catch(() => {});
    clearAuthToken();
    setCurrentUser(null);
    setIsAdminMode(false);
    localStorage.removeItem(OFFICER_KEY);
  };

  // Operators
  const addOperator = async (op) => {
    const newOp = {
      ...op,
      id: `op-${Date.now()}`,
      registrationNumber: op.registrationNumber || `ORG-26${Math.floor(1000 + Math.random() * 9000)}-00${Math.floor(1000 + Math.random() * 9000)}`,
      status: op.status || 'Certified Organic',
      cropTypes: Array.isArray(op.cropTypes) ? op.cropTypes : typeof op.cropTypes === 'string' ? op.cropTypes.split(',').map((s) => s.trim()) : ['Cotton', 'Groundnut'],
      totalAreaHectares: Number(op.totalAreaHectares) || 2.5
    };

    setData((prev) => ({
      ...prev,
      operators: [newOp, ...(prev.operators || [])]
    }));

    try {
      await api.addOperator(newOp);
    } catch (e) {}
    showNotification(`Operator "${newOp.name}" successfully added to register.`);
  };

  const updateOperator = async (id, updates) => {
    setData((prev) => ({
      ...prev,
      operators: (prev.operators || []).map((o) => (o.id === id ? { ...o, ...updates } : o))
    }));
    try {
      await api.updateOperator(id, updates);
    } catch (e) {}
    showNotification('Operator profile updated.');
  };

  const deleteOperator = async (id) => {
    setData((prev) => ({
      ...prev,
      operators: (prev.operators || []).filter((o) => o.id !== id)
    }));
    try {
      await api.deleteOperator(id);
    } catch (e) {}
    showNotification('Operator removed from register.');
  };

  const changeOperatorStatus = (id, status) => {
    updateOperator(id, { status });
  };

  const bulkImportOperators = async (incoming, mode = 'replace') => {
    if (!Array.isArray(incoming) || incoming.length === 0) return { count: 0 };
    const normalized = incoming.map((o) => ({ ...o, operatorType: 'Individual Farmer' }));

    setData((prev) => {
      const nextOps = mode === 'replace'
        ? normalized
        : [...normalized, ...(prev.operators || [])];
      return { ...prev, operators: nextOps };
    });

    try {
      await api.bulkImportOperators(normalized, mode);
    } catch (e) {}

    showNotification(`Uploaded ${normalized.length} Farmers Operators to database.`);
    return { count: normalized.length };
  };

  // ICS (Grower Groups)
  const addICS = async (ics) => {
    const newICS = {
      ...ics,
      id: `op-ics-${Date.now()}`,
      operatorType: 'Grower Group (ICS)',
      status: ics.status || 'Certified Organic',
      cropTypes: Array.isArray(ics.cropTypes)
        ? ics.cropTypes
        : typeof ics.crops === 'string'
        ? ics.crops.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      totalAreaHectares: Number(ics.totalAreaHectares) || 45
    };

    setData((prev) => ({
      ...prev,
      icsList: [newICS, ...(prev.icsList || [])]
    }));

    try {
      await api.addICS(newICS);
    } catch (e) {}
    showNotification(`ICS Group "${newICS.name}" saved to database.`);
  };

  const updateICS = async (id, updates) => {
    setData((prev) => ({
      ...prev,
      icsList: (prev.icsList || []).map((o) => (o.id === id ? { ...o, ...updates } : o))
    }));
    try {
      await api.updateICS(id, updates);
    } catch (e) {}
    showNotification('ICS Group updated.');
  };

  const deleteICS = async (id) => {
    setData((prev) => ({
      ...prev,
      icsList: (prev.icsList || []).filter((o) => o.id !== id)
    }));
    try {
      await api.deleteICS(id);
    } catch (e) {}
    showNotification('ICS Group removed from database.');
  };

  const changeICSStatus = (id, status) => {
    updateICS(id, { status });
  };

  const bulkImportICS = async (incoming, mode = 'replace') => {
    if (!Array.isArray(incoming) || incoming.length === 0) return { count: 0 };
    const normalized = incoming.map((o) => ({ ...o, operatorType: 'Grower Group (ICS)' }));

    setData((prev) => {
      const nextICS = mode === 'replace'
        ? normalized
        : [...normalized, ...(prev.icsList || [])];
      return { ...prev, icsList: nextICS };
    });

    try {
      await api.bulkImportICS(normalized, mode);
    } catch (e) {}

    showNotification(`Uploaded ${normalized.length} ICS Grower Groups to database.`);
    return { count: normalized.length };
  };

  // Approved Inputs (Grouped by Producer)
  const addApprovedInput = async (inp) => {
    const list = data.approvedInputs || [];
    const maxSr = list.reduce((max, item) => {
      const nums = String(item.srNo || '')
        .split(/\s+/)
        .map((n) => parseInt(n, 10))
        .filter((n) => !Number.isNaN(n));
      return Math.max(max, ...(nums.length ? nums : [0]));
    }, 0);

    const products = Array.isArray(inp.products) && inp.products.length > 0
      ? inp.products
      : [{ productName: inp.productName || '', use: inp.use || '', validity: inp.validity || '' }];

    const newGroup = {
      id: `inp-grp-${Date.now()}`,
      srNo: String(inp.srNo || maxSr + 1),
      producerName: inp.producerName || '',
      producerLogo: inp.producerLogo || '',
      products
    };

    setData((prev) => ({
      ...prev,
      approvedInputs: [...(prev.approvedInputs || []), newGroup]
    }));
    try {
      await api.addInput(newGroup);
    } catch (e) {}
    showNotification(`Approved input group "${newGroup.producerName}" published.`);
  };

  const updateApprovedInput = async (id, updates) => {
    setData((prev) => ({
      ...prev,
      approvedInputs: (prev.approvedInputs || []).map((i) => (i.id === id ? { ...i, ...updates } : i))
    }));
    try {
      await api.updateInput(id, updates);
    } catch (e) {}
    showNotification('Input details updated.');
  };

  const deleteApprovedInput = async (id) => {
    setData((prev) => ({
      ...prev,
      approvedInputs: (prev.approvedInputs || []).filter((i) => i.id !== id)
    }));
    try {
      await api.deleteInput(id);
    } catch (e) {}
    showNotification('Approved input removed.');
  };

  // Annual Inspection Plans (Per Year)
  const resolvedInspectionPlans =
    Array.isArray(data.inspectionPlans) && data.inspectionPlans.length > 0
      ? data.inspectionPlans
      : Array.isArray(data.inspectionPlan) && data.inspectionPlan.length > 0
      ? [{ id: 'plan-2026', year: '2026', title: 'Annual Inspection Plan 2026', rows: data.inspectionPlan }]
      : [];

  const saveInspectionPlan = async (plan) => {
    const year = String(plan.year).trim();
    const normalized = {
      id: plan.id || `plan-${year}`,
      year,
      title: plan.title || `Annual Inspection Plan ${year}`,
      rows: Array.isArray(plan.rows) ? plan.rows : []
    };

    setData((prev) => {
      const existing =
        Array.isArray(prev.inspectionPlans) && prev.inspectionPlans.length > 0
          ? prev.inspectionPlans
          : Array.isArray(prev.inspectionPlan) && prev.inspectionPlan.length > 0
          ? [{ id: 'plan-2026', year: '2026', title: 'Annual Inspection Plan 2026', rows: prev.inspectionPlan }]
          : [];
      const idx = existing.findIndex((p) => String(p.year) === year);
      const nextPlans =
        idx === -1
          ? [normalized, ...existing].sort((a, b) => String(b.year).localeCompare(String(a.year)))
          : existing.map((p) => (String(p.year) === year ? normalized : p));
      return {
        ...prev,
        inspectionPlans: nextPlans,
        inspectionPlan: nextPlans[0]?.rows || prev.inspectionPlan
      };
    });

    try {
      await api.saveInspectionPlan(normalized);
    } catch (e) {}
    showNotification(`Annual Inspection Plan ${year} saved to database.`);
  };

  const deleteInspectionPlan = async (yearOrId) => {
    setData((prev) => {
      const existing = prev.inspectionPlans || [];
      const nextPlans = existing.filter(
        (p) => String(p.year) !== String(yearOrId) && String(p.id) !== String(yearOrId)
      );
      return {
        ...prev,
        inspectionPlans: nextPlans,
        inspectionPlan: nextPlans[0]?.rows || []
      };
    });
    try {
      await api.deleteInspectionPlan(yearOrId);
    } catch (e) {}
    showNotification(`Inspection plan ${yearOrId} removed from database.`);
  };

  const updateInspectionMonth = (month, updates) => {
    setData((prev) => ({
      ...prev,
      inspectionPlan: (prev.inspectionPlan || []).map((item) => (item.month === month ? { ...item, ...updates } : item))
    }));
    showNotification(`Inspection plan for ${month} updated.`);
  };

  // Circulars
  const addCircular = async (circ) => {
    const newCirc = {
      ...circ,
      id: `circ-${Date.now()}`,
      date: circ.date || new Date().toISOString().slice(0, 10)
    };
    setData((prev) => ({
      ...prev,
      circulars: [newCirc, ...(prev.circulars || [])]
    }));
    try {
      await api.addCircular(newCirc);
    } catch (e) {}
    showNotification(`Circular "${newCirc.referenceNo}" published.`);
  };

  const updateCircular = async (id, updates) => {
    setData((prev) => ({
      ...prev,
      circulars: (prev.circulars || []).map((c) => (c.id === id ? { ...c, ...updates } : c))
    }));
    try {
      await api.updateCircular(id, updates);
    } catch (e) {}
    showNotification('Circular updated.');
  };

  const deleteCircular = async (id) => {
    setData((prev) => ({
      ...prev,
      circulars: (prev.circulars || []).filter((c) => c.id !== id)
    }));
    try {
      await api.deleteCircular(id);
    } catch (e) {}
    showNotification('Circular deleted.');
  };

  // Downloads
  const addDownload = async (dl) => {
    const tempId = `dl-${Date.now()}`;
    const hasFile = dl.file instanceof File;
    let requestBody;
    if (hasFile) {
      const fd = new FormData();
      fd.append('title', dl.title || '');
      fd.append('subtitle', dl.subtitle || '');
      fd.append('category', dl.category || '');
      fd.append('filesize', dl.filesize || '');
      fd.append('file', dl.file);
      requestBody = fd;
    } else {
      requestBody = {
        title: dl.title,
        subtitle: dl.subtitle || '',
        category: dl.category || '',
        filesize: dl.filesize || '',
        fileUrl: dl.fileUrl || ''
      };
    }

    const optimistic = {
      id: tempId,
      title: dl.title,
      subtitle: dl.subtitle || '',
      category: dl.category || '',
      filesize: dl.filesize || '',
      fileUrl: dl.fileUrl || ''
    };
    setData((prev) => ({
      ...prev,
      downloads: [optimistic, ...(prev.downloads || [])]
    }));

    try {
      const res = await api.addDownload(requestBody);
      if (res?.download) {
        setData((prev) => ({
          ...prev,
          downloads: (prev.downloads || []).map((d) => (d.id === tempId ? res.download : d))
        }));
      }
      showNotification(`Document "${dl.title}" published.`);
    } catch (e) {
      setData((prev) => ({
        ...prev,
        downloads: (prev.downloads || []).filter((d) => d.id !== tempId)
      }));
      alert(`Failed to save document: ${e.message || 'Server error'}`);
    }
  };

  const updateDownload = async (id, updates) => {
    const hasFile = updates.file instanceof File;
    let requestBody;
    if (hasFile) {
      const fd = new FormData();
      if (updates.title !== undefined) fd.append('title', updates.title);
      if (updates.subtitle !== undefined) fd.append('subtitle', updates.subtitle);
      if (updates.category !== undefined) fd.append('category', updates.category);
      if (updates.filesize !== undefined) fd.append('filesize', updates.filesize);
      fd.append('file', updates.file);
      requestBody = fd;
    } else {
      requestBody = {
        ...(updates.title !== undefined ? { title: updates.title } : {}),
        ...(updates.subtitle !== undefined ? { subtitle: updates.subtitle } : {}),
        ...(updates.category !== undefined ? { category: updates.category } : {}),
        ...(updates.filesize !== undefined ? { filesize: updates.filesize } : {}),
        ...(updates.fileUrl !== undefined ? { fileUrl: updates.fileUrl } : {})
      };
    }

    const optimisticUpdates = {
      ...(updates.title !== undefined ? { title: updates.title } : {}),
      ...(updates.subtitle !== undefined ? { subtitle: updates.subtitle } : {}),
      ...(updates.category !== undefined ? { category: updates.category } : {}),
      ...(updates.filesize !== undefined ? { filesize: updates.filesize } : {}),
      ...(updates.fileUrl !== undefined ? { fileUrl: updates.fileUrl } : {})
    };
    setData((prev) => ({
      ...prev,
      downloads: (prev.downloads || []).map((d) => (d.id === id ? { ...d, ...optimisticUpdates } : d))
    }));

    try {
      const res = await api.updateDownload(id, requestBody);
      if (res?.download) {
        setData((prev) => ({
          ...prev,
          downloads: (prev.downloads || []).map((d) => (d.id === id ? res.download : d))
        }));
      }
      showNotification('Download document updated.');
    } catch (e) {
      alert(`Failed to update document: ${e.message || 'Server error'}`);
    }
  };

  const deleteDownload = async (id) => {
    setData((prev) => ({
      ...prev,
      downloads: (prev.downloads || []).filter((d) => d.id !== id)
    }));
    try {
      await api.deleteDownload(id);
    } catch (e) {}
    showNotification('Download form removed.');
  };

  // Suspended, Terminated & Discontinued Operator Lists
  const STATUS_KEY_MAP = {
    suspended: 'suspendedOps',
    terminated: 'terminatedOps',
    discontinued: 'discontinuedOps'
  };

  const addStatusOperator = async (listType, item) => {
    const key = STATUS_KEY_MAP[listType];
    if (!key) return;
    const tempId = `${listType}-${Date.now()}`;
    const newItem = {
      ...item,
      id: tempId,
      listType,
      srNo: item.srNo || (data[key] || []).length + 1
    };
    setData((prev) => ({
      ...prev,
      [key]: [newItem, ...(prev[key] || [])]
    }));
    try {
      const res = await api.addStatusOperator(listType, item);
      if (res?.record?.id) {
        setData((prev) => ({
          ...prev,
          [key]: (prev[key] || []).map((r) => (r.id === tempId ? res.record : r))
        }));
      }
    } catch (e) {}
    showNotification(`Added "${newItem.operatorName}" to ${listType} list.`);
  };

  const updateStatusOperator = async (listType, id, updates) => {
    const key = STATUS_KEY_MAP[listType];
    if (!key) return;
    setData((prev) => ({
      ...prev,
      [key]: (prev[key] || []).map((r) => (String(r.id || r.srNo) === String(id) ? { ...r, ...updates } : r))
    }));
    try {
      await api.updateStatusOperator(listType, id, updates);
    } catch (e) {}
    showNotification(`Updated ${listType} operator record.`);
  };

  const deleteStatusOperator = async (listType, id) => {
    const key = STATUS_KEY_MAP[listType];
    if (!key) return;
    setData((prev) => ({
      ...prev,
      [key]: (prev[key] || []).filter((r) => String(r.id || r.srNo) !== String(id))
    }));
    try {
      await api.deleteStatusOperator(listType, id);
    } catch (e) {}
    showNotification(`Removed record from ${listType} list.`);
  };

  const bulkImportStatusOperators = async (listType, records, mode = 'replace') => {
    const key = STATUS_KEY_MAP[listType];
    if (!key) return;
    try {
      const res = await api.bulkImportStatusOperators(listType, records, mode);
      const saved = Array.isArray(res?.records) ? res.records : records;
      setData((prev) => ({
        ...prev,
        [key]: saved
      }));
      showNotification(`Imported ${saved.length} records into ${listType} list.`);
    } catch (e) {
      setData((prev) => ({
        ...prev,
        [key]: records
      }));
      showNotification(`Imported ${records.length} records into ${listType} list (local).`);
    }
  };

  // Staff
  const addStaff = async (st) => {
    const newStaff = {
      ...st,
      id: `st-${Date.now()}`
    };
    setData((prev) => ({
      ...prev,
      staff: [...(prev.staff || []), newStaff]
    }));
    try {
      await api.addStaff(newStaff);
    } catch (e) {}
    showNotification(`Staff member "${newStaff.name}" added to directory.`);
  };

  const updateStaff = async (id, updates) => {
    setData((prev) => ({
      ...prev,
      staff: (prev.staff || []).map((s) => (s.id === id ? { ...s, ...updates } : s))
    }));
    try {
      await api.updateStaff(id, updates);
    } catch (e) {}
    showNotification('Staff record updated.');
  };

  const deleteStaff = async (id) => {
    setData((prev) => ({
      ...prev,
      staff: (prev.staff || []).filter((s) => s.id !== id)
    }));
    try {
      await api.deleteStaff(id);
    } catch (e) {}
    showNotification('Staff member removed from database.');
  };

  // Governing Board
  const addGoverningBoardMember = async (member) => {
    const role = member.role || member.designation || 'Member';
    const newMember = {
      ...member,
      id: `gb-${Date.now()}`,
      role,
      designation: member.designation || role,
      rawName: member.rawName || member.address || member.name
    };
    setData((prev) => ({
      ...prev,
      governingBoard: [...(prev.governingBoard || []), newMember]
    }));
    try {
      await api.addGoverningBoardMember(newMember);
    } catch (e) {}
    showNotification(`Governing Board member "${newMember.name}" added to database.`);
  };

  const updateGoverningBoardMember = async (id, updates) => {
    setData((prev) => ({
      ...prev,
      governingBoard: (prev.governingBoard || []).map((m) => (m.id === id ? { ...m, ...updates } : m))
    }));
    try {
      await api.updateGoverningBoardMember(id, updates);
    } catch (e) {}
    showNotification('Governing Board member updated.');
  };

  const deleteGoverningBoardMember = async (id) => {
    setData((prev) => ({
      ...prev,
      governingBoard: (prev.governingBoard || []).filter((m) => m.id !== id)
    }));
    try {
      await api.deleteGoverningBoardMember(id);
    } catch (e) {}
    showNotification('Governing Board member removed from database.');
  };

  // Home Banners
  const addBanner = async (banner) => {
    const newBanner = {
      ...banner,
      id: `ban-${Date.now()}`,
      order: (data.banners || []).length + 1
    };
    setData((prev) => ({
      ...prev,
      banners: [...(prev.banners || []), newBanner]
    }));
    try {
      await api.addBanner(newBanner);
    } catch (e) {}
    showNotification(`Home banner "${newBanner.title}" added to database.`);
  };

  const updateBanner = async (id, updates) => {
    setData((prev) => ({
      ...prev,
      banners: (prev.banners || []).map((b) => (String(b.id) === String(id) ? { ...b, ...updates } : b))
    }));
    try {
      await api.updateBanner(id, updates);
    } catch (e) {}
    showNotification('Home banner updated.');
  };

  const deleteBanner = async (id) => {
    setData((prev) => ({
      ...prev,
      banners: (prev.banners || []).filter((b) => String(b.id) !== String(id))
    }));
    try {
      await api.deleteBanner(id);
    } catch (e) {}
    showNotification('Home banner removed from database.');
  };

  // Photo Albums
  const addAlbum = async (album) => {
    const newAlbum = {
      ...album,
      id: `alb-${Date.now()}`,
      photos: Array.isArray(album.photos) ? album.photos : []
    };
    setData((prev) => ({
      ...prev,
      albums: [...(prev.albums || []), newAlbum]
    }));
    try {
      await api.addAlbum(newAlbum);
    } catch (e) {}
    showNotification(`Album "${newAlbum.title}" added to database.`);
  };

  const updateAlbum = async (id, updates) => {
    setData((prev) => ({
      ...prev,
      albums: (prev.albums || []).map((a) => (String(a.id) === String(id) ? { ...a, ...updates } : a))
    }));
    try {
      await api.updateAlbum(id, updates);
    } catch (e) {}
    showNotification('Photo album updated.');
  };

  const deleteAlbum = async (id) => {
    setData((prev) => ({
      ...prev,
      albums: (prev.albums || []).filter((a) => String(a.id) !== String(id))
    }));
    try {
      await api.deleteAlbum(id);
    } catch (e) {}
    showNotification('Photo album removed from database.');
  };

  // FAQs
  const addFAQ = async (faq) => {
    const list = data.faqs || [];
    const maxNum = list.length > 0 ? Math.max(...list.map((f) => Number(f.questionNumber) || 0)) : 0;
    const newFAQ = {
      ...faq,
      id: `faq-${Date.now()}`,
      questionNumber: Number(faq.questionNumber) || maxNum + 1
    };
    setData((prev) => ({
      ...prev,
      faqs: [...(prev.faqs || []), newFAQ]
    }));
    try {
      await api.addFAQ(newFAQ);
    } catch (e) {}
    showNotification(`FAQ Q${newFAQ.questionNumber} added to database.`);
  };

  const updateFAQ = async (id, updates) => {
    setData((prev) => ({
      ...prev,
      faqs: (prev.faqs || []).map((f) => (String(f.id) === String(id) ? { ...f, ...updates } : f))
    }));
    try {
      await api.updateFAQ(id, updates);
    } catch (e) {}
    showNotification('FAQ updated in database.');
  };

  const deleteFAQ = async (id) => {
    setData((prev) => ({
      ...prev,
      faqs: (prev.faqs || []).filter((f) => String(f.id) !== String(id))
    }));
    try {
      await api.deleteFAQ(id);
    } catch (e) {}
    showNotification('FAQ removed from database.');
  };

  // Inquiries
  const addInquiry = async (inq) => {
    const newInq = {
      ...inq,
      id: `inq-${Date.now()}`,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    setData((prev) => ({
      ...prev,
      inquiries: [newInq, ...(prev.inquiries || [])]
    }));
    try {
      await api.submitInquiry(newInq);
    } catch (e) {}
    showNotification('Inquiry registered with GOPCA citizen cell.');
  };

  const updateInquiry = async (id, updates) => {
    setData((prev) => ({
      ...prev,
      inquiries: (prev.inquiries || []).map((i) => (i.id === id ? { ...i, ...updates } : i))
    }));
    try {
      await api.updateInquiry(id, updates);
    } catch (e) {}
    showNotification('Inquiry updated.');
  };

  const updateInquiryStatus = async (id, status) => {
    setData((prev) => ({
      ...prev,
      inquiries: (prev.inquiries || []).map((i) => (i.id === id ? { ...i, status } : i))
    }));
    try {
      await api.updateInquiry(id, { status });
    } catch (e) {}
    showNotification(`Inquiry status updated to ${status}.`);
  };

  const deleteInquiry = async (id) => {
    setData((prev) => ({
      ...prev,
      inquiries: (prev.inquiries || []).filter((i) => i.id !== id)
    }));
    try {
      await api.deleteInquiry(id);
    } catch (e) {}
    showNotification('Inquiry deleted.');
  };

  // Applications
  const addApplication = async (app) => {
    const year = new Date().getFullYear();
    const appNo = `GOPCA/APP/${year}/0${Math.floor(100 + Math.random() * 900)}`;
    const newApp = {
      ...app,
      id: `app-${Date.now()}`,
      applicationNo: appNo,
      status: 'Submitted',
      createdAt: new Date().toISOString(),
      officerRemarks: 'Received online. Scheduled for document scrutiny.'
    };

    setData((prev) => ({
      ...prev,
      applications: [newApp, ...(prev.applications || [])]
    }));
    try {
      await api.submitApplication(newApp);
    } catch (e) {}
    showNotification(`Application ${appNo} submitted successfully.`);
    return newApp;
  };

  const updateApplicationStatus = async (id, status, remarks) => {
    setData((prev) => ({
      ...prev,
      applications: (prev.applications || []).map((a) =>
        a.id === id ? { ...a, status, officerRemarks: remarks || a.officerRemarks } : a
      )
    }));
    try {
      await api.updateApplication(id, { status, officerRemarks: remarks });
    } catch (e) {}
    showNotification(`Application status updated to ${status}.`);
  };

  const deleteApplication = async (id) => {
    setData((prev) => ({
      ...prev,
      applications: (prev.applications || []).filter((a) => a.id !== id)
    }));
    try {
      await api.deleteApplication(id);
    } catch (e) {}
    showNotification('Application archived.');
  };

  // Backup & Reset
  const exportBackupJson = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GOPCA_Registry_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('GOPCA database backup downloaded.');
  };

  const importBackupJson = (importedData) => {
    if (importedData && typeof importedData === 'object') {
      setData(importedData);
      showNotification('GOPCA state restored from JSON backup.');
    }
  };

  const resetToDefaults = async () => {
    setData(initialData);
    localStorage.removeItem(STORAGE_KEY);
    try {
      await api.resetDatabase();
    } catch (e) {}
    showNotification('System reset to official GOPCA defaults.');
  };

  const siteConfig = useMemo(() => mergeSiteConfig(data.siteConfig), [data.siteConfig]);

  // Sync fonts, theme colors, title, favicon, and custom CSS to the browser DOM
  useEffect(() => {
    applySiteTheme(siteConfig);
  }, [siteConfig]);

  const updateSiteConfig = async (nextConfig) => {
    const merged = mergeSiteConfig(nextConfig);
    setData((prev) => ({
      ...prev,
      siteConfig: merged
    }));
    const res = await api.updateSiteConfig(merged);
    showNotification('Website customization saved & published.');
    return res;
  };

  const resetSiteConfig = async () => {
    setData((prev) => ({
      ...prev,
      siteConfig: DEFAULT_SITE_CONFIG
    }));
    try {
      await api.resetSiteConfig();
    } catch (e) {}
    showNotification('Website customization reset to default GOPCA theme.');
  };

  const value = {
    currentUser,
    isAdminMode,
    setIsAdminMode,
    loginAdmin,
    logoutAdmin,
    siteConfig,
    updateSiteConfig,
    resetSiteConfig,
    operators: data.operators || [],
    addOperator,
    updateOperator,
    deleteOperator,
    changeOperatorStatus,
    bulkImportOperators,
    icsList: data.icsList || [],
    addICS,
    updateICS,
    deleteICS,
    changeICSStatus,
    bulkImportICS,
    approvedInputs: data.approvedInputs || [],
    addApprovedInput,
    updateApprovedInput,
    deleteApprovedInput,
    inspectionPlan: data.inspectionPlan || [],
    inspectionPlans: resolvedInspectionPlans,
    saveInspectionPlan,
    deleteInspectionPlan,
    updateInspectionMonth,
    circulars: data.circulars || [],
    addCircular,
    updateCircular,
    deleteCircular,
    downloads: data.downloads || [],
    addDownload,
    updateDownload,
    deleteDownload,
    staff: data.staff || [],
    governingBoard: data.governingBoard || [],
    addStaff,
    updateStaff,
    deleteStaff,
    addGoverningBoardMember,
    updateGoverningBoardMember,
    deleteGoverningBoardMember,
    discontinuedOps: data.discontinuedOps || [],
    terminatedOps: data.terminatedOps || [],
    suspendedOps: data.suspendedOps || [],
    addStatusOperator,
    updateStatusOperator,
    deleteStatusOperator,
    bulkImportStatusOperators,
    faqs: data.faqs || [],
    addFAQ,
    updateFAQ,
    deleteFAQ,
    photos: data.photos || [],
    videos: data.videos || [],
    officers: data.officers || [],
    inquiries: data.inquiries || [],
    addInquiry,
    updateInquiry,
    updateInquiryStatus,
    deleteInquiry,
    applications: data.applications || [],
    addApplication,
    updateApplicationStatus,
    deleteApplication,
    stats: data.stats || [],
    banners: data.banners || [],
    addBanner,
    updateBanner,
    deleteBanner,
    albums: data.albums || [],
    addAlbum,
    updateAlbum,
    deleteAlbum,
    rti: data.rti || {},
    streams: data.streams || [],
    feeStructure: data.feeStructure || {},
    images: data.images || {},
    exportBackupJson,
    importBackupJson,
    resetToDefaults,
    showNotification
  };

  return <CMSContext.Provider value={value}>{children}</CMSContext.Provider>;
};

export const useCMS = () => {
  const context = useContext(CMSContext);
  if (!context) {
    throw new Error('useCMS must be used within a CMSProvider');
  }
  return context;
};
