import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { hospitalApiService } from '../services/api/hospitalApiService';
import { ROLES, TOKEN_STATUS } from '../utils/constants';
import { getTokenQueueMetrics } from '../utils/queueUtils';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';

const INITIAL_SETTINGS = {
  hospitalName: 'SmartQ Care Multi-Specialty Hospital',
  hospitalCode: 'SQH-BLR-01',
  address: '42 Residency Road, Bengaluru, Karnataka 560025',
  phone: '+91 80 4123 8900',
  email: 'care@smartqhospital.in',
  defaultConsultationMinutes: 10,
  enableQueueAlerts: true,
  enableAppointmentReminders: true,
  allowWalkInTokens: true,
  maxTokensPerDoctor: 60,
};

const EMPTY_DATA = {
  departments: [],
  doctors: [],
  receptionists: [],
  patients: [],
  appointments: [],
  tokens: [],
  pausedDoctorIds: [],
  historicalAnalytics: { dailyRegistrations: [], monthlyRegistrations: [] },
  settings: INITIAL_SETTINGS,
};

const HospitalContext = createContext(null);

export function HospitalProvider({ children }) {
  const { user, logout } = useAuth();
  const { showToast, hydrateNotifications, refreshNotifications } = useNotification();

  const [data, setData] = useState(EMPTY_DATA);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(() => new Date().toISOString());
  const loadedTokenRef = useRef(null);

  const loadBootstrap = useCallback(
    async (token, force = false) => {
      if (!token) return;
      setLoading(true);
      try {
        const res = await hospitalApiService.getBootstrapData(token, force);
        setData({
          departments: res.departments || [],
          doctors: res.doctors || [],
          receptionists: res.receptionists || [],
          patients: res.patients || [],
          appointments: res.appointments || [],
          tokens: res.tokens || [],
          pausedDoctorIds: res.pausedDoctorIds || [],
          historicalAnalytics: res.historicalAnalytics || EMPTY_DATA.historicalAnalytics,
          settings: res.settings || INITIAL_SETTINGS,
        });
        hydrateNotifications(res.notifications || []);
        setLastUpdated(new Date().toISOString());
      } catch (err) {
        if (err.message?.toLowerCase().includes('unauthorized') || err.message?.includes('401')) {
          logout();
        } else {
          showToast({
            type: 'error',
            title: 'Sync Error',
            message: err.message || 'Could not load hospital data from server.',
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [hydrateNotifications, logout, showToast]
  );

  // Fires exactly once per authenticated JWT token (StrictMode-safe via single-flight + ref).
  useEffect(() => {
    const token = user?.token;
    if (!token) {
      loadedTokenRef.current = null;
      return;
    }
    if (loadedTokenRef.current === token) return;
    loadedTokenRef.current = token;
    loadBootstrap(token, false);
  }, [user, loadBootstrap]);

  const activeData = user?.token ? data : EMPTY_DATA;

  // --- PATIENT OPERATIONS (Receptionist/Admin walk-in registration) ---
  const registerPatient = useCallback(
    async (payload) => {
      try {
        const patient = await hospitalApiService.createPatient({
          name: payload.name.trim(),
          email: payload.email.trim().toLowerCase(),
          phone: payload.phone.trim(),
          gender: payload.gender,
          dob: payload.dob,
        });
        setData((prev) => ({
          ...prev,
          patients: [patient, ...prev.patients],
        }));
        return { success: true, patient };
      } catch (err) {
        return { success: false, error: err.message || 'Could not register patient.' };
      }
    },
    []
  );

  // --- DEPARTMENT CRUD ---
  const addDepartment = useCallback(
    async (payload) => {
      try {
        const dept = await hospitalApiService.createDepartment({
          code: payload.code.trim().toUpperCase().slice(0, 3),
          name: payload.name.trim(),
          description: payload.description.trim(),
          iconName: payload.iconName || 'Stethoscope',
          isActive: true,
        });
        setData((prev) => ({ ...prev, departments: [...prev.departments, dept] }));
        showToast({
          type: 'success',
          title: 'Department Added',
          message: `${dept.name} (${dept.code}) is now active.`,
        });
        return dept;
      } catch (err) {
        showToast({ type: 'error', title: 'Error', message: err.message });
        return null;
      }
    },
    [showToast]
  );

  const updateDepartment = useCallback(
    async (deptId, updates) => {
      const existing = data.departments.find((d) => d.id === deptId);
      if (!existing) return;
      try {
        const updated = await hospitalApiService.updateDepartment(deptId, {
          code: updates.code ?? existing.code,
          name: updates.name ?? existing.name,
          description: updates.description ?? existing.description,
          iconName: updates.iconName ?? existing.iconName,
          isActive: updates.isActive ?? existing.isActive,
        });
        setData((prev) => ({
          ...prev,
          departments: prev.departments.map((d) => (d.id === deptId ? updated : d)),
          doctors: prev.doctors.map((doc) =>
            doc.departmentId === deptId ? { ...doc, departmentName: updated.name } : doc
          ),
        }));
        showToast({
          type: 'success',
          title: 'Department Updated',
          message: 'Department details saved successfully.',
        });
      } catch (err) {
        showToast({ type: 'error', title: 'Error', message: err.message });
      }
    },
    [data.departments, showToast]
  );

  // --- DOCTOR CRUD ---
  const addDoctor = useCallback(
    async (payload) => {
      try {
        const doc = await hospitalApiService.createDoctor({
          name: payload.name.trim(),
          email: payload.email.trim().toLowerCase(),
          phone: payload.phone.trim(),
          specialization: payload.specialization.trim(),
          experience: payload.experience?.trim() || '5+ Years Experience',
          departmentId: payload.departmentId,
          consultationHours: payload.consultationHours.trim(),
          availabilityStatus: payload.availabilityStatus,
          roomNumber: payload.roomNumber || 'OPD-105',
          isActive: true,
        });
        setData((prev) => ({ ...prev, doctors: [...prev.doctors, doc] }));
        showToast({
          type: 'success',
          title: 'Doctor Added',
          message: `${doc.name} assigned to ${doc.departmentName}.`,
        });
        return doc;
      } catch (err) {
        showToast({ type: 'error', title: 'Error', message: err.message });
        return null;
      }
    },
    [showToast]
  );

  const updateDoctor = useCallback(
    async (doctorId, updates) => {
      const existing = data.doctors.find((d) => d.id === doctorId);
      if (!existing) return;
      try {
        const updated = await hospitalApiService.updateDoctor(doctorId, {
          name: updates.name ?? existing.name,
          email: updates.email ?? existing.email,
          phone: updates.phone ?? existing.phone,
          specialization: updates.specialization ?? existing.specialization,
          experience: updates.experience ?? existing.experience,
          departmentId: updates.departmentId ?? existing.departmentId,
          consultationHours: updates.consultationHours ?? existing.consultationHours,
          availabilityStatus: updates.availabilityStatus ?? existing.availabilityStatus,
          roomNumber: updates.roomNumber ?? existing.roomNumber,
          isActive: updates.isActive ?? existing.isActive,
        });
        setData((prev) => ({
          ...prev,
          doctors: prev.doctors.map((d) => (d.id === doctorId ? updated : d)),
        }));
        showToast({
          type: 'success',
          title: 'Doctor Updated',
          message: 'Doctor information has been updated.',
        });
      } catch (err) {
        showToast({ type: 'error', title: 'Error', message: err.message });
      }
    },
    [data.doctors, showToast]
  );

  // --- RECEPTIONIST CRUD ---
  const addReceptionist = useCallback(
    async (payload) => {
      try {
        const rec = await hospitalApiService.createReceptionist({
          name: payload.name.trim(),
          email: payload.email.trim().toLowerCase(),
          phone: payload.phone.trim(),
          desk: payload.desk.trim(),
          shift: payload.shift?.trim(),
          isActive: true,
        });
        setData((prev) => ({ ...prev, receptionists: [...prev.receptionists, rec] }));
        showToast({
          type: 'success',
          title: 'Receptionist Added',
          message: `${rec.name} (${rec.employeeId}) added.`,
        });
        return rec;
      } catch (err) {
        showToast({ type: 'error', title: 'Error', message: err.message });
        return null;
      }
    },
    [showToast]
  );

  const updateReceptionist = useCallback(
    async (recId, updates) => {
      const existing = data.receptionists.find((r) => r.id === recId);
      if (!existing) return;
      try {
        const updated = await hospitalApiService.updateReceptionist(recId, {
          name: updates.name ?? existing.name,
          email: updates.email ?? existing.email,
          phone: updates.phone ?? existing.phone,
          desk: updates.desk ?? existing.desk,
          shift: updates.shift ?? existing.shift,
          isActive: updates.isActive ?? existing.isActive,
        });
        setData((prev) => ({
          ...prev,
          receptionists: prev.receptionists.map((r) => (r.id === recId ? updated : r)),
        }));
        showToast({
          type: 'success',
          title: 'Receptionist Updated',
          message: 'Receptionist record updated successfully.',
        });
      } catch (err) {
        showToast({ type: 'error', title: 'Error', message: err.message });
      }
    },
    [data.receptionists, showToast]
  );

  // --- APPOINTMENTS ---
  const bookAppointment = useCallback(
    async ({ patientId, doctorId, departmentId, date, timeSlot, reason }) => {
      try {
        const apt = await hospitalApiService.createAppointment({
          patientId,
          doctorId,
          departmentId,
          date,
          timeSlot,
          reason,
        });
        setData((prev) => ({
          ...prev,
          appointments: [apt, ...prev.appointments],
        }));
        refreshNotifications();
        showToast({
          type: 'success',
          title: 'Appointment Confirmed',
          message: `Booking ID ${apt.id} created for ${apt.timeSlot}.`,
        });
        return { success: true, appointment: apt };
      } catch (err) {
        return { success: false, error: err.message || 'Failed to book appointment.' };
      }
    },
    [refreshNotifications, showToast]
  );

  const cancelAppointment = useCallback(
    async (appointmentId) => {
      try {
        const updated = await hospitalApiService.cancelAppointment(appointmentId);
        setData((prev) => ({
          ...prev,
          appointments: prev.appointments.map((a) => (a.id === appointmentId ? updated : a)),
        }));
        refreshNotifications();
        showToast({
          type: 'info',
          title: 'Appointment Cancelled',
          message: `Appointment ${updated.id} has been cancelled.`,
        });
      } catch (err) {
        showToast({ type: 'error', title: 'Error', message: err.message });
      }
    },
    [refreshNotifications, showToast]
  );

  // --- QUEUE & TOKEN OPERATIONS ---
  const generateToken = useCallback(
    async ({
      patientId,
      doctorId,
      visitType = 'Online',
      isPriority = false,
      priorityReason = '',
      appointmentId = null,
    }) => {
      try {
        const newToken = await hospitalApiService.generateToken({
          patientId,
          doctorId,
          visitType,
          isPriority,
          priorityReason,
          appointmentId,
        });

        const nextTokens = [...data.tokens, newToken];
        const metrics = getTokenQueueMetrics(
          nextTokens,
          newToken,
          data.settings.defaultConsultationMinutes
        );

        setData((prev) => ({
          ...prev,
          tokens: [...prev.tokens, newToken],
          appointments: appointmentId
            ? prev.appointments.map((a) =>
                a.id === appointmentId ? { ...a, status: 'CHECKED_IN' } : a
              )
            : prev.appointments,
        }));
        setLastUpdated(new Date().toISOString());
        refreshNotifications();

        showToast({
          type: 'success',
          title: `Token ${newToken.tokenNumber} Generated`,
          message: `Queue position: #${metrics.position} • Est. wait: ${metrics.estimatedWaitMinutes} mins`,
        });
        return { success: true, token: newToken, metrics };
      } catch (err) {
        return { success: false, error: err.message || 'Could not generate token.' };
      }
    },
    [data.tokens, data.settings.defaultConsultationMinutes, refreshNotifications, showToast]
  );

  const callNextPatient = useCallback(
    async (doctorId) => {
      try {
        const updated = await hospitalApiService.callNextPatient(doctorId);
        setData((prev) => ({
          ...prev,
          tokens: prev.tokens.map((t) => (t.id === updated.id ? updated : t)),
        }));
        setLastUpdated(new Date().toISOString());
        showToast({
          type: 'info',
          title: `Called ${updated.tokenNumber}`,
          message: `${updated.patientName} notified to proceed to the room.`,
        });
        return { success: true, token: updated };
      } catch (err) {
        showToast({ type: 'warning', title: 'Queue Notice', message: err.message });
        return { success: false };
      }
    },
    [showToast]
  );

  const startConsultation = useCallback(
    async (tokenId) => {
      try {
        const updated = await hospitalApiService.startConsultation(tokenId);
        setData((prev) => ({
          ...prev,
          tokens: prev.tokens.map((t) => (t.id === updated.id ? updated : t)),
        }));
        setLastUpdated(new Date().toISOString());
        showToast({
          type: 'success',
          title: 'Consultation Started',
          message: `Now consulting ${updated.patientName} (${updated.tokenNumber}).`,
        });
        return { success: true };
      } catch (err) {
        showToast({ type: 'warning', title: 'Cannot Start', message: err.message });
        return { success: false };
      }
    },
    [showToast]
  );

  const completeConsultation = useCallback(
    async (tokenId) => {
      try {
        const updated = await hospitalApiService.completeConsultation(tokenId);
        setData((prev) => ({
          ...prev,
          tokens: prev.tokens.map((t) => (t.id === updated.id ? updated : t)),
        }));
        setLastUpdated(new Date().toISOString());
        showToast({
          type: 'success',
          title: 'Consultation Completed',
          message: `${updated.tokenNumber} (${updated.patientName}) marked COMPLETED.`,
        });
        return { success: true };
      } catch (err) {
        showToast({ type: 'warning', title: 'Cannot Complete', message: err.message });
        return { success: false };
      }
    },
    [showToast]
  );

  const transitionTokenStatus = useCallback(
    async (tokenId, nextStatus) => {
      try {
        const updated = await hospitalApiService.updateTokenStatus(tokenId, nextStatus);
        setData((prev) => ({
          ...prev,
          tokens: prev.tokens.map((t) => (t.id === updated.id ? updated : t)),
        }));
        setLastUpdated(new Date().toISOString());
        if (nextStatus === TOKEN_STATUS.CANCELLED) refreshNotifications();
        showToast({
          type: 'info',
          title: 'Queue Updated',
          message: `${updated.tokenNumber} marked as ${nextStatus.replace(/_/g, ' ')}.`,
        });
        return { success: true };
      } catch (err) {
        showToast({ type: 'error', title: 'Error', message: err.message });
        return { success: false };
      }
    },
    [refreshNotifications, showToast]
  );

  const setTokenPriority = useCallback(
    async (tokenId, isPriority, reason, actorRole) => {
      if (actorRole !== ROLES.RECEPTIONIST && actorRole !== ROLES.ADMIN) {
        showToast({
          type: 'error',
          title: 'Unauthorized',
          message: 'Only receptionists or admins can assign priority status.',
        });
        return { success: false };
      }
      try {
        const updated = await hospitalApiService.setTokenPriority(tokenId, {
          isPriority,
          priorityReason: reason,
        });
        setData((prev) => ({
          ...prev,
          tokens: prev.tokens.map((t) => (t.id === updated.id ? updated : t)),
        }));
        setLastUpdated(new Date().toISOString());
        showToast({
          type: 'success',
          title: isPriority ? 'Priority Assigned' : 'Priority Removed',
          message: `Updated priority for token ${updated.tokenNumber}.`,
        });
        return { success: true };
      } catch (err) {
        showToast({ type: 'error', title: 'Error', message: err.message });
        return { success: false };
      }
    },
    [showToast]
  );

  const togglePauseQueue = useCallback(
    async (doctorId) => {
      try {
        const updatedDoc = await hospitalApiService.togglePauseQueue(doctorId);
        setData((prev) => ({
          ...prev,
          doctors: prev.doctors.map((d) => (d.id === doctorId ? updatedDoc : d)),
          pausedDoctorIds: updatedDoc.isQueuePaused
            ? [...new Set([...prev.pausedDoctorIds, doctorId])]
            : prev.pausedDoctorIds.filter((id) => id !== doctorId),
        }));
        setLastUpdated(new Date().toISOString());
        showToast({
          type: updatedDoc.isQueuePaused ? 'warning' : 'success',
          title: updatedDoc.isQueuePaused ? 'Queue Paused' : 'Queue Resumed',
          message: `${updatedDoc.name}'s queue is now ${
            updatedDoc.isQueuePaused ? 'paused' : 'active'
          }.`,
        });
      } catch (err) {
        showToast({ type: 'error', title: 'Error', message: err.message });
      }
    },
    [showToast]
  );

  const refreshQueueTimestamp = useCallback(async () => {
    const token = user?.token;
    if (!token) return;
    await loadBootstrap(token, true);
    showToast({
      type: 'info',
      title: 'Queue Refreshed',
      message: 'Live queue estimates updated from MySQL database.',
    });
  }, [user, loadBootstrap, showToast]);

  const updateSettings = useCallback(
    async (updates) => {
      try {
        const saved = await hospitalApiService.updateSettings(updates);
        setData((prev) => ({ ...prev, settings: saved }));
        showToast({
          type: 'success',
          title: 'Settings Saved',
          message: 'Hospital configuration updated in database.',
        });
      } catch (err) {
        showToast({ type: 'error', title: 'Error', message: err.message });
      }
    },
    [showToast]
  );

  const resetDemoData = useCallback(async () => {
    const token = user?.token;
    if (!token) return;
    try {
      await hospitalApiService.resetDemoData();
      await loadBootstrap(token, true);
      showToast({
        type: 'success',
        title: 'Demo Data Reset',
        message: 'MySQL database restored to initial Indian hospital sample state.',
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Reset Failed', message: err.message });
    }
  }, [user, loadBootstrap, showToast]);

  return (
    <HospitalContext.Provider
      value={{
        ...activeData,
        loading,
        lastUpdated,
        registerPatient,
        addDepartment,
        updateDepartment,
        addDoctor,
        updateDoctor,
        addReceptionist,
        updateReceptionist,
        bookAppointment,
        cancelAppointment,
        generateToken,
        callNextPatient,
        startConsultation,
        completeConsultation,
        transitionTokenStatus,
        setTokenPriority,
        togglePauseQueue,
        refreshQueueTimestamp,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
}

export function useHospital() {
  const ctx = useContext(HospitalContext);
  if (!ctx) {
    throw new Error('useHospital must be used within HospitalProvider');
  }
  return ctx;
}
