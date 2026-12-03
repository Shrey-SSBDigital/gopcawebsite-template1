const API_BASE = '/api';
const TOKEN_KEY = 'gopca_auth_token';

export const getAuthToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (e) {
    return null;
  }
};

export const setAuthToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
  } catch (e) {}
};

export const clearAuthToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch (e) {}
};

const apiFetch = (url, options = {}) => {
  const token = getAuthToken();
  const headers = { ...(options.headers || {}) };
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }
  return fetch(url, { ...options, headers });
};

async function handleResponse(res) {
  if (!res.ok) {
    const errorText = await res.text();
    let message = 'An unexpected server error occurred';
    try {
      const json = JSON.parse(errorText);
      message = json.message || json.error || message;
    } catch (e) {
      message = errorText || message;
    }
    throw new Error(message);
  }
  return res.json();
}

export const api = {
  // Health
  checkHealth: async () => {
    try {
      const res = await apiFetch(`${API_BASE}/health`);
      return await handleResponse(res);
    } catch (e) {
      return { status: 'offline', error: e.message };
    }
  },

  // Stats
  getStats: async () => {
    const res = await apiFetch(`${API_BASE}/stats`);
    return await handleResponse(res);
  },

  // Auth & Officers
  getOfficers: async () => {
    const res = await apiFetch(`${API_BASE}/auth/officers`);
    return await handleResponse(res);
  },
  login: async (userId, password) => {
    const res = await apiFetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, password })
    });
    return await handleResponse(res);
  },
  verifySession: async () => {
    const res = await apiFetch(`${API_BASE}/auth/me`);
    return await handleResponse(res);
  },
  logout: async () => {
    const res = await apiFetch(`${API_BASE}/auth/logout`, {
      method: 'POST'
    });
    return await handleResponse(res);
  },
  forgotPassword: async (email) => {
    const res = await apiFetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    return await handleResponse(res);
  },
  setPassword: async (token, password) => {
    const res = await apiFetch(`${API_BASE}/auth/set-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password })
    });
    return await handleResponse(res);
  },
  changePassword: async (currentPassword, newPassword) => {
    const res = await apiFetch(`${API_BASE}/auth/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword })
    });
    return await handleResponse(res);
  },
  getUsers: async () => {
    const res = await apiFetch(`${API_BASE}/auth/users`);
    return await handleResponse(res);
  },
  createUser: async (data) => {
    const res = await apiFetch(`${API_BASE}/auth/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteUser: async (id) => {
    const res = await apiFetch(`${API_BASE}/auth/users/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },
  changeUserRole: async (id, role) => {
    const res = await apiFetch(`${API_BASE}/auth/users/${id}/role`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role })
    });
    return await handleResponse(res);
  },
  getAuditLogs: async () => {
    const res = await apiFetch(`${API_BASE}/auth/audit-logs`);
    return await handleResponse(res);
  },

  // Operators
  getOperators: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await apiFetch(`${API_BASE}/operators?${query}`);
    return await handleResponse(res);
  },
  addOperator: async (data) => {
    const res = await apiFetch(`${API_BASE}/operators`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  bulkImportOperators: async (operators, mode = 'replace') => {
    const res = await apiFetch(`${API_BASE}/operators/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operators, mode })
    });
    return await handleResponse(res);
  },
  updateOperator: async (id, data) => {
    const res = await apiFetch(`${API_BASE}/operators/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteOperator: async (id) => {
    const res = await apiFetch(`${API_BASE}/operators/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },

  // ICS (Grower Groups)
  getICS: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await apiFetch(`${API_BASE}/ics?${query}`);
    return await handleResponse(res);
  },
  addICS: async (data) => {
    const res = await apiFetch(`${API_BASE}/ics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  bulkImportICS: async (ics, mode = 'replace') => {
    const res = await apiFetch(`${API_BASE}/ics/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ics, mode })
    });
    return await handleResponse(res);
  },
  updateICS: async (id, data) => {
    const res = await apiFetch(`${API_BASE}/ics/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteICS: async (id) => {
    const res = await apiFetch(`${API_BASE}/ics/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },

  // Approved Inputs
  getInputs: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await apiFetch(`${API_BASE}/inputs?${query}`);
    return await handleResponse(res);
  },
  addInput: async (data) => {
    const res = await apiFetch(`${API_BASE}/inputs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  updateInput: async (id, data) => {
    const res = await apiFetch(`${API_BASE}/inputs/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteInput: async (id) => {
    const res = await apiFetch(`${API_BASE}/inputs/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },

  // Circulars
  getCirculars: async () => {
    const res = await apiFetch(`${API_BASE}/circulars`);
    return await handleResponse(res);
  },
  addCircular: async (data) => {
    const res = await apiFetch(`${API_BASE}/circulars`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  updateCircular: async (id, data) => {
    const res = await apiFetch(`${API_BASE}/circulars/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteCircular: async (id) => {
    const res = await apiFetch(`${API_BASE}/circulars/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },

  // Downloads
  getDownloads: async () => {
    const res = await apiFetch(`${API_BASE}/downloads`);
    return await handleResponse(res);
  },
  addDownload: async (data) => {
    const isFormData = data instanceof FormData;
    const res = await apiFetch(`${API_BASE}/downloads`, {
      method: 'POST',
      ...(isFormData ? {} : { headers: { 'Content-Type': 'application/json' } }),
      body: isFormData ? data : JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  updateDownload: async (id, data) => {
    const isFormData = data instanceof FormData;
    const res = await apiFetch(`${API_BASE}/downloads/${id}`, {
      method: 'PUT',
      ...(isFormData ? {} : { headers: { 'Content-Type': 'application/json' } }),
      body: isFormData ? data : JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteDownload: async (id) => {
    const res = await apiFetch(`${API_BASE}/downloads/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },

  // Suspended, Terminated & Discontinued Operator Lists
  getStatusOperators: async (listType) => {
    const res = await apiFetch(`${API_BASE}/${listType}-operators`);
    return await handleResponse(res);
  },
  addStatusOperator: async (listType, data) => {
    const res = await apiFetch(`${API_BASE}/${listType}-operators`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  updateStatusOperator: async (listType, id, data) => {
    const res = await apiFetch(`${API_BASE}/${listType}-operators/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteStatusOperator: async (listType, id) => {
    const res = await apiFetch(`${API_BASE}/${listType}-operators/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },
  bulkImportStatusOperators: async (listType, records, mode = 'replace') => {
    const res = await apiFetch(`${API_BASE}/${listType}-operators/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ records, mode })
    });
    return await handleResponse(res);
  },

  // Applications
  getApplications: async () => {
    const res = await apiFetch(`${API_BASE}/applications`);
    return await handleResponse(res);
  },
  submitApplication: async (data) => {
    const res = await apiFetch(`${API_BASE}/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  updateApplication: async (id, data) => {
    const res = await apiFetch(`${API_BASE}/applications/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteApplication: async (id) => {
    const res = await apiFetch(`${API_BASE}/applications/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },

  // Inquiries
  getInquiries: async () => {
    const res = await apiFetch(`${API_BASE}/inquiries`);
    return await handleResponse(res);
  },
  submitInquiry: async (data) => {
    const res = await apiFetch(`${API_BASE}/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  updateInquiry: async (id, data) => {
    const res = await apiFetch(`${API_BASE}/inquiries/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteInquiry: async (id) => {
    const res = await apiFetch(`${API_BASE}/inquiries/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },

  // Staff & Board
  getStaff: async () => {
    const res = await apiFetch(`${API_BASE}/staff`);
    return await handleResponse(res);
  },
  addStaff: async (data) => {
    const res = await apiFetch(`${API_BASE}/staff`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  updateStaff: async (id, data) => {
    const res = await apiFetch(`${API_BASE}/staff/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteStaff: async (id) => {
    const res = await apiFetch(`${API_BASE}/staff/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },
  getGoverningBoard: async () => {
    const res = await apiFetch(`${API_BASE}/governing-board`);
    return await handleResponse(res);
  },
  addGoverningBoardMember: async (data) => {
    const res = await apiFetch(`${API_BASE}/governing-board`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  updateGoverningBoardMember: async (id, data) => {
    const res = await apiFetch(`${API_BASE}/governing-board/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteGoverningBoardMember: async (id) => {
    const res = await apiFetch(`${API_BASE}/governing-board/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },

  // Home Banners
  getBanners: async () => {
    const res = await apiFetch(`${API_BASE}/banners`);
    return await handleResponse(res);
  },
  addBanner: async (data) => {
    const res = await apiFetch(`${API_BASE}/banners`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  updateBanner: async (id, data) => {
    const res = await apiFetch(`${API_BASE}/banners/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteBanner: async (id) => {
    const res = await apiFetch(`${API_BASE}/banners/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },

  // Photo Albums
  getAlbums: async () => {
    const res = await apiFetch(`${API_BASE}/albums`);
    return await handleResponse(res);
  },
  addAlbum: async (data) => {
    const res = await apiFetch(`${API_BASE}/albums`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  updateAlbum: async (id, data) => {
    const res = await apiFetch(`${API_BASE}/albums/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteAlbum: async (id) => {
    const res = await apiFetch(`${API_BASE}/albums/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },

  // Annual Inspection Plans
  getInspectionPlans: async () => {
    const res = await apiFetch(`${API_BASE}/inspection-plans`);
    return await handleResponse(res);
  },
  saveInspectionPlan: async (data) => {
    const res = await apiFetch(`${API_BASE}/inspection-plans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteInspectionPlan: async (yearOrId) => {
    const res = await apiFetch(`${API_BASE}/inspection-plans/${encodeURIComponent(yearOrId)}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },

  // FAQs
  getFAQs: async () => {
    const res = await apiFetch(`${API_BASE}/faqs`);
    return await handleResponse(res);
  },
  addFAQ: async (data) => {
    const res = await apiFetch(`${API_BASE}/faqs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  updateFAQ: async (id, data) => {
    const res = await apiFetch(`${API_BASE}/faqs/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await handleResponse(res);
  },
  deleteFAQ: async (id) => {
    const res = await apiFetch(`${API_BASE}/faqs/${id}`, {
      method: 'DELETE'
    });
    return await handleResponse(res);
  },

  // Site Config (Full Website Customization)
  getSiteConfig: async () => {
    const res = await apiFetch(`${API_BASE}/site-config`);
    return await handleResponse(res);
  },
  updateSiteConfig: async (config) => {
    const res = await apiFetch(`${API_BASE}/site-config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ config })
    });
    return await handleResponse(res);
  },
  resetSiteConfig: async () => {
    const res = await apiFetch(`${API_BASE}/site-config/reset`, {
      method: 'POST'
    });
    return await handleResponse(res);
  },

  // Reset
  resetDatabase: async () => {
    const res = await apiFetch(`${API_BASE}/reset`, { method: 'POST' });
    return await handleResponse(res);
  }
};
