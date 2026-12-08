import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { HospitalProvider } from './context/HospitalContext';
import { NotificationProvider } from './context/NotificationContext';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <AuthProvider>
          <HospitalProvider>
            <AppRoutes />
          </HospitalProvider>
        </AuthProvider>
      </NotificationProvider>
    </BrowserRouter>
  );
}
