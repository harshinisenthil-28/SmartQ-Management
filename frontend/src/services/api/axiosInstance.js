import axios from 'axios';
import { STORAGE_KEYS } from '../../utils/constants';
import { readStorage } from '../../utils/storageUtils';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const authUser = readStorage(STORAGE_KEYS.AUTH_USER, null);
    if (authUser?.token) {
      config.headers.Authorization = `Bearer ${authUser.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Unexpected network error';
    return Promise.reject(new Error(message));
  }
);

export default axiosInstance;
