import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/ui';
import { ProtectedRoute } from './components/routing/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { TechnicianRegisterPage } from './pages/TechnicianRegisterPage';
import { TechnicianVerificationPage } from './pages/TechnicianVerificationPage';
import { TechnicianDashboardPage } from './pages/TechnicianDashboardPage';
import { TechnicianRequestsPage } from './pages/TechnicianRequestsPage';
import { TechnicianQuotationsPage } from './pages/TechnicianQuotationsPage';
import { TechnicianOrdersPage } from './pages/TechnicianOrdersPage';
import { TechnicianDisputesPage } from './pages/TechnicianDisputesPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminTechniciansPage } from './pages/AdminTechniciansPage';
import { AdminTechnicianDetailPage } from './pages/AdminTechnicianDetailPage';
import { AdminVendorsPage } from './pages/AdminVendorsPage';
import { AdminCataloguePage } from './pages/AdminCataloguePage';
import { AdminInventoryPage } from './pages/AdminInventoryPage';
import { AdminRequestsPage } from './pages/AdminRequestsPage';
import { AdminQuotationsPage } from './pages/AdminQuotationsPage';
import { AdminProcurementPage } from './pages/AdminProcurementPage';
import { AdminOrdersPage } from './pages/AdminOrdersPage';
import { AdminPaymentsPage } from './pages/AdminPaymentsPage';
import { AdminInvoicesPage } from './pages/AdminInvoicesPage';
import { AdminFulfilmentPage } from './pages/AdminFulfilmentPage';
import { AdminDisputesPage } from './pages/AdminDisputesPage';
import { AdminReportsPage } from './pages/AdminReportsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { SettingsPage } from './pages/SettingsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { DesignSystemPage } from './pages/DesignSystemPage';
import { ProfilePage } from './pages/ProfilePage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<TechnicianRegisterPage />} />

            {/* Shared authenticated routes */}
            <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'TECHNICIAN']} />}>
              <Route path="/notifications" element={<NotificationsPage />} />
            </Route>

            {/* Super Admin routes — ALL 28 modules live */}
            <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="/admin/reports" element={<AdminReportsPage />} />
              <Route path="/admin/technicians" element={<AdminTechniciansPage />} />
              <Route
                path="/admin/technician-verifications"
                element={
                  <AdminTechniciansPage
                    defaultFilter="PENDING_QUEUE"
                    title="Technician Verification Queue"
                    description="Pending, under-review, and resubmitted technician dossiers awaiting Super Admin decision."
                  />
                }
              />
              <Route path="/admin/technicians/:id" element={<AdminTechnicianDetailPage />} />

              <Route path="/admin/vendors" element={<AdminVendorsPage />} />
              <Route path="/admin/vendor-verifications" element={<AdminVendorsPage defaultStatus="UNDER_REVIEW" title="Vendor Physical Verification" />} />

              <Route path="/admin/parts" element={<AdminCataloguePage defaultTab="parts" />} />
              <Route path="/admin/vehicle-brands" element={<AdminCataloguePage defaultTab="brands" />} />
              <Route path="/admin/vehicle-models" element={<AdminCataloguePage defaultTab="models" />} />
              <Route path="/admin/vehicle-variants" element={<AdminCataloguePage defaultTab="variants" />} />
              <Route path="/admin/compatibilities" element={<AdminCataloguePage defaultTab="compatibilities" />} />

              <Route path="/admin/warehouse-inventory" element={<AdminInventoryPage mode="warehouse" />} />
              <Route path="/admin/vendor-stock" element={<AdminInventoryPage mode="vendor" />} />

              <Route path="/admin/parts-requests" element={<AdminRequestsPage />} />
              <Route path="/admin/quotations" element={<AdminQuotationsPage />} />
              <Route path="/admin/orders" element={<AdminOrdersPage />} />
              <Route path="/admin/procurement" element={<AdminProcurementPage />} />
              <Route path="/admin/vendor-purchases" element={<AdminProcurementPage title="Vendor Purchases" />} />

              <Route path="/admin/payments" element={<AdminPaymentsPage />} />
              <Route path="/admin/proforma-invoices" element={<AdminInvoicesPage invoiceType="PROFORMA" />} />
              <Route path="/admin/final-invoices" element={<AdminInvoicesPage invoiceType="FINAL" />} />

              <Route path="/admin/packing-evidence" element={<AdminFulfilmentPage mode="packing" />} />
              <Route path="/admin/shipments" element={<AdminFulfilmentPage mode="shipments" />} />
              <Route path="/admin/delivery-evidence" element={<AdminFulfilmentPage mode="delivery" />} />
              <Route path="/admin/disputes" element={<AdminDisputesPage />} />

              <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
              <Route path="/admin/profile" element={<ProfilePage />} />
              <Route path="/admin/settings" element={<SettingsPage />} />
              <Route path="/admin/design-system" element={<DesignSystemPage />} />
            </Route>

            {/* Technician routes */}
            <Route element={<ProtectedRoute allowedRoles={['TECHNICIAN']} />}>
              <Route path="/technician/dashboard" element={<TechnicianDashboardPage />} />
              <Route path="/technician/profile" element={<ProfilePage />} />
              <Route path="/technician/verification" element={<TechnicianVerificationPage />} />
              <Route path="/technician/parts-requests" element={<TechnicianRequestsPage />} />
              <Route path="/technician/quotations" element={<TechnicianQuotationsPage />} />
              <Route path="/technician/orders" element={<TechnicianOrdersPage />} />
              <Route path="/technician/payments" element={<TechnicianOrdersPage title="Invoices & Offline Payments" />} />
              <Route path="/technician/deliveries" element={<TechnicianOrdersPage title="Deliveries & Unboxing" />} />
              <Route path="/technician/disputes" element={<TechnicianDisputesPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
