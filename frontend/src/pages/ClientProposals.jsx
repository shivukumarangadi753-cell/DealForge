import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import Breadcrumb from '../components/Breadcrumb';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function ClientProposals() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [proposals, setProposals] = useState([]);

  useEffect(() => {
    async function loadProposals() {
      try {
        const res = await api.getClientProposals();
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

  return (
    <div>
      <Breadcrumb items={[{ label: 'Client Portal', to: '/client/dashboard' }, { label: 'My Proposals' }]} />

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)', marginBottom: '0.25rem' }}>
          My Project Proposals
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          Review technical agreements submitted by partner IT agencies.
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} height="50px" />
      ) : proposals.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
          <FileText size={40} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem' }}>No Proposals Received</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            When an IT agency authors a proposal for your organization, it will appear here for review.
          </p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Project Title</th>
                <th>Agency Partner</th>
                <th>Fixed Price</th>
                <th>Duration</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {proposals.map(p => (
                <tr key={p.id}>
                  <td>
                    <Link to={`/client/proposals/${p.id}`} style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                      {p.project_title}
                    </Link>
                  </td>
                  <td style={{ fontWeight: 600 }}>{p.agencyName}</td>
                  <td style={{ fontWeight: 700 }}>${Number(p.price).toLocaleString()}</td>
                  <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{p.timeline}</td>
                  <td>
                    <span className={`badge ${
                      p.status === 'accepted' ? 'badge-success' :
                      p.status === 'sent' ? 'badge-info' : 'badge-neutral'
                    }`}>
                      {p.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <Link to={`/client/proposals/${p.id}`} className="btn btn-sm btn-primary">
                      Review Proposal <ArrowRight size={14} />
                    </Link>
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
