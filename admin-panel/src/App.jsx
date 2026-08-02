import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/LoginPage";

// ADMIN PAGES
import Dashboard from "./pages/Dashboard";
import Orders from "./pages/Orders";
import Customers from "./pages/Customers";
import Reports from "./pages/Reports";
import Vendors from "./pages/Vendors";
import VendorApproval from "./pages/VendorApproval";
import VendorDetails from "./pages/vendor-details";
import AdminPayouts from "./pages/AdminPayout";
import Packages from "./pages/Packages";
import AppSettings from "./pages/AppSettings";
// VENDOR PAGES
import VendorDashboard from "./pages/VendorDashboard";
import VendorOrders from "./pages/VendorOrders";
import VendorEarnings from "./pages/VendorEarnings";
import VendorPayouts from "./pages/VendorPayout";
import Support from "./pages/Support";

// LAYOUT + AUTH
import MainLayout from "./layout/MainLayout";
import ProtectedRoute from "./ProtectedRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* DEFAULT → LOGIN */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* LOGIN */}
        <Route path="/login" element={<LoginPage />} />

        {/* ================= ADMIN ================= */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />

          <Route path="orders" element={<Orders />} />
          <Route path="customers" element={<Customers />} />
          <Route path="packages" element={<Packages />} />
          <Route path="vendor-approvals" element={<VendorApproval />} />
          <Route path="vendors" element={<Vendors />} />
          <Route path="vendor-details/:id" element={<VendorDetails />} />
          <Route path="reports" element={<Reports />} />
          <Route path="payouts" element={<AdminPayouts />} />
<Route path="settings" element={<AppSettings />} />     
   </Route>

        {/* ================= VENDOR ================= */}
        <Route
          path="/vendor"
          element={
            <ProtectedRoute role="vendor">
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<VendorDashboard />} />
          <Route path="orders" element={<VendorOrders />} />
          <Route path="earnings" element={<VendorEarnings />} />
          <Route path="payouts" element={<VendorPayouts />} />
          <Route path="support" element={<Support />} />
        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/login" />} />

      </Routes>
    </BrowserRouter>
  );
}