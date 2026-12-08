import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import { ROLES } from '../utils/constants';

// Public Pages
import LandingPage from '../pages/public/LandingPage';
import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';

// Shared Role Pages
import NotificationsPage from '../pages/common/NotificationsPage';
import ProfilePage from '../pages/common/ProfilePage';

// Patient Pages
import PatientDashboard from '../pages/patient/PatientDashboard';
import BookAppointmentPage from '../pages/patient/BookAppointmentPage';
import GenerateTokenPage from '../pages/patient/GenerateTokenPage';
import MyQueuePage from '../pages/patient/MyQueuePage';
import MyAppointmentsPage from '../pages/patient/MyAppointmentsPage';

// Receptionist Pages
import ReceptionistDashboard from '../pages/receptionist/ReceptionistDashboard';
import RegisterPatientPage from '../pages/receptionist/RegisterPatientPage';
import ReceptionGenerateTokenPage from '../pages/receptionist/ReceptionGenerateTokenPage';
import ManageQueuesPage from '../pages/receptionist/ManageQueuesPage';
import ReceptionAppointmentsPage from '../pages/receptionist/ReceptionAppointmentsPage';
import PatientRecordsPage from '../pages/receptionist/PatientRecordsPage';

// Doctor Pages
import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import DoctorQueuePage from '../pages/doctor/DoctorQueuePage';
import CurrentPatientPage from '../pages/doctor/CurrentPatientPage';
import ConsultationHistoryPage from '../pages/doctor/ConsultationHistoryPage';
import DoctorSchedulePage from '../pages/doctor/DoctorSchedulePage';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import DoctorManagementPage from '../pages/admin/DoctorManagementPage';
import DepartmentManagementPage from '../pages/admin/DepartmentManagementPage';
import ReceptionistManagementPage from '../pages/admin/ReceptionistManagementPage';
import AdminPatientsPage from '../pages/admin/AdminPatientsPage';
import AdminAppointmentsPage from '../pages/admin/AdminAppointmentsPage';
import QueueMonitoringPage from '../pages/admin/QueueMonitoringPage';
import ReportsAnalyticsPage from '../pages/admin/ReportsAnalyticsPage';
import SettingsPage from '../pages/admin/SettingsPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Patient Routes */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.PATIENT]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route path="/patient/book-appointment" element={<BookAppointmentPage />} />
          <Route path="/patient/appointments" element={<MyAppointmentsPage />} />
          <Route path="/patient/generate-token" element={<GenerateTokenPage />} />
          <Route path="/patient/queue" element={<MyQueuePage />} />
          <Route path="/patient/notifications" element={<NotificationsPage />} />
          <Route path="/patient/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* Receptionist Routes */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.RECEPTIONIST]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/receptionist/dashboard" element={<ReceptionistDashboard />} />
          <Route path="/receptionist/register-patient" element={<RegisterPatientPage />} />
          <Route path="/receptionist/generate-token" element={<ReceptionGenerateTokenPage />} />
          <Route path="/receptionist/queues" element={<ManageQueuesPage />} />
          <Route path="/receptionist/appointments" element={<ReceptionAppointmentsPage />} />
          <Route path="/receptionist/patients" element={<PatientRecordsPage />} />
          <Route path="/receptionist/notifications" element={<NotificationsPage />} />
          <Route path="/receptionist/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* Doctor Routes */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.DOCTOR]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/queue" element={<DoctorQueuePage />} />
          <Route path="/doctor/current-patient" element={<CurrentPatientPage />} />
          <Route path="/doctor/history" element={<ConsultationHistoryPage />} />
          <Route path="/doctor/schedule" element={<DoctorSchedulePage />} />
          <Route path="/doctor/notifications" element={<NotificationsPage />} />
          <Route path="/doctor/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/doctors" element={<DoctorManagementPage />} />
          <Route path="/admin/departments" element={<DepartmentManagementPage />} />
          <Route path="/admin/receptionists" element={<ReceptionistManagementPage />} />
          <Route path="/admin/patients" element={<AdminPatientsPage />} />
          <Route path="/admin/appointments" element={<AdminAppointmentsPage />} />
          <Route path="/admin/queues" element={<QueueMonitoringPage />} />
          <Route path="/admin/reports" element={<ReportsAnalyticsPage />} />
          <Route path="/admin/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
