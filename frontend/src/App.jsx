import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import AppShell from './layouts/AppShell';

// Public Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';

// Workspace Modules
import AgencyDashboard from './pages/AgencyDashboard';
import CapabilityPassport from './pages/CapabilityPassport';
import ProposalList from './pages/ProposalList';
import CompletenessChecker from './pages/CompletenessChecker';
import DealRooms from './pages/DealRooms';
import OtpVerification from './pages/OtpVerification';
import ContractVerification from './pages/ContractVerification';
import ChangeRequests from './pages/ChangeRequests';
import ClientPortal from './pages/ClientPortal';
import Subscriptions from './pages/Subscriptions';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
          {/* Public Landing Pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/home" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Authenticated Workspace Shell */}
          <Route element={<AppShell />}>
            {/* Agency Routes */}
            <Route path="/dashboard" element={<AgencyDashboard />} />
            <Route path="/capability-passport" element={<CapabilityPassport />} />
            <Route path="/proposals" element={<ProposalList />} />
            <Route path="/completeness-checker" element={<CompletenessChecker />} />
            <Route path="/deal-rooms" element={<DealRooms />} />
            <Route path="/otp-verification" element={<OtpVerification />} />
            <Route path="/contract-verification" element={<ContractVerification />} />
            <Route path="/change-requests" element={<ChangeRequests />} />
            <Route path="/subscription" element={<Subscriptions />} />

            {/* Client Portal Route */}
            <Route path="/client" element={<ClientPortal />} />

            {/* Legacy Aliases for Seamless Backward Compatibility */}
            <Route path="/agency" element={<Navigate to="/dashboard" replace />} />
            <Route path="/agency/dashboard" element={<Navigate to="/dashboard" replace />} />
            <Route path="/agency/capabilities" element={<Navigate to="/capability-passport" replace />} />
            <Route path="/agency/proposals" element={<Navigate to="/proposals" replace />} />
            <Route path="/agency/proposals/new" element={<Navigate to="/proposals?new=1" replace />} />
            <Route path="/agency/completeness" element={<Navigate to="/completeness-checker" replace />} />
            <Route path="/agency/deal-rooms" element={<Navigate to="/deal-rooms" replace />} />
            <Route path="/agency/contracts" element={<Navigate to="/contract-verification" replace />} />
            <Route path="/agency/change-requests" element={<Navigate to="/change-requests" replace />} />
            <Route path="/agency/subscription" element={<Navigate to="/subscription" replace />} />
            <Route path="/client/dashboard" element={<Navigate to="/client" replace />} />
            <Route path="/client/proposals" element={<Navigate to="/client" replace />} />
            <Route path="/client/deal-rooms" element={<Navigate to="/deal-rooms" replace />} />
            <Route path="/client/contracts" element={<Navigate to="/contract-verification" replace />} />
            <Route path="/client/change-requests" element={<Navigate to="/change-requests" replace />} />
          </Route>

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}
