import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Plus,
  ArrowRight,
  Eye,
  CheckSquare,
  Sparkles,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import Breadcrumb from '../components/Breadcrumb';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function ProposalList() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [proposals, setProposals] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    async function loadProposals() {
      try {
        const res = await api.getProposals();
        if (res.success && res.data) {
          setProposals(res.data.proposals || []);
        }
      } catch (err) {
        showToast('Failed to load proposals', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadProposals();
  }, []);

  const filtered = statusFilter === 'all'
    ? proposals
    : proposals.filter(p => p.status === statusFilter);

  const handleSend = async (id, title) => {
    try {
      const res = await api.sendProposal(id);
      if (res.success) {
        showToast(`Proposal "${title}" dispatched to client!`, 'success');
        setProposals(prev => prev.map(p => p.id === id ? { ...p, status: 'sent' } : p));
      }
    } catch (err) {
      showToast(err.message || 'Failed to dispatch proposal', 'error');
    }
  };

  return (
    <div>
      <Breadcrumb items={[{ label: 'Agency Dashboard', to: '/agency/dashboard' }, { label: 'Commercial Proposals' }]} />

      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)', marginBottom: '0.25rem' }}>
            Commercial Proposals
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            Author structured B2B agreements, audit with AI, and track client acceptance.
          </p>
        </div>

        <Link to="/agency/proposals/new" className="btn btn-primary">
          <Plus size={16} /> New Proposal
        </Link>
      </div>

      {/* Filter Tabs */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        marginBottom: '1.5rem',
        flexWrap: 'wrap'
      }}>
        {['all', 'draft', 'sent', 'accepted', 'changes_requested', 'rejected'].map(st => (
          <button
            key={st}
            className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
            style={{ textTransform: 'capitalize' }}
            onClick={() => setStatusFilter(st)}
          >
            {st.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} height="48px" />
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
          <FileText size={40} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem' }}>No proposals found</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            {statusFilter === 'all'
              ? 'Get started by creating your first client proposal.'
              : `No proposals with status "${statusFilter}".`}
          </p>
          <Link to="/agency/proposals/new" className="btn btn-primary">
            <Plus size={16} /> Create Proposal
          </Link>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Project Title</th>
                <th>Client</th>
                <th>Investment</th>
                <th>Timeline</th>
                <th>Status</th>
                <th>Version</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td>
                    <Link to={`/agency/proposals/${p.id}`} style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                      {p.project_title}
                    </Link>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.clientName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.clientEmail}</div>
                  </td>
                  <td style={{ fontWeight: 700 }}>
                    ${Number(p.price).toLocaleString()}
                  </td>
                  <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                    {p.timeline || 'Not specified'}
                  </td>
                  <td>
                    <span className={`badge ${
                      p.status === 'accepted' ? 'badge-success' :
                      p.status === 'sent' ? 'badge-info' :
                      p.status === 'draft' ? 'badge-neutral' :
                      p.status === 'changes_requested' ? 'badge-warning' : 'badge-error'
                    }`}>
                      {p.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8125rem' }}>
                    v{p.version}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                      <Link
                        to={`/agency/completeness?proposalId=${p.id}`}
                        className="btn btn-sm btn-secondary"
                        title="Run AI Completeness Audit"
                      >
                        <Sparkles size={14} color="var(--primary-blue)" /> AI Audit
                      </Link>

                      {p.status === 'draft' && (
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => handleSend(p.id, p.project_title)}
                          title="Send to client"
                        >
                          <Send size={14} /> Send
                        </button>
                      )}

                      <Link to={`/agency/proposals/${p.id}`} className="btn btn-sm btn-secondary">
                        View
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
