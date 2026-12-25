import { AuthProvider } from './context/AuthContext';
import { BookingDraftProvider } from './context/BookingDraftContext';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <AuthProvider>
      <BookingDraftProvider>
        <AppRoutes />
      </BookingDraftProvider>
    </AuthProvider>
  );
}
