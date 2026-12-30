import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './components/ui';
import { ProtectedRoute } from './components/routing/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { OurSparePartsPage } from './pages/OurSparePartsPage';
import { ActivateAccountPage } from './pages/ActivateAccountPage';
import { TechnicianRegisterPage } from './pages/TechnicianRegisterPage';
import { TechnicianVerificationPage } from './pages/TechnicianVerificationPage';
import { TechnicianDashboardPage } from './pages/TechnicianDashboardPage';
import { TechnicianRequestsPage } from './pages/TechnicianRequestsPage';
import { TechnicianQuotationsPage } from './pages/TechnicianQuotationsPage';
import { TechnicianOrdersPage } from './pages/TechnicianOrdersPage';
import { TechnicianOrderDetailPage } from './pages/TechnicianOrderDetailPage';
import { TechnicianDisputesPage } from './pages/TechnicianDisputesPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminManageHubPage } from './pages/AdminManageHubPage';
import { AdminTechniciansPage } from './pages/AdminTechniciansPage';
import { AdminTechnicianDetailPage } from './pages/AdminTechnicianDetailPage';
import { AdminVendorsPage } from './pages/AdminVendorsPage';
import { AdminSupplierDetailPage } from './pages/AdminSupplierDetailPage';
import { AdminCataloguePage } from './pages/AdminCataloguePage';
import { AdminCategoriesPage } from './pages/AdminCategoriesPage';
import { SpherePartsPage } from './pages/SpherePartsPage';
import { VendorRegisterPage } from './pages/VendorRegisterPage';
import { AdminInventoryPage } from './pages/AdminInventoryPage';
import { AdminStockManagementPage } from './pages/AdminStockManagementPage';
import { AdminRequestsPage } from './pages/AdminRequestsPage';
import { AdminQuotationsPage } from './pages/AdminQuotationsPage';
import { AdminProcurementPage } from './pages/AdminProcurementPage';
import { AdminOrdersPage } from './pages/AdminOrdersPage';
import { AdminOrderDetailPage } from './pages/AdminOrderDetailPage';
import { AdminPaymentsPage } from './pages/AdminPaymentsPage';
import { AdminInvoicesPage } from './pages/AdminInvoicesPage';
import { AdminFulfilmentPage } from './pages/AdminFulfilmentPage';
import { AdminDisputesPage } from './pages/AdminDisputesPage';
import { AdminReportsPage } from './pages/AdminReportsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ChatPage } from './pages/ChatPage';
import { TechnicianCataloguePage } from './pages/TechnicianCataloguePage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <ThemeProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/our-spare-parts" element={<OurSparePartsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/activate-account" element={<ActivateAccountPage />} />
            <Route path="/register" element={<TechnicianRegisterPage />} />
            <Route path="/vendor-register" element={<VendorRegisterPage />} />
            <Route path="/supplier-register" element={<VendorRegisterPage />} />

            {/* Super Admin routes */}
            <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="/admin/manage" element={<AdminManageHubPage />} />
              <Route path="/admin/reports" element={<AdminReportsPage />} />
              <Route path="/admin/technicians" element={<AdminTechniciansPage />} />
              <Route
                path="/admin/technician-verifications"
                element={
                  <AdminTechniciansPage
                    defaultFilter="PENDING_QUEUE"
                    title="Technician Verification Queue"
                    description="Pending, under-review, and resubmitted technician applications awaiting Super Admin decision."
                  />
                }
              />
              <Route path="/admin/technicians/:id" element={<AdminTechnicianDetailPage />} />

              {/* Supplier routes (plus legacy /vendor aliases) */}
              <Route path="/admin/suppliers" element={<AdminVendorsPage title="Supplier Management" />} />
              <Route path="/admin/suppliers/:id" element={<AdminSupplierDetailPage />} />
              <Route path="/admin/supplier-verifications" element={<AdminVendorsPage defaultStatus="PENDING" title="Supplier Verification" />} />
              <Route path="/admin/vendors" element={<Navigate to="/admin/suppliers" replace />} />
              <Route path="/admin/vendors/:id" element={<AdminSupplierDetailPage />} />
              <Route path="/admin/vendor-verifications" element={<Navigate to="/admin/supplier-verifications" replace />} />

              <Route path="/admin/parts" element={<SpherePartsPage />} />
              <Route path="/admin/sphere-parts" element={<SpherePartsPage />} />
              <Route path="/admin/our-spare-parts" element={<Navigate to="/our-spare-parts" replace />} />
              <Route path="/admin/categories" element={<AdminCategoriesPage />} />
              <Route path="/admin/subcategories" element={<Navigate to="/admin/categories" replace />} />
              <Route path="/admin/vehicle-brands" element={<AdminCataloguePage defaultTab="brands" />} />
              <Route path="/admin/vehicle-models" element={<AdminCataloguePage defaultTab="models" />} />
              <Route path="/admin/vehicle-variants" element={<AdminCataloguePage defaultTab="variants" />} />
              <Route path="/admin/compatibilities" element={<AdminCataloguePage defaultTab="compatibilities" />} />

              <Route path="/admin/stock" element={<AdminStockManagementPage />} />
              <Route path="/admin/warehouse-inventory" element={<AdminStockManagementPage />} />
              <Route path="/admin/supplier-stock" element={<Navigate to="/admin/stock?tab=supplier" replace />} />
              <Route path="/admin/vendor-stock" element={<Navigate to="/admin/stock?tab=supplier" replace />} />
              <Route path="/admin/inventory-legacy" element={<AdminInventoryPage mode="warehouse" />} />

              <Route path="/admin/parts-requests" element={<AdminRequestsPage />} />
              <Route path="/admin/quotations" element={<AdminQuotationsPage />} />
              <Route path="/admin/orders" element={<AdminOrdersPage />} />
              <Route path="/admin/orders/:id" element={<AdminOrderDetailPage />} />
              <Route path="/admin/procurement" element={<AdminProcurementPage />} />
              <Route path="/admin/supplier-purchases" element={<AdminProcurementPage title="Supplier Purchases" />} />
              <Route path="/admin/vendor-purchases" element={<Navigate to="/admin/supplier-purchases" replace />} />

              {/* Unified Invoices & kept backend payment route */}
              <Route path="/admin/invoices" element={<AdminInvoicesPage invoiceType="ALL" />} />
              <Route path="/admin/proforma-invoices" element={<AdminInvoicesPage invoiceType="PROFORMA" />} />
              <Route path="/admin/final-invoices" element={<AdminInvoicesPage invoiceType="FINAL" />} />
              <Route path="/admin/payments" element={<AdminPaymentsPage />} />

              <Route path="/admin/packing-evidence" element={<AdminFulfilmentPage mode="packing" />} />
              <Route path="/admin/shipments" element={<AdminFulfilmentPage mode="shipments" />} />
              <Route path="/admin/delivery-evidence" element={<AdminFulfilmentPage mode="delivery" />} />
              <Route path="/admin/disputes" element={<AdminDisputesPage />} />

              <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
              <Route path="/admin/notifications" element={<NotificationsPage />} />
              <Route path="/admin/chat/direct" element={<ChatPage mode="DIRECT" />} />
              <Route path="/admin/chat/group" element={<ChatPage mode="GROUP" />} />
              <Route path="/admin/profile" element={<ProfilePage />} />
              <Route path="/admin/settings" element={<SettingsPage />} />
            </Route>

            {/* Technician routes */}
            <Route element={<ProtectedRoute allowedRoles={['TECHNICIAN']} />}>
              <Route path="/technician/dashboard" element={<TechnicianDashboardPage />} />
              <Route path="/technician/our-spare-parts" element={<Navigate to="/our-spare-parts" replace />} />
              <Route path="/technician/catalogue" element={<TechnicianCataloguePage />} />
              <Route path="/technician/profile" element={<ProfilePage />} />
              <Route path="/technician/verification" element={<TechnicianVerificationPage />} />
              <Route path="/technician/parts-requests" element={<TechnicianRequestsPage />} />
              <Route path="/technician/quotations" element={<TechnicianQuotationsPage />} />
              <Route path="/technician/orders" element={<TechnicianOrdersPage />} />
              <Route path="/technician/orders/:id" element={<TechnicianOrderDetailPage />} />
              <Route path="/technician/payments" element={<TechnicianOrdersPage title="Invoices & Offline Payments" />} />
              <Route path="/technician/invoices" element={<TechnicianOrdersPage title="Invoices & PDFs" />} />
              <Route path="/technician/deliveries" element={<TechnicianOrdersPage title="Deliveries & Unboxing" />} />
              <Route path="/technician/disputes" element={<TechnicianDisputesPage />} />
              <Route path="/technician/notifications" element={<NotificationsPage />} />
              <Route path="/technician/chat/direct" element={<ChatPage mode="DIRECT" />} />
              <Route path="/technician/chat/group" element={<ChatPage mode="GROUP" />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
        </ThemeProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
