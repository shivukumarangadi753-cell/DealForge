import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import AgencyDashboard from './pages/AgencyDashboard';
import CapabilityPassport from './pages/CapabilityPassport';
import ProposalList from './pages/ProposalList';
import ProposalBuilder from './pages/ProposalBuilder';
import ProposalDetail from './pages/ProposalDetail';
import CompletenessChecker from './pages/CompletenessChecker';
import DealRooms from './pages/DealRooms';
import DealRoomDetail from './pages/DealRoomDetail';
import ContractVerification from './pages/ContractVerification';
import ChangeRequests from './pages/ChangeRequests';
import Subscriptions from './pages/Subscriptions';
import Settings from './pages/Settings';
import ClientDashboard from './pages/ClientDashboard';
import ClientProposals from './pages/ClientProposals';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Agency Protected Workspace Routes */}
          <Route path="/agency" element={<DashboardLayout expectedRole="agency" />}>
            <Route index element={<Navigate to="/agency/dashboard" replace />} />
            <Route path="dashboard" element={<AgencyDashboard />} />
            <Route path="capabilities" element={<CapabilityPassport />} />
            <Route path="proposals" element={<ProposalList />} />
            <Route path="proposals/new" element={<ProposalBuilder />} />
            <Route path="proposals/:id" element={<ProposalDetail />} />
            <Route path="completeness" element={<CompletenessChecker />} />
            <Route path="deal-rooms" element={<DealRooms />} />
            <Route path="deal-rooms/:id" element={<DealRoomDetail />} />
            <Route path="contracts" element={<ContractVerification />} />
            <Route path="change-requests" element={<ChangeRequests />} />
            <Route path="subscription" element={<Subscriptions />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Client Protected Portal Routes */}
          <Route path="/client" element={<DashboardLayout expectedRole="client" />}>
            <Route index element={<Navigate to="/client/dashboard" replace />} />
            <Route path="dashboard" element={<ClientDashboard />} />
            <Route path="proposals" element={<ClientProposals />} />
            <Route path="proposals/:id" element={<ProposalDetail />} />
            <Route path="deal-rooms" element={<DealRooms />} />
            <Route path="deal-rooms/:id" element={<DealRoomDetail />} />
            <Route path="contracts" element={<ContractVerification />} />
            <Route path="change-requests" element={<ChangeRequests />} />
            <Route path="subscription" element={<Subscriptions />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Fallback Catch-All */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}
