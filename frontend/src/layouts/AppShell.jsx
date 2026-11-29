import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Award,
  FileText,
  CheckSquare,
  FolderLock,
  KeyRound,
  FileCheck2,
  GitPullRequestDraft,
  CreditCard,
  LogOut,
  Menu,
  X,
  Shield,
  ChevronRight,
  ExternalLink,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AppShell() {
  const { user, logout, loginAsDemo } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAgency = user?.role === 'agency';

  const agencyLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/capability-passport', label: 'Capability Passport', icon: Award },
    { to: '/proposals', label: 'Proposals', icon: FileText },
    { to: '/completeness-checker', label: 'Completeness AI', icon: CheckSquare },
    { to: '/deal-rooms', label: 'Deal Rooms', icon: FolderLock },
    { to: '/otp-verification', label: 'OTP Verification', icon: KeyRound },
    { to: '/contract-verification', label: 'Contract Verify', icon: FileCheck2 },
    { to: '/change-requests', label: 'Change Requests', icon: GitPullRequestDraft },
    { to: '/subscription', label: 'Subscription', icon: CreditCard },
  ];

  const clientLinks = [
    { to: '/client', label: 'Client Portal', icon: LayoutDashboard },
    { to: '/deal-rooms', label: 'Deal Rooms', icon: FolderLock },
    { to: '/change-requests', label: 'Change Requests', icon: GitPullRequestDraft },
    { to: '/otp-verification', label: 'OTP Verification', icon: KeyRound },
    { to: '/contract-verification', label: 'Contract Verify', icon: FileCheck2 },
  ];

  const navLinks = isAgency ? agencyLinks : clientLinks;

  const handleRoleSwitch = async (targetRole) => {
    try {
      await loginAsDemo(targetRole);
      showToast(`Switched view to ${targetRole === 'agency' ? 'Agency Workspace' : 'Client Portal'}`, 'info');
      navigate(targetRole === 'agency' ? '/dashboard' : '/client');
    } catch (e) {
      showToast('Could not switch account role', 'error');
    }
  };

  const handleLogout = () => {
    logout();
    showToast('Signed out of DEALFORGE session.', 'info');
    navigate('/login');
  };

  // Determine if header should hide custom title (on Dashboard & Proposals)
  const isDashboardOrProposals =
    location.pathname === '/dashboard' ||
    location.pathname === '/proposals' ||
    location.pathname === '/client';

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col md:flex-row font-sans text-slate-900">
      {/* Mobile Header Bar */}
      <div className="md:hidden h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between z-40">
        <Link to="/" className="text-base font-bold tracking-tight text-slate-900">
          DEALFORGE
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Backdrop for mobile drawer */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="md:hidden fixed inset-0 bg-slate-900/40 z-40 backdrop-blur-xs"
        />
      )}

      {/* White Sticky Sidebar (Never Dark) */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between z-50 transition-transform duration-200 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-100">
            <Link to="/" className="text-lg font-bold tracking-tight text-slate-900">
              DEALFORGE
            </Link>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 uppercase">
              v1.0
            </span>
          </div>

          {/* Role Header Indicator */}
          <div className="px-6 pt-5 pb-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
              {isAgency ? 'AGENCY WORKSPACE' : 'CLIENT WORKSPACE'}
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`
                  }
                >
                  <Icon size={16} />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Profile & Role Switcher at Bottom */}
        <div className="p-3 border-t border-slate-100 space-y-2">
          {/* Quick Role Switcher Button */}
          <button
            type="button"
            onClick={() => handleRoleSwitch(isAgency ? 'client' : 'agency')}
            className="w-full flex items-center justify-between px-3 py-1.5 rounded-md text-[11px] font-medium bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
          >
            <span>Switch to {isAgency ? 'Client Portal' : 'Agency View'}</span>
            <ChevronRight size={13} className="text-slate-400" />
          </button>

          {/* User Profile Info */}
          <div className="flex items-center justify-between px-3 py-2 rounded-md bg-white border border-slate-100">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {user?.name ? user.name[0].toUpperCase() : 'U'}
              </div>
              <div className="truncate">
                <div className="text-xs font-bold text-slate-900 truncate leading-tight">
                  {user?.name || 'Authorized Member'}
                </div>
                <div className="text-[10px] text-slate-500 truncate">
                  {user?.company || (isAgency ? 'Agency Partner' : 'Client Organization')}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="p-1 text-slate-400 hover:text-red-700 transition-colors shrink-0"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (h-16 bg-white/95 border-b border-slate-200) */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between">
          {/* Left Zone */}
          <div className="flex items-center gap-3">
            {isDashboardOrProposals ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-medium">
                <Shield size={13} className="text-teal-700" />
                <span>{isAgency ? 'Agency Partner Environment' : 'Client Organization Portal'}</span>
              </div>
            ) : (
              <div>
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                  DEALFORGE
                </span>
              </div>
            )}
          </div>

          {/* Right Zone: Segmented Role Toggle + User */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Segmented View Toggle Buttons */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => isAgency ? null : handleRoleSwitch('agency')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  isAgency
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Agency View
              </button>
              <button
                type="button"
                onClick={() => !isAgency ? null : handleRoleSwitch('client')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  !isAgency
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Client View
              </button>
            </div>

            {/* User Initial Circle & Name */}
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-7 h-7 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs font-bold">
                {user?.name ? user.name[0].toUpperCase() : 'U'}
              </div>
              <span className="text-xs font-medium text-slate-800">
                {user?.name || 'Account'}
              </span>
            </div>
          </div>
        </header>

        {/* Page Content Body */}
        <main className="flex-1 p-6 sm:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
