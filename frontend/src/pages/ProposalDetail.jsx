import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Printer,
  Sparkles,
  Send,
  CheckCircle2,
  XCircle,
  FolderLock,
  ArrowLeft,
  Calendar,
  DollarSign,
  Shield,
  Clock
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Breadcrumb from '../components/Breadcrumb';
import LoadingSkeleton from '../components/LoadingSkeleton';
import OtpModal from '../components/OtpModal';

export default function ProposalDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [proposal, setProposal] = useState(null);
  const [otpOpen, setOtpOpen] = useState(false);
  const [decisionPending, setDecisionPending] = useState(null);
  const [questionsModalOpen, setQuestionsModalOpen] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState(null);
  const [fetchingQuestions, setFetchingQuestions] = useState(false);

  const handleFetchQuestions = async () => {
    setQuestionsModalOpen(true);
    if (generatedQuestions) return;
    setFetchingQuestions(true);
    try {
      const res = await api.getProposalQuestionsById(id);
      if (res.success && res.data) {
        setGeneratedQuestions(res.data);
      }
    } catch (err) {
      showToast(err.message || 'Failed to generate questions', 'error');
    } finally {
      setFetchingQuestions(false);
    }
  };

  useEffect(() => {
    async function loadProposal() {
      try {
        const res = await api.getProposalById(id);
        if (res.success && res.data?.proposal) {
          setProposal(res.data.proposal);
        }
      } catch (err) {
        showToast(err.message || 'Failed to load proposal', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadProposal();
  }, [id]);

  const handleSend = async () => {
    try {
      const res = await api.sendProposal(id);
      if (res.success) {
        showToast('Proposal dispatched to client!', 'success');
        setProposal(prev => ({ ...prev, status: 'sent' }));
      }
    } catch (err) {
      showToast(err.message || 'Failed to send proposal', 'error');
    }
  };

  const handleClientDecision = async (decision) => {
    if (decision === 'accepted') {
      // Trigger simulated 6-digit OTP modal before final acceptance
      setDecisionPending('accepted');
      setOtpOpen(true);
    } else {
      try {
        const res = await api.recordProposalDecision(id, { decision });
        if (res.success) {
          showToast(`Proposal marked as ${decision}.`, 'info');
          setProposal(prev => ({ ...prev, status: decision }));
        }
      } catch (err) {
        showToast(err.message || 'Action failed', 'error');
      }
    }
  };

  const handleOtpVerified = async (challengeId) => {
    try {
      const res = await api.recordProposalDecision(id, {
        decision: 'accepted',
        otpChallengeId: challengeId,
        comment: 'Verified and authorized proposal agreement.'
      });

      if (res.success) {
        showToast('Proposal accepted and Deal Room initialized!', 'success');
        setProposal(prev => ({ ...prev, status: 'accepted', dealRoomId: res.data.dealRoomId }));
        if (res.data.dealRoomId) {
          setTimeout(() => {
            navigate(user.role === 'agency' ? `/agency/deal-rooms/${res.data.dealRoomId}` : `/client/deal-rooms`);
          }, 1500);
        }
      }
    } catch (err) {
      showToast(err.message || 'Could not record acceptance', 'error');
    }
  };

  if (loading) {
    return <LoadingSkeleton rows={8} height="40px" />;
  }

  if (!proposal) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <h3>Proposal not found or access denied.</h3>
        <Link to={user?.role === 'agency' ? '/agency/proposals' : '/client/proposals'} className="btn btn-secondary" style={{ marginTop: '1rem' }}>
          Back to Proposals
        </Link>
      </div>
    );
  }

  const isAgency = user?.role === 'agency';
  const isClient = user?.role === 'client';

  return (
    <div>
      <Breadcrumb items={[
        { label: isAgency ? 'Agency Dashboard' : 'Client Portal', to: isAgency ? '/agency/dashboard' : '/client/dashboard' },
        { label: 'Proposals', to: isAgency ? '/agency/proposals' : '/client/proposals' },
        { label: proposal.project_title }
      ]} />

      {/* Action Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)' }}>
              {proposal.project_title}
            </h1>
            <span className={`badge ${
              proposal.status === 'accepted' ? 'badge-success' :
              proposal.status === 'sent' ? 'badge-info' :
              proposal.status === 'draft' ? 'badge-neutral' :
              proposal.status === 'changes_requested' ? 'badge-warning' : 'badge-error'
            }`}>
              {proposal.status.replace('_', ' ')}
            </span>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              v{proposal.version}
            </span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Prepared by <strong>{proposal.agencyName}</strong> for <strong>{proposal.clientName}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={handleFetchQuestions}>
            <Sparkles size={16} color="var(--primary-blue)" /> AI Probing Questions
          </button>

          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={16} /> Print / Export PDF
          </button>

          {isAgency && (
            <>
              <Link to={`/agency/completeness?proposalId=${proposal.id}`} className="btn btn-secondary">
                <Sparkles size={16} color="var(--primary-blue)" /> AI Completeness Check
              </Link>

              {proposal.status === 'draft' && (
                <button type="button" className="btn btn-primary" onClick={handleSend}>
                  <Send size={16} /> Send to Client
                </button>
              )}

              {proposal.dealRoomId && (
                <Link to={`/agency/deal-rooms/${proposal.dealRoomId}`} className="btn btn-primary">
                  <FolderLock size={16} /> Open Deal Room
                </Link>
              )}
            </>
          )}

          {isClient && proposal.status === 'sent' && (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ borderColor: 'var(--status-warning)', color: 'var(--status-warning)' }}
                onClick={() => handleClientDecision('changes_requested')}
              >
                Request Revisions
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleClientDecision('accepted')}
              >
                <CheckCircle2 size={16} /> Accept & Authorize (OTP)
              </button>
            </>
          )}

          {isClient && proposal.dealRoomId && (
            <Link to={`/client/deal-rooms/${proposal.dealRoomId}`} className="btn btn-primary">
              <FolderLock size={16} /> Open Deal Room
            </Link>
          )}
        </div>
      </div>

      {/* Formatted B2B Proposal Document View */}
      <div className="card" style={{ padding: '3rem', maxWidth: '900px', margin: '0 auto', backgroundColor: '#FFFFFF' }}>
        {/* Document Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid var(--border-light)', paddingBottom: '2rem', marginBottom: '2rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-blue)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.25rem' }}>
              Commercial Proposal & Specification
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--deep-navy)' }}>
              {proposal.project_title}
            </h2>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Issued: {new Date(proposal.created_at).toLocaleDateString()} • Version {proposal.version}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-blue)' }}>
              ${Number(proposal.price).toLocaleString()}
            </div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              Total Fixed Investment
            </div>
          </div>
        </div>

        {/* Stakeholder Details */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem', padding: '1.25rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Author Agency</div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)', marginTop: '0.25rem' }}>{proposal.agencyName}</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{proposal.agencyWebsite}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Client Organization</div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)', marginTop: '0.25rem' }}>{proposal.clientName}</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{proposal.clientEmail}</div>
          </div>
        </div>

        {/* Project Description */}
        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--deep-navy)' }}>
            1. Project Overview & Business Problem
          </h4>
          <p style={{ fontSize: '0.9375rem', lineHeight: 1.6, color: 'var(--text-main)', whiteSpace: 'pre-line' }}>
            {proposal.description || 'No description provided.'}
          </p>
        </div>

        {/* Scope of Work */}
        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--deep-navy)' }}>
            2. Scope of Work & Boundaries
          </h4>
          <div style={{ fontSize: '0.9375rem', lineHeight: 1.6, color: 'var(--text-main)', whiteSpace: 'pre-line', padding: '1rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
            {proposal.scope || 'Scope not specified.'}
          </div>
        </div>

        {/* Deliverables Breakdown */}
        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--deep-navy)' }}>
            3. Defined Deliverables & Acceptance Criteria
          </h4>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Deliverable Name</th>
                  <th>Description</th>
                  <th>Target Window</th>
                  <th>Acceptance Criteria</th>
                </tr>
              </thead>
              <tbody>
                {(proposal.deliverables || []).map((d, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{d.name}</td>
                    <td style={{ fontSize: '0.8125rem' }}>{d.description}</td>
                    <td style={{ fontSize: '0.8125rem' }}>{d.expectedCompletion || 'TBD'}</td>
                    <td style={{ fontSize: '0.8125rem', color: 'var(--primary-blue)', fontWeight: 600 }}>{d.acceptanceCriteria || 'Review & Sign-off'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment Milestones */}
        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--deep-navy)' }}>
            4. Commercial Investment & Payment Milestones
          </h4>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Milestone Event</th>
                  <th>Percentage</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                </tr>
              </thead>
              <tbody>
                {(proposal.payment_milestones || []).map((m, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{m.label}</td>
                    <td>{m.percentage}%</td>
                    <td style={{ fontWeight: 700 }}>${Number(m.amount).toLocaleString()}</td>
                    <td style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{m.dueDate || 'Milestone Completion'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Terms & Conditions */}
        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--deep-navy)' }}>
            5. Commercial Terms, Revisions & IP Transfer
          </h4>
          <p style={{ fontSize: '0.875rem', lineHeight: 1.6, color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
            {proposal.terms || 'Standard terms apply.'}
          </p>
        </div>

        {/* Signatures / Agreement Stamp */}
        <div style={{ borderTop: '2px solid var(--border-light)', paddingTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DOCUMENT STATUS</div>
            <div style={{ fontSize: '1.125rem', fontWeight: 800, color: proposal.status === 'accepted' ? 'var(--status-success)' : 'var(--text-main)', textTransform: 'uppercase' }}>
              {proposal.status.replace('_', ' ')}
            </div>
          </div>
          {proposal.status === 'accepted' && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--status-success-bg)',
              color: 'var(--status-success)',
              fontWeight: 700,
              fontSize: '0.875rem'
            }}>
              <CheckCircle2 size={18} /> Digitally Authorized with OTP Challenge
            </div>
          )}
        </div>
      </div>

      {/* Modal: AI Probing Questions from Description */}
      <Modal isOpen={questionsModalOpen} onClose={() => setQuestionsModalOpen(false)} title="AI Discovery Probing Questions" maxWidth="680px">
        {fetchingQuestions ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <Sparkles size={32} color="var(--primary-blue)" style={{ margin: '0 auto 1rem', animation: 'spin 2s linear infinite' }} />
            <p style={{ color: 'var(--text-secondary)' }}>Analyzing proposal description and architecture boundaries...</p>
          </div>
        ) : generatedQuestions ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ backgroundColor: '#F0F9FF', border: '1px solid #BAE6FD', padding: '0.875rem', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#0369A1', marginBottom: '0.25rem' }}>
                AI Discovery Scope Assessment ({generatedQuestions.questionCount} Questions)
              </div>
              <p style={{ fontSize: '0.8125rem', color: '#0C4A6E' }}>{generatedQuestions.summary}</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '420px', overflowY: 'auto' }}>
              {generatedQuestions.questions.map((q, idx) => (
                <div key={idx} style={{ padding: '0.75rem', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <strong style={{ fontSize: '0.8125rem', color: 'var(--deep-navy)' }}>{idx + 1}. {q.question}</strong>
                    <span className={`badge ${
                      q.priority === 'Critical' ? 'badge-error' :
                      q.priority === 'High' ? 'badge-warning' : 'badge-info'
                    }`} style={{ fontSize: '0.6875rem' }}>
                      {q.priority}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    Category: <strong>{q.category}</strong> • <em>Why ask: {q.rationale}</em>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const text = generatedQuestions.questions.map((q, i) => `${i + 1}. [${q.category}] ${q.question}\n   (Why: ${q.rationale})`).join('\n\n');
                  navigator.clipboard.writeText(text);
                  showToast('Questions copied to clipboard!', 'info');
                }}
              >
                Copy for Client Email
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setQuestionsModalOpen(false)}>
                Done
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Simulated 6-digit OTP Modal for client proposal authorization */}
      <OtpModal
        isOpen={otpOpen}
        onClose={() => setOtpOpen(false)}
        protectedAction="approve_proposal"
        resourceId={proposal.id}
        actionTitle="Authorize Proposal Agreement"
        actionDescription={`Enter the simulated 6-digit verification code to execute agreement "${proposal.project_title}".`}
        onVerified={handleOtpVerified}
      />
    </div>
  );
}
