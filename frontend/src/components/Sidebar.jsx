import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Award,
  FileText,
  CheckSquare,
  FolderLock,
  FileCheck2,
  GitPullRequestDraft,
  CreditCard,
  Settings,
  ChevronLeft,
  ChevronRight,
  Shield,
  Briefcase
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ collapsed, setCollapsed }) {
  const { user } = useAuth();
  const isAgency = user?.role === 'agency';

  const agencyLinks = [
    { to: '/agency/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/agency/capabilities', label: 'Capability Passport', icon: Award },
    { to: '/agency/proposals', label: 'Proposals', icon: FileText },
    { to: '/agency/completeness', label: 'Completeness AI', icon: CheckSquare },
    { to: '/agency/deal-rooms', label: 'Deal Rooms', icon: FolderLock },
    { to: '/agency/contracts', label: 'Contract Verify', icon: FileCheck2 },
    { to: '/agency/change-requests', label: 'Change Requests', icon: GitPullRequestDraft },
    { to: '/agency/subscription', label: 'Subscription', icon: CreditCard },
    { to: '/agency/settings', label: 'Settings', icon: Settings },
  ];

  const clientLinks = [
    { to: '/client/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/client/proposals', label: 'My Proposals', icon: FileText },
    { to: '/client/deal-rooms', label: 'Deal Rooms', icon: FolderLock },
    { to: '/client/contracts', label: 'Contract Verify', icon: FileCheck2 },
    { to: '/client/change-requests', label: 'Change Requests', icon: GitPullRequestDraft },
    { to: '/client/subscription', label: 'Plans & Limits', icon: CreditCard },
    { to: '/client/settings', label: 'Settings', icon: Settings },
  ];

  const links = isAgency ? agencyLinks : clientLinks;

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        {!collapsed && (
          <div className="sidebar-brand">
            <div className="brand-icon">
              <Shield size={18} />
            </div>
            <span>DEALFORGE</span>
          </div>
        )}
        {collapsed && (
          <div className="brand-icon" style={{ margin: '0 auto' }}>
            <Shield size={18} />
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{ color: '#94A3B8', display: 'flex', alignItems: 'center', padding: '0.25rem' }}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {!collapsed && (
        <div style={{ padding: '0.875rem 1rem 0.25rem' }}>
          <span style={{
            fontSize: '0.6875rem',
            fontWeight: 700,
            color: '#64748B',
            textTransform: 'uppercase',
            letterSpacing: '0.06em'
          }}>
            {isAgency ? 'Agency Workspace' : 'Client Portal'}
          </span>
        </div>
      )}

      <nav className="sidebar-nav">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              title={collapsed ? link.label : undefined}
            >
              <Icon size={18} style={{ flexShrink: 0 }} />
              {!collapsed && <span>{link.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Role Indicator Footer */}
      {!collapsed && (
        <div style={{
          padding: '1rem',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: isAgency ? 'var(--primary-blue)' : 'var(--teal-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.8125rem',
            color: '#FFFFFF'
          }}>
            {user?.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#F8FAFC', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.name || 'User'}
            </div>
            <div style={{ fontSize: '0.6875rem', color: '#94A3B8', textTransform: 'capitalize' }}>
              {user?.role || 'Member'} Account
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
