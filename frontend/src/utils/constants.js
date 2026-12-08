export const ROLES = {
  PATIENT: 'PATIENT',
  RECEPTIONIST: 'RECEPTIONIST',
  DOCTOR: 'DOCTOR',
  ADMIN: 'ADMIN',
};

export const ROLE_LABELS = {
  PATIENT: 'Patient Portal',
  RECEPTIONIST: 'Reception Desk',
  DOCTOR: 'Doctor Workspace',
  ADMIN: 'Hospital Admin',
};

export const ROLE_HOME_ROUTES = {
  PATIENT: '/patient/dashboard',
  RECEPTIONIST: '/receptionist/dashboard',
  DOCTOR: '/doctor/dashboard',
  ADMIN: '/admin/dashboard',
};

export const TOKEN_STATUS = {
  WAITING: 'WAITING',
  CALLED: 'CALLED',
  IN_CONSULTATION: 'IN_CONSULTATION',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  NO_SHOW: 'NO_SHOW',
  SKIPPED: 'SKIPPED',
};

export const APPOINTMENT_STATUS = {
  CONFIRMED: 'CONFIRMED',
  CHECKED_IN: 'CHECKED_IN',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

export const DOCTOR_AVAILABILITY = {
  AVAILABLE: 'AVAILABLE',
  ON_BREAK: 'ON_BREAK',
  UNAVAILABLE: 'UNAVAILABLE',
};

export const DEFAULT_CONSULTATION_MINUTES = 10;

export const STORAGE_KEYS = {
  AUTH_USER: 'smartq_auth_user',
  REMEMBER_EMAIL: 'smartq_remember_email',
  APP_DATA: 'smartq_hospital_data_v1',
  SETTINGS: 'smartq_hospital_settings_v1',
};

export const CHART_COLORS = {
  navy: '#142B4A',
  gold: '#B99A70',
  slate: '#34445A',
  beige: '#E8DDC8',
  info: '#477DAA',
  success: '#228B62',
  warning: '#D99A32',
  error: '#C94C4C',
};

export const TIME_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
];
