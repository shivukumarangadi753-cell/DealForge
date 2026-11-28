import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckCircle2,
  FolderLock,
  GitPullRequestDraft,
  Clock,
  ArrowRight,
  Shield,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function ClientDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await api.getClientDashboard();
        if (res.success && res.data) {
          setDashboardData(res.data);
        }
      } catch (err) {
        showToast('Failed to load client dashboard', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSkeleton rows={5} height="40px" />;
  }

  const { summary, pendingProposals = [], activeProjects = [], recentUpdates = [] } = dashboardData || {};

  return (
    <div>
      {/* Welcome Banner */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)', marginBottom: '0.25rem' }}>
          Client Project Portal
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          Welcome back, <strong>{user?.name}</strong>. Review proposals, access active project Deal Rooms, and manage requirements.
        </p>
      </div>

      {/* Simplified Metrics */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        <div className="card">
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
            Active Projects
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)' }}>
            {summary?.activeProjectsCount || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--status-success)', marginTop: '0.25rem', fontWeight: 600 }}>
            Under active delivery
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
            Proposals to Review
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: summary?.pendingApprovalsCount > 0 ? 'var(--status-warning)' : 'var(--deep-navy)' }}>
            {summary?.pendingApprovalsCount || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Awaiting your approval
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
            Open Change Requests
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)' }}>
            {summary?.openChangeRequestsCount || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Requirements under review
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
            Active Deal Rooms
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary-blue)' }}>
            {summary?.activeDealRoomsCount || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Secure project workspaces
          </div>
        </div>
      </div>

      {/* Action Required: Pending Proposals */}
      {pendingProposals.length > 0 && (
        <div className="card" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--status-warning)' }}>
          <div className="card-header">
            <div>
              <h3 className="card-title">Action Required: Proposals Awaiting Your Review</h3>
              <p className="card-subtitle">Review scope deliverables, pricing milestones, and authorize agreement</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {pendingProposals.map(p => (
              <div
                key={p.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1rem',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-surface)'
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>
                    {p.project_title}
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.125rem' }}>
                    Prepared by: <strong>{p.agencyName}</strong> • Total Fixed Fee: <strong>${Number(p.price).toLocaleString()}</strong>
                  </div>
                </div>

                <Link to={`/client/proposals/${p.id}`} className="btn btn-primary">
                  Review & Authorize <ArrowRight size={16} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Projects & Recent Updates */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">My Projects</h3>
            <Link to="/client/deal-rooms" className="btn btn-sm btn-outline-primary">
              Deal Rooms <ArrowRight size={14} />
            </Link>
          </div>

          {activeProjects.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No active projects yet. Accepted proposals will appear here.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {activeProjects.map(proj => (
                <div
                  key={proj.id}
                  style={{
                    padding: '0.875rem 1rem',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{proj.project_title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Partner: {proj.agencyName} • ${Number(proj.price).toLocaleString()}
                    </div>
                  </div>

                  <Link to="/client/deal-rooms" className="btn btn-sm btn-secondary">
                    Open Room
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Project Updates</h3>
            <span className="badge badge-neutral">Live Updates</span>
          </div>

          {recentUpdates.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No recent updates.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentUpdates.slice(0, 4).map((up, i) => (
                <div key={i} style={{ padding: '0.625rem 0.875rem', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.8125rem' }}>
                  <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{up.description}</div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    {new Date(up.created_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
