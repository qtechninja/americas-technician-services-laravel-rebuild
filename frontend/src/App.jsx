import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import AdminServicesPage from './pages/admin/AdminServicesPage';
import AdminLeadsPage from './pages/admin/AdminLeadsPage';
import AuditLogPage from './pages/admin/AuditLogPage';

export default function App() {
  return (
    <Routes>
      {/* Auth — no Layout wrapper (full-screen login) */}
      <Route path="/login" element={<LoginPage />} />

      {/* Public pages — wrapped in Layout */}
      <Route path="/" element={<Layout><HomePage /></Layout>} />
      <Route path="/services" element={<Layout><ServicesPage /></Layout>} />
      <Route path="/services/:slug" element={<Layout><ServiceDetailPage /></Layout>} />
      <Route path="/contact" element={<Layout><ContactPage /></Layout>} />

      {/* Admin pages — AdminLayout handles auth guard + sub-nav */}
      <Route path="/admin" element={<Layout><DashboardPage /></Layout>} />
      <Route path="/admin/services" element={<Layout><AdminServicesPage /></Layout>} />
      <Route path="/admin/leads" element={<Layout><AdminLeadsPage /></Layout>} />
      <Route path="/admin/audit" element={<Layout><AuditLogPage /></Layout>} />
    </Routes>
  );
}
