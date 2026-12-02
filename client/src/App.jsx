import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import CookieBanner from './components/CookieBanner';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import MembersPage from './pages/admin/MembersPage';
import GalleryManagerPage from './pages/admin/GalleryManagerPage';
import QREnrollPage from './pages/QREnrollPage';
import LegalPage from './pages/LegalPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/scan-join" element={<QREnrollPage />} />
        <Route path="/enroll" element={<QREnrollPage />} />
        <Route path="/privacy-policy" element={<LegalPage defaultTab="privacy" />} />
        <Route path="/terms" element={<LegalPage defaultTab="terms" />} />

        {/* Admin routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="admin">
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/members"
          element={
            <ProtectedRoute role="admin">
              <MembersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/gallery"
          element={
            <ProtectedRoute role="admin">
              <GalleryManagerPage />
            </ProtectedRoute>
          }
        />

        {/* Custom 404 Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Footer />
      <CookieBanner />
    </>
  );
}
