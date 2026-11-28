/**
 * DEALFORGE API Service
 * Centralized HTTP client communicating with backend endpoints.
 */

const BASE_URL = '/api';

export function getAuthToken() {
  return localStorage.getItem('dealforge_token');
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('dealforge_token', token);
  } else {
    localStorage.removeItem('dealforge_token');
  }
}

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const token = getAuthToken();

  const headers = {
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If body is not FormData, set Content-Type JSON
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Handle binary downloads (e.g. contract download)
  const contentType = response.headers.get('content-type');
  if (contentType && (contentType.includes('application/pdf') || contentType.includes('application/octet-stream'))) {
    if (!response.ok) {
      throw new Error('Download failed');
    }
    return response.blob();
  }

  let data = {};
  try {
    data = await response.json();
  } catch (e) {
    data = { success: false, error: { message: 'Unexpected response from server' } };
  }

  if (!response.ok) {
    const errorMsg = data.error?.message || data.message || `Request failed with status ${response.status}`;
    const error = new Error(errorMsg);
    error.status = response.status;
    error.code = data.error?.code;
    error.details = data.error?.details;
    error.attemptsRemaining = data.data?.attemptsRemaining;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),

  // Capability Passport
  getMyPassport: () => request('/capabilities/me'),
  updateMyPassport: (payload) => request('/capabilities/me', { method: 'PUT', body: JSON.stringify(payload) }),
  getPassportById: (id) => request(`/capabilities/${id}`),

  // Proposals
  createProposal: (payload) => request('/proposals', { method: 'POST', body: JSON.stringify(payload) }),
  getProposals: (params = '') => request(`/proposals${params}`),
  getProposalById: (id) => request(`/proposals/${id}`),
  updateProposal: (id, payload) => request(`/proposals/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  sendProposal: (id) => request(`/proposals/${id}/send`, { method: 'POST' }),
  recordProposalDecision: (id, payload) => request(`/proposals/${id}/decision`, { method: 'POST', body: JSON.stringify(payload) }),
  checkProposalCompleteness: (id, payload = {}) => request(`/proposals/${id}/check-completeness`, { method: 'POST', body: JSON.stringify(payload) }),
  generateProposalQuestions: (payload) => request('/proposals/generate-questions', { method: 'POST', body: JSON.stringify(payload) }),
  getProposalQuestionsById: (id) => request(`/proposals/${id}/generate-questions`, { method: 'POST' }),

  // Deal Rooms
  createDealRoom: (payload) => request('/deal-rooms', { method: 'POST', body: JSON.stringify(payload) }),
  getDealRooms: () => request('/deal-rooms'),
  getDealRoomById: (id) => request(`/deal-rooms/${id}`),
  uploadDocument: (roomId, formData) => request(`/deal-rooms/${roomId}/documents`, { method: 'POST', body: formData }),
  downloadDocument: (roomId, docId) => request(`/deal-rooms/${roomId}/documents/${docId}/download`),
  addComment: (roomId, message) => request(`/deal-rooms/${roomId}/comments`, { method: 'POST', body: JSON.stringify({ message }) }),
  getDealRoomActivity: (roomId) => request(`/deal-rooms/${roomId}/activity`),

  // OTP Verification
  generateOtp: (payload) => request('/otp/generate', { method: 'POST', body: JSON.stringify(payload) }),
  verifyOtp: (payload) => request('/otp/verify', { method: 'POST', body: JSON.stringify(payload) }),
  resendOtp: (payload) => request('/otp/resend', { method: 'POST', body: JSON.stringify(payload) }),

  // Contract Verification
  getContracts: () => request('/contracts'),
  sealContractHash: (docId, version) => request(`/contracts/${docId}/hash`, { method: 'POST', body: JSON.stringify({ documentVersion: version }) }),
  verifyContractFile: (docId, formData) => request(`/contracts/${docId}/verify`, { method: 'POST', body: formData }),

  // Change Requests
  createChangeRequest: (payload) => request('/change-requests', { method: 'POST', body: JSON.stringify(payload) }),
  getChangeRequests: (params = '') => request(`/change-requests${params}`),
  getChangeRequestById: (id) => request(`/change-requests/${id}`),
  analyzeChangeRequest: (id) => request(`/change-requests/${id}/analyze`, { method: 'POST' }),
  recordChangeRequestDecision: (id, payload) => request(`/change-requests/${id}/decision`, { method: 'POST', body: JSON.stringify(payload) }),

  // Client Portal
  getClientDashboard: () => request('/client-portal/dashboard'),
  getClientProposals: () => request('/client-portal/proposals'),
  getClientDealRooms: () => request('/client-portal/deal-rooms'),
  getClientPendingActions: () => request('/client-portal/pending-actions'),

  // Subscriptions
  getPlans: () => request('/subscriptions/plans'),
  getCurrentSubscription: () => request('/subscriptions/current'),
  upgradeSubscription: (planId) => request('/subscriptions/upgrade', { method: 'POST', body: JSON.stringify({ planId }) }),

  // Notifications & Users
  getNotifications: () => request('/notifications'),
  getClients: () => request('/users/clients'),
  getAgencies: () => request('/users/agencies'),
};
