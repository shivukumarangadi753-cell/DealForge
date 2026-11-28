import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckCircle2,
  Clock,
  FolderLock,
  GitPullRequestDraft,
  Sparkles,
  ArrowRight,
  Plus,
  Award,
  Shield,
  FileCheck2,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function AgencyDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [proposals, setProposals] = useState([]);
  const [dealRooms, setDealRooms] = useState([]);
  const [changeRequests, setChangeRequests] = useState([]);
  const [passport, setPassport] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [propsRes, roomsRes, crRes, passRes, notifRes] = await Promise.allSettled([
          api.getProposals(),
          api.getDealRooms(),
          api.getChangeRequests(),
          api.getMyPassport(),
          api.getNotifications(),
        ]);

        if (propsRes.status === 'fulfilled' && propsRes.value.success) {
          setProposals(propsRes.value.data.proposals || []);
        }
        if (roomsRes.status === 'fulfilled' && roomsRes.value.success) {
          setDealRooms(roomsRes.value.data.dealRooms || []);
        }
        if (crRes.status === 'fulfilled' && crRes.value.success) {
          setChangeRequests(crRes.value.data.changeRequests || []);
        }
        if (passRes.status === 'fulfilled' && passRes.value.success) {
          setPassport(passRes.value.data);
        }
        if (notifRes.status === 'fulfilled' && notifRes.value.success) {
          setNotifications(notifRes.value.data.notifications || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return <LoadingSkeleton rows={6} height="36px" />;
  }

  const acceptedCount = proposals.filter(p => p.status === 'accepted').length;
  const pendingCount = proposals.filter(p => ['sent', 'under_review', 'draft'].includes(p.status)).length;
  const pendingCRs = changeRequests.filter(cr => cr.agency_decision === 'pending');
  const passportScore = passport?.completionScore || 85;

  return (
    <div>
      {/* Welcome Banner & Quick Action Buttons */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)', marginBottom: '0.25rem' }}>
            Agency Command Center
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            Welcome back, <strong>{user?.name}</strong>. Here is your current B2B pipeline and agreement status.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/agency/proposals/new" className="btn btn-primary">
            <Plus size={16} /> Create Proposal
          </Link>
          <Link to="/agency/capabilities" className="btn btn-secondary">
            <Award size={16} /> Capability Passport
          </Link>
          <Link to="/agency/completeness" className="btn btn-secondary">
            <Sparkles size={16} color="var(--primary-blue)" /> AI Auditor
          </Link>
        </div>
      </div>

      {/* KPI Overview Metric Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Total Proposals</span>
            <div style={{ padding: '0.375rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--primary-blue-light)', color: 'var(--primary-blue)' }}>
              <FileText size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)' }}>
            {proposals.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            {pendingCount} pending client review
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Accepted Projects</span>
            <div style={{ padding: '0.375rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success)' }}>
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)' }}>
            {acceptedCount}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--status-success)', marginTop: '0.25rem', fontWeight: 600 }}>
            Active client contracts
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Active Deal Rooms</span>
            <div style={{ padding: '0.375rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--teal-light)', color: 'var(--teal-accent)' }}>
              <FolderLock size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)' }}>
            {dealRooms.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Shared collaboration spaces
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Change Requests</span>
            <div style={{ padding: '0.375rem', borderRadius: 'var(--radius-sm)', backgroundColor: pendingCRs.length > 0 ? 'var(--status-warning-bg)' : 'var(--bg-subtle)', color: pendingCRs.length > 0 ? 'var(--status-warning)' : 'var(--text-muted)' }}>
              <GitPullRequestDraft size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)' }}>
            {changeRequests.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: pendingCRs.length > 0 ? 'var(--status-warning)' : 'var(--text-muted)', marginTop: '0.25rem', fontWeight: pendingCRs.length > 0 ? 600 : 400 }}>
            {pendingCRs.length} awaiting agency decision
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Passport Completion</span>
            <div style={{ padding: '0.375rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--primary-blue-light)', color: 'var(--primary-blue)' }}>
              <Award size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary-blue)' }}>
            {passportScore}%
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Capability profile readiness
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Proposals & Live Deal Rooms */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Recent Proposals Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Commercial Proposals</h3>
              <p className="card-subtitle">Active and pending project proposals</p>
            </div>
            <Link to="/agency/proposals" className="btn btn-sm btn-outline-primary">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          {proposals.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
              No proposals drafted yet.{' '}
              <Link to="/agency/proposals/new" style={{ fontWeight: 600 }}>Create your first proposal</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {proposals.slice(0, 4).map(p => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.875rem 1rem',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-surface)'
                  }}
                >
                  <div style={{ minWidth: 0, paddingRight: '1rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.project_title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.125rem' }}>
                      Client: <strong>{p.clientName}</strong> • Fee: <strong>${Number(p.price).toLocaleString()}</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                    <span className={`badge ${
                      p.status === 'accepted' ? 'badge-success' :
                      p.status === 'sent' ? 'badge-info' :
                      p.status === 'draft' ? 'badge-neutral' : 'badge-warning'
                    }`}>
                      {p.status.replace('_', ' ')}
                    </span>
                    <Link to={`/agency/proposals/${p.id}`} className="btn btn-sm btn-secondary">
                      Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Digital Deal Rooms Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Digital Deal Rooms</h3>
              <p className="card-subtitle">Secure project contracting & document rooms</p>
            </div>
            <Link to="/agency/deal-rooms" className="btn btn-sm btn-outline-primary">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          {dealRooms.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
              No active Deal Rooms. Deal Rooms are initialized when a proposal is accepted.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {dealRooms.slice(0, 4).map(room => (
                <div
                  key={room.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.875rem 1rem',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-surface)'
                  }}
                >
                  <div style={{ minWidth: 0, paddingRight: '1rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {room.room_name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.125rem' }}>
                      {room.documentCount} Document(s) • {room.commentCount} Discussion(s)
                    </div>
                  </div>

                  <Link to={`/agency/deal-rooms/${room.id}`} className="btn btn-sm btn-primary">
                    Open Room <ArrowRight size={14} />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Audit Log / Recent Activity */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Platform Audit Trail</h3>
            <p className="card-subtitle">Real-time immutable security & collaboration logs</p>
          </div>
          <span className="badge badge-neutral">Cryptographically Logged</span>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Activity Event</th>
                <th>Actor</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {notifications.slice(0, 5).map((act, i) => (
                <tr key={act.id || i}>
                  <td style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {new Date(act.createdAt).toLocaleString()}
                  </td>
                  <td>
                    <span className="badge badge-info">{act.title}</span>
                  </td>
                  <td style={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                    {act.actorName}
                  </td>
                  <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                    {act.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
