import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import BookAppointmentPage from './pages/BookAppointmentPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'));

function App() {
  return (
    <>
      <NavBar />
      <main className="page-shell">
        <Suspense fallback={<div className="loading" role="status">Loading doctor tools…</div>}>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route
              path="/book"
              element={
                <ProtectedRoute requiredRole="patient">
                  <BookAppointmentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-appointments"
              element={
                <ProtectedRoute requiredRole="patient">
                  <MyAppointmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor"
              element={
                <ProtectedRoute requiredRole="doctor">
                  <DoctorPanel />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<p className="notice">Page not found.</p>} />
          </Routes>
        </Suspense>
      </main>
    </>
  );
}

export default App;
