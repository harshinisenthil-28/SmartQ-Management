import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from './apiEndpoints';

let inFlightBootstrap = null;
let inFlightBootstrapToken = null;

export const hospitalApiService = {
  // Auth & Profile
  login: (credentials) => axiosInstance.post(API_ENDPOINTS.AUTH.LOGIN, credentials),
  registerPatient: (payload) => axiosInstance.post(API_ENDPOINTS.AUTH.REGISTER, payload),
  getMe: () => axiosInstance.get(API_ENDPOINTS.AUTH.ME),
  updateProfile: (payload) => axiosInstance.put(API_ENDPOINTS.AUTH.PROFILE, payload),

  // Single-flight deduplicated bootstrap fetch so StrictMode or concurrent renders
  // never trigger duplicate GET /api/hospital/bootstrap calls for the same session.
  getBootstrapData: (token, force = false) => {
    if (!force && inFlightBootstrap && inFlightBootstrapToken === token) {
      return inFlightBootstrap;
    }
    inFlightBootstrapToken = token;
    inFlightBootstrap = axiosInstance.get(API_ENDPOINTS.BOOTSTRAP).finally(() => {
      inFlightBootstrap = null;
    });
    return inFlightBootstrap;
  },

  // Departments
  getDepartments: () => axiosInstance.get(API_ENDPOINTS.DEPARTMENTS),
  createDepartment: (payload) => axiosInstance.post(API_ENDPOINTS.DEPARTMENTS, payload),
  updateDepartment: (id, payload) =>
    axiosInstance.put(`${API_ENDPOINTS.DEPARTMENTS}/${id}`, payload),

  // Doctors
  getDoctors: () => axiosInstance.get(API_ENDPOINTS.DOCTORS),
  createDoctor: (payload) => axiosInstance.post(API_ENDPOINTS.DOCTORS, payload),
  updateDoctor: (id, payload) => axiosInstance.put(`${API_ENDPOINTS.DOCTORS}/${id}`, payload),

  // Receptionists
  getReceptionists: () => axiosInstance.get(API_ENDPOINTS.RECEPTIONISTS),
  createReceptionist: (payload) => axiosInstance.post(API_ENDPOINTS.RECEPTIONISTS, payload),
  updateReceptionist: (id, payload) =>
    axiosInstance.put(`${API_ENDPOINTS.RECEPTIONISTS}/${id}`, payload),

  // Patients
  getPatients: () => axiosInstance.get(API_ENDPOINTS.PATIENTS),
  createPatient: (payload) => axiosInstance.post(API_ENDPOINTS.PATIENTS, payload),

  // Appointments
  getAppointments: () => axiosInstance.get(API_ENDPOINTS.APPOINTMENTS),
  createAppointment: (payload) => axiosInstance.post(API_ENDPOINTS.APPOINTMENTS, payload),
  cancelAppointment: (id) => axiosInstance.patch(`${API_ENDPOINTS.APPOINTMENTS}/${id}/cancel`),

  // Queue & Tokens
  getTokens: () => axiosInstance.get(API_ENDPOINTS.TOKENS),
  generateToken: (payload) => axiosInstance.post(API_ENDPOINTS.TOKENS, payload),
  callNextPatient: (doctorId) =>
    axiosInstance.post(`${API_ENDPOINTS.TOKENS}/doctor/${doctorId}/call-next`),
  startConsultation: (tokenId) =>
    axiosInstance.patch(`${API_ENDPOINTS.TOKENS}/${tokenId}/start`),
  completeConsultation: (tokenId) =>
    axiosInstance.patch(`${API_ENDPOINTS.TOKENS}/${tokenId}/complete`),
  updateTokenStatus: (tokenId, status) =>
    axiosInstance.patch(`${API_ENDPOINTS.TOKENS}/${tokenId}/status`, { status }),
  setTokenPriority: (tokenId, payload) =>
    axiosInstance.patch(`${API_ENDPOINTS.TOKENS}/${tokenId}/priority`, payload),
  togglePauseQueue: (doctorId) =>
    axiosInstance.patch(`${API_ENDPOINTS.TOKENS}/doctor/${doctorId}/pause-toggle`),

  // Notifications
  getNotifications: () => axiosInstance.get(API_ENDPOINTS.NOTIFICATIONS),
  markNotificationRead: (id) => axiosInstance.patch(`${API_ENDPOINTS.NOTIFICATIONS}/${id}/read`),
  markAllNotificationsRead: () => axiosInstance.patch(`${API_ENDPOINTS.NOTIFICATIONS}/read-all`),

  // Settings & Demo Reset
  getSettings: () => axiosInstance.get(API_ENDPOINTS.SETTINGS),
  updateSettings: (payload) => axiosInstance.put(API_ENDPOINTS.SETTINGS, payload),
  resetDemoData: () => axiosInstance.post(API_ENDPOINTS.RESET_DEMO),
};
