import { createContext, useCallback, useContext, useState } from 'react';
import { hospitalApiService } from '../services/api/hospitalApiService';
import { ROLES, STORAGE_KEYS } from '../utils/constants';
import { readStorage, removeStorage, writeStorage } from '../utils/storageUtils';
import { useNotification } from './NotificationContext';

const DEMO_ACCOUNTS = [
  { role: ROLES.PATIENT, email: 'patient@hospital.com', label: 'Patient' },
  { role: ROLES.RECEPTIONIST, email: 'reception@hospital.com', label: 'Receptionist' },
  { role: ROLES.DOCTOR, email: 'doctor@hospital.com', label: 'Doctor' },
  { role: ROLES.ADMIN, email: 'admin@hospital.com', label: 'Hospital Admin' },
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStorage(STORAGE_KEYS.AUTH_USER, null));
  const { showToast, clearNotifications } = useNotification();

  const login = useCallback(
    async ({ email, password, rememberMe = false }) => {
      const cleanEmail = email.trim().toLowerCase();
      try {
        const res = await hospitalApiService.login({ email: cleanEmail, password });
        const authUser = { ...res.user, token: res.token };

        setUser(authUser);
        writeStorage(STORAGE_KEYS.AUTH_USER, authUser);
        if (rememberMe) {
          writeStorage(STORAGE_KEYS.REMEMBER_EMAIL, cleanEmail);
        } else {
          removeStorage(STORAGE_KEYS.REMEMBER_EMAIL);
        }

        showToast({
          type: 'success',
          title: `Welcome, ${authUser.name}`,
          message: `Signed in as ${authUser.role}.`,
        });
        return { success: true, user: authUser };
      } catch (err) {
        return { success: false, error: err.message || 'Invalid email or password.' };
      }
    },
    [showToast]
  );

  const quickDemoLogin = useCallback(
    async (role) => {
      const target = DEMO_ACCOUNTS.find((a) => a.role === role);
      if (!target) return { success: false, error: 'Unknown demo role.' };
      return login({ email: target.email, password: 'Demo@123', rememberMe: true });
    },
    [login]
  );

  const registerPatient = useCallback(
    async (payload) => {
      try {
        const res = await hospitalApiService.registerPatient({
          name: payload.name.trim(),
          email: payload.email.trim().toLowerCase(),
          phone: payload.phone.trim(),
          gender: payload.gender,
          dob: payload.dob,
          password: payload.password,
        });
        return { success: true, patient: res.user };
      } catch (err) {
        return { success: false, error: err.message || 'Registration failed.' };
      }
    },
    []
  );

  const updateProfile = useCallback(
    async (updates) => {
      try {
        const updatedUser = await hospitalApiService.updateProfile(updates);
        setUser((prev) => {
          if (!prev) return prev;
          const merged = { ...prev, ...updatedUser, token: prev.token };
          writeStorage(STORAGE_KEYS.AUTH_USER, merged);
          return merged;
        });
        showToast({
          type: 'success',
          title: 'Profile Updated',
          message: 'Your personal details have been saved.',
        });
        return { success: true, user: updatedUser };
      } catch (err) {
        showToast({
          type: 'error',
          title: 'Update Failed',
          message: err.message || 'Could not update profile.',
        });
        return { success: false, error: err.message };
      }
    },
    [showToast]
  );

  const updateCurrentUser = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      writeStorage(STORAGE_KEYS.AUTH_USER, updated);
      return updated;
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    removeStorage(STORAGE_KEYS.AUTH_USER);
    clearNotifications();
    showToast({
      type: 'info',
      title: 'Signed Out',
      message: 'You have been logged out safely.',
    });
  }, [clearNotifications, showToast]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user?.token),
        login,
        quickDemoLogin,
        registerPatient,
        updateProfile,
        updateCurrentUser,
        logout,
        demoAccounts: DEMO_ACCOUNTS,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
