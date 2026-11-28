import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  ArrowRight,
  ArrowLeft,
  Save,
  CheckCircle2,
  Plus,
  Trash2,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import Breadcrumb from '../components/Breadcrumb';

const STEPS = [
  { id: 1, title: 'Client Info' },
  { id: 2, title: 'Project Overview' },
  { id: 3, title: 'Scope & Exclusions' },
  { id: 4, title: 'Deliverables' },
  { id: 5, title: 'Pricing & Milestones' },
  { id: 6, title: 'Timeline' },
  { id: 7, title: 'Terms & IP' },
];

export default function ProposalBuilder() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [clients, setClients] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Client
  const [clientId, setClientId] = useState('');
  const [projectTitle, setProjectTitle] = useState('');

  // Step 2: Overview
  const [description, setDescription] = useState('');
  const [businessObjectives, setBusinessObjectives] = useState('');
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [aiQuestions, setAiQuestions] = useState(null);

  const handleGenerateQuestionsFromDesc = async () => {
    if (!description.trim()) {
      showToast('Please type a project description first to analyze.', 'error');
      return;
    }
    setGeneratingQuestions(true);
    try {
      const res = await api.generateProposalQuestions({
        description: `${projectTitle}\n${description}`,
        projectTitle,
      });
      if (res.success && res.data) {
        setAiQuestions(res.data);
        showToast(`AI generated ${res.data.questionCount} probing questions from description!`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to generate questions', 'error');
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const handleCopyQuestions = () => {
    if (!aiQuestions?.questions) return;
    const text = aiQuestions.questions.map((q, i) => `${i + 1}. [${q.category}] ${q.question}\n   (Why: ${q.rationale})`).join('\n\n');
    navigator.clipboard.writeText(text);
    showToast('Copied probing questions to clipboard!', 'info');
  };

  // Step 3: Scope & Exclusions
  const [scope, setScope] = useState('');
  const [exclusions, setExclusions] = useState('');

  // Step 4: Deliverables
  const [deliverables, setDeliverables] = useState([
    { name: 'System Architecture Specification', description: 'Technical design and schema documentation.', expectedCompletion: 'Week 2', acceptanceCriteria: 'Approved by Client CTO' },
    { name: 'Core MVP Platform', description: 'Working application with authentication and dashboard.', expectedCompletion: 'Week 5', acceptanceCriteria: 'Passes integration test suite' },
    { name: 'Production Rollout & UAT', description: 'Final production deployment, documentation, and training.', expectedCompletion: 'Week 8', acceptanceCriteria: 'Signed UAT sign-off' }
  ]);

  // Step 5: Pricing & Milestones
  const [price, setPrice] = useState(35000);
  const [paymentMilestones, setPaymentMilestones] = useState([
    { label: 'Initial Project Kickoff Deposit', percentage: 40, amount: 14000, dueDate: '' },
    { label: 'Core MVP Milestone Handover', percentage: 30, amount: 10500, dueDate: '' },
    { label: 'Final UAT Sign-off & Production Delivery', percentage: 30, amount: 10500, dueDate: '' }
  ]);

  // Step 6: Timeline
  const [timeline, setTimeline] = useState('8 Weeks (Target Delivery: Q1 2027)');

  // Step 7: Terms & IP
  const [terms, setTerms] = useState(
    'Includes 2 rounds of design revisions. 30 days post-launch warranty covering critical bug fixes. 100% intellectual property and source code ownership transfers to client upon receipt of final milestone payment.'
  );

  useEffect(() => {
    async function loadClients() {
      try {
        const res = await api.getClients();
        if (res.success && res.data?.clients) {
          setClients(res.data.clients);
          if (res.data.clients.length > 0) {
            setClientId(res.data.clients[0].id);
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadClients();
  }, []);

  // Update milestone amounts when price or percentages change
  const handleMilestoneChange = (index, field, value) => {
    const updated = [...paymentMilestones];
    updated[index][field] = value;
    if (field === 'percentage') {
      const pct = Number(value) || 0;
      updated[index].amount = Math.round((pct / 100) * Number(price || 0));
    }
    setPaymentMilestones(updated);
  };

  const addMilestone = () => {
    setPaymentMilestones([
      ...paymentMilestones,
      { label: 'Phase Milestone', percentage: 0, amount: 0, dueDate: '' }
    ]);
  };

  const removeMilestone = (index) => {
    setPaymentMilestones(paymentMilestones.filter((_, i) => i !== index));
  };

  // Add / Remove Deliverables
  const addDeliverable = () => {
    setDeliverables([
      ...deliverables,
      { name: '', description: '', expectedCompletion: '', acceptanceCriteria: '' }
    ]);
  };

  const removeDeliverable = (index) => {
    setDeliverables(deliverables.filter((_, i) => i !== index));
  };

  const updateDeliverable = (index, field, value) => {
    const updated = [...deliverables];
    updated[index][field] = value;
    setDeliverables(updated);
  };

  const totalPercentage = paymentMilestones.reduce((acc, m) => acc + Number(m.percentage || 0), 0);

  const handleSubmit = async (shouldSend = false) => {
    if (!clientId) {
      showToast('Please select a target client.', 'error');
      setCurrentStep(1);
      return;
    }
    if (!projectTitle.trim()) {
      showToast('Project title is required.', 'error');
      setCurrentStep(1);
      return;
    }
    if (Math.abs(totalPercentage - 100) > 1) {
      showToast(`Payment milestone percentages must total 100% (currently ${totalPercentage}%).`, 'error');
      setCurrentStep(5);
      return;
    }

    setSubmitting(true);
    try {
      const fullScope = exclusions.trim()
        ? `${scope.trim()}\n\nEXCLUSIONS / OUT OF SCOPE:\n${exclusions.trim()}`
        : scope.trim();

      const fullDesc = businessObjectives.trim()
        ? `${description.trim()}\n\nBUSINESS OBJECTIVES:\n${businessObjectives.trim()}`
        : description.trim();

      const payload = {
        clientId,
        projectTitle: projectTitle.trim(),
        description: fullDesc,
        scope: fullScope,
        deliverables,
        price: Number(price),
        timeline,
        paymentMilestones,
        terms,
      };

      const res = await api.createProposal(payload);
      if (res.success && res.data?.proposal) {
        const propId = res.data.proposal.id;
        if (shouldSend) {
          await api.sendProposal(propId);
          showToast('Proposal created and sent to client!', 'success');
        } else {
          showToast('Proposal draft saved successfully!', 'success');
        }
        navigate(`/agency/proposals/${propId}`);
      }
    } catch (err) {
      showToast(err.message || 'Failed to save proposal', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Breadcrumb items={[
        { label: 'Agency Dashboard', to: '/agency/dashboard' },
        { label: 'Proposals', to: '/agency/proposals' },
        { label: 'New Proposal Wizard' }
      ]} />

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)', marginBottom: '0.25rem' }}>
          7-Step Proposal Builder
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          Create clear, legally structured commercial agreements with verified milestones.
        </p>
      </div>

      {/* Wizard Step Progress Pills */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        overflowX: 'auto',
        paddingBottom: '1rem',
        marginBottom: '1.5rem',
        borderBottom: '1px solid var(--border-light)'
      }}>
        {STEPS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setCurrentStep(s.id)}
            style={{
              padding: '0.5rem 0.875rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: currentStep === s.id ? 'var(--primary-blue)' : currentStep > s.id ? 'var(--primary-blue-light)' : 'var(--bg-subtle)',
              color: currentStep === s.id ? '#FFFFFF' : currentStep > s.id ? 'var(--primary-blue)' : 'var(--text-secondary)',
              border: '1px solid var(--border-light)',
              whiteSpace: 'nowrap'
            }}
          >
            <span>{s.id}.</span> {s.title}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: '2rem', maxWidth: '880px', margin: '0 auto' }}>
        {/* Step 1: Client Information */}
        {currentStep === 1 && (
          <div>
            <h3 className="card-title" style={{ marginBottom: '1.25rem' }}>Step 1: Client & Project Identity</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
                  Select Target Client *
                </label>
                <select
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                >
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
                  Project Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Enterprise Client Portal & Billing System"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Project Overview */}
        {currentStep === 2 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <h3 className="card-title">Step 2: Project Overview & Business Goals</h3>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={handleGenerateQuestionsFromDesc}
                disabled={generatingQuestions || !description.trim()}
                title="AI analyzes description to generate probing questions to ask the client"
              >
                <Sparkles size={15} color="var(--primary-blue)" />
                {generatingQuestions ? 'Analyzing Description...' : 'Ask AI Probing Questions'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
                  Executive Project Summary & Client Request Description *
                </label>
                <textarea
                  rows={4}
                  placeholder="Paste or summarize the client's proposal request, background problem, and technical goals."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* AI Discovery Question Panel */}
              {aiQuestions && (
                <div style={{
                  backgroundColor: '#F0F9FF',
                  border: '1px solid #BAE6FD',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.875rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Sparkles size={16} color="var(--primary-blue)" />
                      <strong style={{ fontSize: '0.875rem', color: '#0369A1' }}>
                        AI Generated Discovery Questions ({aiQuestions.questionCount} Questions)
                      </strong>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary"
                        onClick={handleCopyQuestions}
                        style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                      >
                        Copy for Client Call
                      </button>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.8125rem', color: '#0C4A6E', lineHeight: 1.5 }}>
                    {aiQuestions.summary}
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                    {aiQuestions.questions.map((q, idx) => (
                      <div
                        key={idx}
                        style={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #E0F2FE',
                          borderRadius: 'var(--radius-sm)',
                          padding: '0.75rem',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.25rem'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--deep-navy)' }}>
                            {idx + 1}. {q.question}
                          </span>
                          <span className={`badge ${
                            q.priority === 'Critical' ? 'badge-error' :
                            q.priority === 'High' ? 'badge-warning' : 'badge-info'
                          }`} style={{ fontSize: '0.6875rem' }}>
                            {q.priority}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          <strong>Category:</strong> {q.category} • <em>Why ask: {q.rationale}</em>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
                  Target Business Objectives & KPIs
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Reduce customer onboarding time by 60%, achieve 99.9% uptime, comply with SOC2."
                  value={businessObjectives}
                  onChange={(e) => setBusinessObjectives(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Scope of Work */}
        {currentStep === 3 && (
          <div>
            <h3 className="card-title" style={{ marginBottom: '1.25rem' }}>Step 3: Scope Boundaries & Exclusions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
                  Included Technical Responsibilities & Features
                </label>
                <textarea
                  rows={5}
                  placeholder="Detail the technical tasks: database schema design, REST APIs, frontend UI, QA testing, and cloud deployment."
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
                  Explicit Exclusions (Crucial for preventing scope creep)
                </label>
                <textarea
                  rows={3}
                  placeholder="Explicitly list what is NOT included: e.g. Native iOS/Android apps, third-party payment licensing fees, historical data migration."
                  value={exclusions}
                  onChange={(e) => setExclusions(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Deliverables */}
        {currentStep === 4 && (
          <div>
            <div className="card-header" style={{ marginBottom: '1rem' }}>
              <h3 className="card-title">Step 4: Defined Deliverables</h3>
              <button type="button" className="btn btn-sm btn-outline-primary" onClick={addDeliverable}>
                <Plus size={16} /> Add Deliverable
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {deliverables.map((d, i) => (
                <div key={i} style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '1rem', backgroundColor: 'var(--bg-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--primary-blue)' }}>Deliverable #{i + 1}</span>
                    <button type="button" onClick={() => removeDeliverable(i)} style={{ color: 'var(--status-error)' }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem', marginBottom: '0.5rem' }}>
                    <input
                      type="text"
                      placeholder="Deliverable Name"
                      value={d.name}
                      onChange={(e) => updateDeliverable(i, 'name', e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder="Expected Target (e.g. Week 4)"
                      value={d.expectedCompletion}
                      onChange={(e) => updateDeliverable(i, 'expectedCompletion', e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <input
                      type="text"
                      placeholder="Description"
                      value={d.description}
                      onChange={(e) => updateDeliverable(i, 'description', e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder="Acceptance Criteria (e.g. UAT Sign-off)"
                      value={d.acceptanceCriteria}
                      onChange={(e) => updateDeliverable(i, 'acceptanceCriteria', e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 5: Pricing & Payment Milestones */}
        {currentStep === 5 && (
          <div>
            <h3 className="card-title" style={{ marginBottom: '1.25rem' }}>Step 5: Pricing & Milestones</h3>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
                Total Commercial Project Investment ($ USD)
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                min={0}
              />
            </div>

            <div className="card-header" style={{ marginBottom: '0.75rem' }}>
              <div>
                <span style={{ fontWeight: 700, fontSize: '0.9375rem' }}>Payment Milestones Schedule</span>
                <div style={{ fontSize: '0.75rem', color: totalPercentage === 100 ? 'var(--status-success)' : 'var(--status-error)' }}>
                  Total: {totalPercentage}% (Must equal 100%)
                </div>
              </div>
              <button type="button" className="btn btn-sm btn-outline-primary" onClick={addMilestone}>
                <Plus size={16} /> Add Milestone
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {paymentMilestones.map((m, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 40px', gap: '0.75rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="Milestone Title"
                    value={m.label}
                    onChange={(e) => handleMilestoneChange(i, 'label', e.target.value)}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <input
                      type="number"
                      placeholder="%"
                      value={m.percentage}
                      onChange={(e) => handleMilestoneChange(i, 'percentage', e.target.value)}
                    />
                    <span style={{ fontSize: '0.8125rem' }}>%</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>
                    ${(m.amount || 0).toLocaleString()}
                  </div>
                  <button type="button" onClick={() => removeMilestone(i)} style={{ color: 'var(--status-error)' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 6: Timeline */}
        {currentStep === 6 && (
          <div>
            <h3 className="card-title" style={{ marginBottom: '1.25rem' }}>Step 6: Delivery Schedule & Timeline</h3>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
                Estimated Duration & Milestones Schedule
              </label>
              <input
                type="text"
                placeholder="e.g. 8 Weeks (Target Delivery: Q1 2027)"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Step 7: Terms & IP Ownership */}
        {currentStep === 7 && (
          <div>
            <h3 className="card-title" style={{ marginBottom: '1.25rem' }}>Step 7: Terms, Revisions & IP Ownership</h3>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
                Commercial Terms & Conditions
              </label>
              <textarea
                rows={5}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                placeholder="Specify revision limits, maintenance warranty, intellectual property transfer terms."
              />
            </div>
          </div>
        )}

        {/* Navigation Buttons between Steps */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '2rem',
          paddingTop: '1.5rem',
          borderTop: '1px solid var(--border-light)'
        }}>
          {currentStep > 1 ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setCurrentStep(prev => prev - 1)}
            >
              <ArrowLeft size={16} /> Back
            </button>
          ) : <div />}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleSubmit(false)}
              disabled={submitting}
            >
              <Save size={16} /> Save as Draft
            </button>

            {currentStep < 7 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCurrentStep(prev => prev + 1)}
              >
                Next Step <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleSubmit(true)}
                disabled={submitting}
              >
                Finish & Send to Client <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
