import apiClient from './apiClient';

// Health & Stats
export const checkHealth = async () => {
  try {
    return await apiClient.get('/health');
  } catch (e) {
    return { status: 'offline', error: e.message };
  }
};

export const getStats = () => apiClient.get('/stats');
export const getHomeData = () => apiClient.get('/home');

// Auth & Officers
export const getOfficers = () => apiClient.get('/auth/officers');
export const login = (userId, password) => apiClient.post('/auth/login', { userId, password });
export const verifySession = () => apiClient.get('/auth/me');
export const logout = () => apiClient.post('/auth/logout');
export const forgotPassword = (email) => apiClient.post('/auth/forgot-password', { email });
export const setPassword = (token, password) => apiClient.post('/auth/set-password', { token, password });
export const changePassword = (currentPassword, newPassword) =>
  apiClient.post('/auth/change-password', { currentPassword, newPassword });
export const getUsers = () => apiClient.get('/auth/users');
export const createUser = (data) => apiClient.post('/auth/users', data);
export const deleteUser = (id) => apiClient.delete(`/auth/users/${id}`);
export const changeUserRole = (id, role) => apiClient.patch(`/auth/users/${id}/role`, { role });
export const getAuditLogs = () => apiClient.get('/auth/audit-logs');

// Operators
export const getOperators = (params = {}) => apiClient.get('/operators', { params });
export const addOperator = (data) => apiClient.post('/operators', data);
export const bulkImportOperators = (operators, mode = 'replace') =>
  apiClient.post('/operators/bulk', { operators, mode });
export const updateOperator = (id, data) => apiClient.put(`/operators/${id}`, data);
export const deleteOperator = (id) => apiClient.delete(`/operators/${id}`);

// ICS (Grower Groups)
export const getICS = (params = {}) => apiClient.get('/ics', { params });
export const addICS = (data) => apiClient.post('/ics', data);
export const bulkImportICS = (ics, mode = 'replace') => apiClient.post('/ics/bulk', { ics, mode });
export const updateICS = (id, data) => apiClient.put(`/ics/${id}`, data);
export const deleteICS = (id) => apiClient.delete(`/ics/${id}`);

// Approved Inputs
export const getInputs = (params = {}) => apiClient.get('/inputs', { params });
export const addInput = (data) => apiClient.post('/inputs', data);
export const updateInput = (id, data) => apiClient.put(`/inputs/${id}`, data);
export const deleteInput = (id) => apiClient.delete(`/inputs/${id}`);

// Downloads
export const getDownloads = () => apiClient.get('/downloads');
export const addDownload = (data) => apiClient.post('/downloads', data);
export const updateDownload = (id, data) => apiClient.put(`/downloads/${id}`, data);
export const deleteDownload = (id) => apiClient.delete(`/downloads/${id}`);

// Suspended, Terminated & Discontinued Operator Lists
export const getStatusOperators = (listType) => apiClient.get(`/${listType}-operators`);
export const addStatusOperator = (listType, data) => apiClient.post(`/${listType}-operators`, data);
export const updateStatusOperator = (listType, id, data) =>
  apiClient.put(`/${listType}-operators/${id}`, data);
export const deleteStatusOperator = (listType, id) => apiClient.delete(`/${listType}-operators/${id}`);
export const bulkImportStatusOperators = (listType, records, mode = 'replace') =>
  apiClient.post(`/${listType}-operators/bulk`, { records, mode });

// Inquiries
export const getInquiries = () => apiClient.get('/inquiries');
export const submitInquiry = (data) => apiClient.post('/inquiries', data);
export const updateInquiry = (id, data) => apiClient.put(`/inquiries/${id}`, data);
export const deleteInquiry = (id) => apiClient.delete(`/inquiries/${id}`);

// Staff & Governing Board
export const getStaff = () => apiClient.get('/staff');
export const addStaff = (data) => apiClient.post('/staff', data);
export const updateStaff = (id, data) => apiClient.put(`/staff/${id}`, data);
export const deleteStaff = (id) => apiClient.delete(`/staff/${id}`);
export const getGoverningBoard = () => apiClient.get('/governing-board');
export const addGoverningBoardMember = (data) => apiClient.post('/governing-board', data);
export const updateGoverningBoardMember = (id, data) => apiClient.put(`/governing-board/${id}`, data);
export const deleteGoverningBoardMember = (id) => apiClient.delete(`/governing-board/${id}`);

// Home Banners
export const getBanners = () => apiClient.get('/banners');
export const addBanner = (data) => apiClient.post('/banners', data);
export const updateBanner = (id, data) => apiClient.put(`/banners/${id}`, data);
export const deleteBanner = (id) => apiClient.delete(`/banners/${id}`);

// Photo Albums
export const getAlbums = () => apiClient.get('/albums');
export const addAlbum = (data) => apiClient.post('/albums', data);
export const updateAlbum = (id, data) => apiClient.put(`/albums/${id}`, data);
export const deleteAlbum = (id) => apiClient.delete(`/albums/${id}`);

// Videos Library
export const getVideos = () => apiClient.get('/videos');
export const addVideo = (data) => apiClient.post('/videos', data);
export const updateVideo = (id, data) => apiClient.put(`/videos/${id}`, data);
export const deleteVideo = (id) => apiClient.delete(`/videos/${id}`);

// Annual Inspection Plans
export const getInspectionPlans = () => apiClient.get('/inspection-plans');
export const saveInspectionPlan = (data) => apiClient.post('/inspection-plans', data);
export const deleteInspectionPlan = (yearOrId) =>
  apiClient.delete(`/inspection-plans/${encodeURIComponent(yearOrId)}`);

// Trainings Schedule
export const getTrainings = () => apiClient.get('/trainings');
export const addTraining = (data) => apiClient.post('/trainings', data);
export const updateTraining = (id, data) => apiClient.put(`/trainings/${encodeURIComponent(id)}`, data);
export const deleteTraining = (id) => apiClient.delete(`/trainings/${encodeURIComponent(id)}`);

// Management Review Meetings (CMS Only)
export const getManagementReviews = () => apiClient.get('/management-reviews');
export const addManagementReview = (data) => apiClient.post('/management-reviews', data);
export const updateManagementReview = (id, data) =>
  apiClient.put(`/management-reviews/${encodeURIComponent(id)}`, data);
export const deleteManagementReview = (id) =>
  apiClient.delete(`/management-reviews/${encodeURIComponent(id)}`);

// FAQs
export const getFAQs = () => apiClient.get('/faqs');
export const addFAQ = (data) => apiClient.post('/faqs', data);
export const updateFAQ = (id, data) => apiClient.put(`/faqs/${id}`, data);
export const deleteFAQ = (id) => apiClient.delete(`/faqs/${id}`);

// Site Config (Full Website Customization)
export const getSiteConfig = () => apiClient.get('/site-config');
export const updateSiteConfig = (config) => apiClient.put('/site-config', { config });
export const resetSiteConfig = () => apiClient.post('/site-config/reset');

// Page Contents (DB-backed per-page content)
export const getPages = () => apiClient.get('/pages');
export const getPageContent = (key) => apiClient.get(`/pages/${encodeURIComponent(key)}`);
export const updatePageContent = (key, data) => apiClient.put(`/pages/${encodeURIComponent(key)}`, data);

// Reset Database
export const resetDatabase = () => apiClient.post('/reset');

// Unified api object for convenience
export const api = {
  checkHealth,
  getStats,
  getHomeData,
  getOfficers,
  login,
  verifySession,
  logout,
  forgotPassword,
  setPassword,
  changePassword,
  getUsers,
  createUser,
  deleteUser,
  changeUserRole,
  getAuditLogs,
  getOperators,
  addOperator,
  bulkImportOperators,
  updateOperator,
  deleteOperator,
  getICS,
  addICS,
  bulkImportICS,
  updateICS,
  deleteICS,
  getInputs,
  addInput,
  updateInput,
  deleteInput,
  getDownloads,
  addDownload,
  updateDownload,
  deleteDownload,
  getStatusOperators,
  addStatusOperator,
  updateStatusOperator,
  deleteStatusOperator,
  bulkImportStatusOperators,
  getInquiries,
  submitInquiry,
  updateInquiry,
  deleteInquiry,
  getStaff,
  addStaff,
  updateStaff,
  deleteStaff,
  getGoverningBoard,
  addGoverningBoardMember,
  updateGoverningBoardMember,
  deleteGoverningBoardMember,
  getBanners,
  addBanner,
  updateBanner,
  deleteBanner,
  getAlbums,
  addAlbum,
  updateAlbum,
  deleteAlbum,
  getVideos,
  addVideo,
  updateVideo,
  deleteVideo,
  getInspectionPlans,
  saveInspectionPlan,
  deleteInspectionPlan,
  getTrainings,
  addTraining,
  updateTraining,
  deleteTraining,
  getManagementReviews,
  addManagementReview,
  updateManagementReview,
  deleteManagementReview,
  getFAQs,
  addFAQ,
  updateFAQ,
  deleteFAQ,
  getSiteConfig,
  updateSiteConfig,
  resetSiteConfig,
  getPages,
  getPageContent,
  updatePageContent,
  resetDatabase
};
