import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  RefreshCw,
  FileText,
  Shield,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import Breadcrumb from '../components/Breadcrumb';

export default function CompletenessChecker() {
  const [searchParams] = useSearchParams();
  const proposalIdParam = searchParams.get('proposalId');
  const { showToast } = useToast();

  const [proposals, setProposals] = useState([]);
  const [selectedProposalId, setSelectedProposalId] = useState(proposalIdParam || '');
  const [customText, setCustomText] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [discoveryQuestions, setDiscoveryQuestions] = useState(null);

  useEffect(() => {
    async function loadProposals() {
      try {
        const res = await api.getProposals();
        if (res.success && res.data?.proposals) {
          setProposals(res.data.proposals);
          if (!selectedProposalId && res.data.proposals.length > 0) {
            setSelectedProposalId(res.data.proposals[0].id);
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadProposals();
  }, []);

  // Run analysis automatically if proposalIdParam was passed
  useEffect(() => {
    if (proposalIdParam) {
      handleAnalyze(proposalIdParam);
    }
  }, [proposalIdParam]);

  const handleAnalyze = async (overrideId = null) => {
    const idToUse = overrideId || selectedProposalId;
    setAnalyzing(true);
    setResult(null);
    setDiscoveryQuestions(null);

    try {
      let res;
      let qRes;
      if (useCustom) {
        if (!customText.trim()) {
          showToast('Please enter proposal text to evaluate.', 'error');
          setAnalyzing(false);
          return;
        }
        res = await api.checkProposalCompleteness('ad-hoc', {
          project_title: 'Custom Proposal Draft',
          description: customText,
          scope: customText,
          deliverables: [],
          price: 50000,
          timeline: '',
          payment_milestones: [],
          terms: customText,
        });

        try {
          qRes = await api.generateProposalQuestions({
            description: customText,
            projectTitle: 'Custom Proposal Draft',
          });
        } catch (e) {}
      } else {
        if (!idToUse) {
          showToast('Please select a proposal to audit.', 'error');
          setAnalyzing(false);
          return;
        }
        res = await api.checkProposalCompleteness(idToUse);
        try {
          qRes = await api.getProposalQuestionsById(idToUse);
        } catch (e) {}
      }

      if (res.success && res.data) {
        setResult(res.data);
        if (qRes?.success && qRes?.data?.questions) {
          setDiscoveryQuestions(qRes.data);
        }
        showToast('Completeness audit complete!', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Analysis failed', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'var(--status-success)';
    if (score >= 50) return 'var(--status-warning)';
    return 'var(--status-error)';
  };

  return (
    <div>
      <Breadcrumb items={[{ label: 'Agency Dashboard', to: '/agency/dashboard' }, { label: 'AI Completeness Checker' }]} />

      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <Sparkles size={24} color="var(--primary-blue)" />
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)' }}>
            AI Requirement Completeness Checker
          </h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          Deep semantic auditing across 12 commercial dimensions before client dispatch. Detects missing scope, unclear terms, and cash-flow risks.
        </p>
      </div>

      {/* Proposal Selector Card */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className={`btn btn-sm ${!useCustom ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setUseCustom(false)}
            >
              Select Existing Proposal
            </button>
            <button
              type="button"
              className={`btn btn-sm ${useCustom ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setUseCustom(true)}
            >
              Test Custom Scope Text
            </button>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handleAnalyze()}
            disabled={analyzing}
          >
            {analyzing ? (
              <>
                <RefreshCw size={16} className="spin" /> Auditing Proposal...
              </>
            ) : (
              <>
                <Sparkles size={16} /> Run Completeness Audit
              </>
            )}
          </button>
        </div>

        {!useCustom ? (
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Choose Proposal to Audit
            </label>
            <select
              value={selectedProposalId}
              onChange={(e) => setSelectedProposalId(e.target.value)}
              disabled={analyzing}
            >
              {proposals.map(p => (
                <option key={p.id} value={p.id}>
                  {p.project_title} — ${Number(p.price).toLocaleString()} ({p.status})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Paste Proposal or Scope Text to Test (e.g. "Develop a website for the client for ₹50,000")
            </label>
            <textarea
              rows={4}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Paste any proposal draft text here to test AI completeness detection..."
            />
          </div>
        )}
      </div>

      {/* Loading Animation */}
      {analyzing && (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
          <Sparkles size={48} color="var(--primary-blue)" style={{ margin: '0 auto 1.5rem', animation: 'spin 2s linear infinite' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--deep-navy)', marginBottom: '0.5rem' }}>
            Analyzing Commercial Dimensions...
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Scanning deliverables, milestones, revision caps, IP transfer clauses, and technical boundaries.
          </p>
        </div>
      )}

      {/* Analysis Results Display */}
      {result && !analyzing && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Top Score Summary Banner */}
          <div className="card" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2rem',
            alignItems: 'center',
            backgroundColor: '#FFFFFF',
            borderTop: `4px solid ${getScoreColor(result.score)}`
          }}>
            <div style={{ textAlign: 'center' }}>
              <div
                className="score-circle"
                style={{
                  borderColor: getScoreColor(result.score),
                  color: getScoreColor(result.score),
                }}
              >
                <span style={{ fontSize: '2.25rem', fontWeight: 800, lineHeight: 1 }}>{result.score}</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>/ 100</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.9375rem', marginTop: '0.75rem' }}>
                {result.isComplete ? 'High Completeness' : 'Requires Enhancement'}
              </div>
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--deep-navy)' }}>
                Audit Verdict & Overview
              </h3>
              <p style={{ fontSize: '0.875rem', lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                {result.score >= 80
                  ? 'The proposal demonstrates strong commercial coverage across project objectives, deliverables, timeline, and terms. You are ready to dispatch.'
                  : 'Critical commercial safeguards are missing. Addressing the recommendations below will reduce scope disputes and cash-flow exposure.'}
              </p>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                backgroundColor: 'var(--bg-subtle)',
                padding: '0.35rem 0.75rem',
                borderRadius: 'var(--radius-sm)'
              }}>
                <Shield size={14} />
                Engine: <strong>{result.engine}</strong> • {result.advisoryNotice}
              </div>
            </div>
          </div>

          {/* Missing Info & Risks 2-Column Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
            {/* Missing Info Panel */}
            <div className="card" style={{ borderLeft: '4px solid var(--status-error)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <XCircle size={20} color="var(--status-error)" />
                <h3 className="card-title">Missing Information Identified</h3>
              </div>
              {result.missingInformation && result.missingInformation.length > 0 ? (
                <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.875rem', color: 'var(--text-main)' }}>
                  {result.missingInformation.map((item, idx) => (
                    <li key={idx} style={{ lineHeight: 1.5 }}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p style={{ color: 'var(--status-success)', fontSize: '0.875rem', fontWeight: 600 }}>
                  ✓ All essential core contract elements are present!
                </p>
              )}
            </div>

            {/* Identified Risks Panel */}
            <div className="card" style={{ borderLeft: '4px solid var(--status-warning)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <AlertTriangle size={20} color="var(--status-warning)" />
                <h3 className="card-title">Potential Commercial & Delivery Risks</h3>
              </div>
              {result.risks && result.risks.length > 0 ? (
                <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.875rem', color: 'var(--text-main)' }}>
                  {result.risks.map((risk, idx) => (
                    <li key={idx} style={{ lineHeight: 1.5 }}>{risk}</li>
                  ))}
                </ul>
              ) : (
                <p style={{ color: 'var(--status-success)', fontSize: '0.875rem', fontWeight: 600 }}>
                  ✓ No high-severity delivery or payment risks identified.
                </p>
              )}
            </div>
          </div>

          {/* Actionable Recommendations & Client Questions */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
            <div className="card">
              <h3 className="card-title" style={{ marginBottom: '1rem' }}>Actionable Improvements</h3>
              <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.875rem', color: 'var(--text-main)' }}>
                {(result.suggestedImprovements || []).map((imp, idx) => (
                  <li key={idx} style={{ lineHeight: 1.5 }}>{imp}</li>
                ))}
              </ul>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 className="card-title">AI Discovery Probing Questions</h3>
                {discoveryQuestions && (
                  <span className="badge badge-info" style={{ fontSize: '0.6875rem' }}>
                    {discoveryQuestions.questionCount} Questions
                  </span>
                )}
              </div>

              {discoveryQuestions ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {discoveryQuestions.questions.map((q, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '0.625rem 0.75rem',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--bg-subtle)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.25rem' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--deep-navy)' }}>
                          {idx + 1}. {q.question}
                        </span>
                        <span className={`badge ${
                          q.priority === 'Critical' ? 'badge-error' :
                          q.priority === 'High' ? 'badge-warning' : 'badge-info'
                        }`} style={{ fontSize: '0.625rem', flexShrink: 0 }}>
                          {q.priority}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        <strong>{q.category}</strong>: <em>Why ask: {q.rationale}</em>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.875rem', color: 'var(--text-main)' }}>
                  {(result.recommendedQuestions || []).map((q, idx) => (
                    <li key={idx} style={{ lineHeight: 1.5 }}>{q}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Detailed 12-Category Checklist Table */}
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '1rem' }}>12-Dimensional Category Checklist</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Score Earned</th>
                    <th>Auditor Assessment</th>
                  </tr>
                </thead>
                <tbody>
                  {(result.categories || []).map((cat, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 700, fontSize: '0.875rem' }}>{cat.name}</td>
                      <td>
                        <span className={`badge ${
                          cat.status === 'Complete' ? 'badge-success' :
                          cat.status === 'Needs Detail' ? 'badge-warning' : 'badge-error'
                        }`}>
                          {cat.status}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{cat.score} pts</td>
                      <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{cat.feedback}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
