import React, { useState, useEffect } from 'react';
import {
  GitPullRequestDraft,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Clock,
  ArrowRight,
  DollarSign,
  MessageSquare,
  Shield,
  FileText
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Breadcrumb from '../components/Breadcrumb';
import LoadingSkeleton from '../components/LoadingSkeleton';
import Modal from '../components/Modal';

export default function ChangeRequests() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [changeRequests, setChangeRequests] = useState([]);
  const [proposals, setProposals] = useState([]);

  // New Request Submission State (Client or Agency testing)
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedProposalId, setSelectedProposalId] = useState('');
  const [newRequirement, setNewRequirement] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Agency Decision State
  const [selectedCR, setSelectedCR] = useState(null);
  const [decisionModalOpen, setDecisionModalOpen] = useState(false);
  const [agencyDecision, setAgencyDecision] = useState('approved');
  const [decisionFeedback, setDecisionFeedback] = useState('');
  const [recordingDecision, setRecordingDecision] = useState(false);

  const loadData = async () => {
    try {
      const [crRes, propRes] = await Promise.allSettled([
        api.getChangeRequests(),
        api.getProposals(),
      ]);

      if (crRes.status === 'fulfilled' && crRes.value.success) {
        setChangeRequests(crRes.value.data.changeRequests || []);
      }
      if (propRes.status === 'fulfilled' && propRes.value.success) {
        setProposals(propRes.value.data.proposals || []);
        if (propRes.value.data.proposals?.length > 0 && !selectedProposalId) {
          setSelectedProposalId(propRes.value.data.proposals[0].id);
        }
      }
    } catch (err) {
      showToast('Failed to load change requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmitNewRequest = async (e) => {
    e.preventDefault();
    if (!selectedProposalId || !newRequirement.trim()) {
      showToast('Please select a project and enter the requirement.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createChangeRequest({
        proposalId: selectedProposalId,
        newRequirement: newRequirement.trim(),
      });

      if (res.success && res.data) {
        showToast('Change request submitted and analyzed by AI!', 'success');
        setShowSubmitModal(false);
        setNewRequirement('');
        await loadData();
      }
    } catch (err) {
      showToast(err.message || 'Submission failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDecision = (cr) => {
    setSelectedCR(cr);
    setAgencyDecision('approved');
    setDecisionFeedback('');
    setDecisionModalOpen(true);
  };

  const handleRecordDecision = async (e) => {
    e.preventDefault();
    if (!selectedCR) return;

    setRecordingDecision(true);
    try {
      const res = await api.recordChangeRequestDecision(selectedCR.id, {
        agencyDecision,
        status: agencyDecision === 'approved' ? 'approved' : agencyDecision === 'rejected' ? 'rejected' : 'pending_decision',
        feedback: decisionFeedback,
      });

      if (res.success) {
        showToast(`Change request marked as ${agencyDecision}!`, 'success');
        setDecisionModalOpen(false);
        await loadData();
      }
    } catch (err) {
      showToast(err.message || 'Action failed', 'error');
    } finally {
      setRecordingDecision(false);
    }
  };

  const isAgency = user?.role === 'agency';

  const getClassificationBadge = (classification) => {
    if (classification === 'already_included' || classification === 'in_scope') {
      return <span className="badge badge-success"><CheckCircle2 size={12} /> Already Included</span>;
    }
    if (classification === 'additional_scope' || classification === 'out_of_scope' || classification === 'major_scope_expansion') {
      return <span className="badge badge-error"><AlertTriangle size={12} /> Additional Scope</span>;
    }
    return <span className="badge badge-warning"><HelpCircle size={12} /> Needs Clarification</span>;
  };

  return (
    <div>
      <Breadcrumb items={[
        { label: isAgency ? 'Agency Dashboard' : 'Client Portal', to: isAgency ? '/agency/dashboard' : '/client/dashboard' },
        { label: 'Scope Change Requests' }
      ]} />

      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <GitPullRequestDraft size={24} color="var(--primary-blue)" />
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)' }}>
              Intelligent Change Request Detector
            </h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            AI-powered scope creep detection comparing client requests against baseline approved deliverables.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowSubmitModal(true)}
        >
          <Sparkles size={16} /> Submit New Requirement
        </button>
      </div>

      {loading ? (
        <LoadingSkeleton rows={6} height="48px" />
      ) : changeRequests.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
          <GitPullRequestDraft size={40} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem' }}>No Change Requests Found</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            Submit a new requirement to watch the AI evaluate whether it is Already Included, Additional Scope, or Needs Clarification.
          </p>
          <button className="btn btn-primary" onClick={() => setShowSubmitModal(true)}>
            Submit Sample Requirement
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {changeRequests.map(cr => (
            <div key={cr.id} className="card" style={{
              borderLeft: cr.ai_classification === 'already_included' || cr.ai_classification === 'in_scope'
                ? '4px solid var(--status-success)'
                : cr.ai_classification === 'additional_scope' || cr.ai_classification === 'out_of_scope' || cr.ai_classification === 'major_scope_expansion'
                ? '4px solid var(--status-error)'
                : '4px solid var(--status-warning)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Project: {cr.projectTitle}
                    </span>
                    <span>•</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Submitted by {cr.clientName}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--deep-navy)' }}>
                    "{cr.new_requirement}"
                  </h3>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {getClassificationBadge(cr.ai_classification)}
                  <span className={`badge ${
                    cr.agency_decision === 'approved' ? 'badge-success' :
                    cr.agency_decision === 'rejected' ? 'badge-error' : 'badge-neutral'
                  }`}>
                    Decision: {cr.agency_decision}
                  </span>
                </div>
              </div>

              {/* AI Analysis Breakdown Box */}
              <div style={{
                backgroundColor: 'var(--bg-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '1.25rem',
                marginBottom: '1rem',
                border: '1px solid var(--border-light)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Sparkles size={16} color="var(--primary-blue)" />
                  <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--primary-blue)', textTransform: 'uppercase' }}>
                    AI Auditor Assessment ({cr.metadata?.confidenceLevel || '90%'} Confidence)
                  </span>
                </div>

                <p style={{ fontSize: '0.875rem', lineHeight: 1.6, color: 'var(--text-main)', marginBottom: '0.75rem' }}>
                  {cr.explanation}
                </p>

                {/* Impact Estimates */}
                <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.8125rem' }}>
                  {cr.estimated_cost_impact !== null && (
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Estimated Cost Impact:</span>{' '}
                      <strong style={{ color: cr.estimated_cost_impact > 0 ? 'var(--status-error)' : 'var(--status-success)' }}>
                        {cr.estimated_cost_impact > 0 ? `+$${Number(cr.estimated_cost_impact).toLocaleString()}` : '$0 (Covered in Scope)'}
                      </strong>
                    </div>
                  )}
                  {cr.estimated_timeline_impact && (
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Schedule Impact:</span>{' '}
                      <strong>{cr.estimated_timeline_impact}</strong>
                    </div>
                  )}
                </div>

                {/* Clarification Questions if any */}
                {cr.metadata?.clarificationQuestions?.length > 0 && (
                  <div style={{ marginTop: '0.75rem', borderTop: '1px dashed var(--border-light)', paddingTop: '0.5rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                      Recommended Clarification Questions:
                    </div>
                    <ul style={{ paddingLeft: '1.25rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                      {cr.metadata.clarificationQuestions.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Agency Decision Actions */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Submitted: {new Date(cr.created_at).toLocaleString()}
                </span>

                {isAgency && cr.agency_decision === 'pending' && (
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => handleOpenDecision(cr)}
                  >
                    Review & Decide <ArrowRight size={14} />
                  </button>
                )}

                {cr.agency_feedback && (
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                    Agency Note: <em>"{cr.agency_feedback}"</em>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Submit New Requirement */}
      <Modal isOpen={showSubmitModal} onClose={() => setShowSubmitModal(false)} title="Submit Project Scope Requirement" maxWidth="600px">
        <form onSubmit={handleSubmitNewRequest} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Target Approved Project *
            </label>
            <select
              value={selectedProposalId}
              onChange={(e) => setSelectedProposalId(e.target.value)}
              required
            >
              {proposals.map(p => (
                <option key={p.id} value={p.id}>
                  {p.project_title} (${Number(p.price).toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              New Requirement / Feature Request *
            </label>
            <textarea
              rows={4}
              placeholder="e.g. 'Add Stripe payment gateway and automated tax calculation' OR 'Add email login page'"
              value={newRequirement}
              onChange={(e) => setNewRequirement(e.target.value)}
              required
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.375rem' }}>
              The AI detector will compare this against the project's baseline scope and classify it immediately.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowSubmitModal(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting || !newRequirement.trim()}>
              <Sparkles size={16} />
              {submitting ? 'Analyzing Scope...' : 'Submit & Run AI Audit'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Agency Human Decision Review */}
      <Modal isOpen={decisionModalOpen} onClose={() => setDecisionModalOpen(false)} title="Review & Decide on Change Request" maxWidth="550px">
        <form onSubmit={handleRecordDecision} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Agency Decision
            </label>
            <select
              value={agencyDecision}
              onChange={(e) => setAgencyDecision(e.target.value)}
            >
              <option value="approved">Approve Change Request (Issue Addendum)</option>
              <option value="rejected">Reject Request (Maintain Existing Scope)</option>
              <option value="negotiating">Request Clarification / Negotiate Terms</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Explanation / Response Note for Client
            </label>
            <textarea
              rows={3}
              placeholder="Explain the commercial rationale, fee adjustments, or timeline expectations."
              value={decisionFeedback}
              onChange={(e) => setDecisionFeedback(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setDecisionModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={recordingDecision}>
              {recordingDecision ? 'Recording...' : 'Confirm Decision'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
