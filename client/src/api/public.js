import API from './axios';

export const getGymInfo = () => API.get('/gym-info');
export const getPlans = () => API.get('/plans');
export const getFacilities = () => API.get('/facilities');
export const getTrainers = () => API.get('/trainers');

// Reception Desk QR Self-Enrollment
export const getQREnrollConfig = (token) => API.get('/qr-config', { params: { token } });
export const submitQREnroll = (data) => API.post('/qr-enroll', data);

// Dynamic 4-Photo Gym Floor Gallery
export const getGallery = () => API.get('/gallery');
