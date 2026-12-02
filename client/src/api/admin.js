import API from './axios';

export const getDashboard = () => API.get('/admin/dashboard');

export const getPlans = () => API.get('/admin/plans');

export const getMembers = (params) => API.get('/admin/members', { params });
export const getNextMemberId = () => API.get('/admin/members/next-id');
export const getMember = (id) => API.get(`/admin/members/${id}`);
export const createMember = (data) => API.post('/admin/members', data);
export const updateMember = (id, data) => API.put(`/admin/members/${id}`, data);
export const deleteMember = (id) => API.delete(`/admin/members/${id}`);

// Renewal Ledger & Payments
export const getRenewalPreview = (id, params) => API.get(`/admin/members/${id}/renewal-preview`, { params });
export const renewMember = (id, data) => API.post(`/admin/members/${id}/renew`, data);
export const addSubscriptionPayment = (subId, data) => API.post(`/admin/subscriptions/${subId}/payments`, data);

// WhatsApp Fee Renewal Reminder Prompt (Includes Current Plan & Renewal Fee)
export const getWhatsAppReminder = (id) => API.get(`/admin/members/${id}/whatsapp-reminder`);
export const getDueReminders = (days = 5) => API.get('/admin/reminders/due', { params: { days } });

// Dynamic 4-Photo Gym Floor Gallery Management
export const getAdminGallery = () => API.get('/admin/gallery');
export const updateAdminGallerySlot = (slot, data) => API.put(`/admin/gallery/${slot}`, data);
