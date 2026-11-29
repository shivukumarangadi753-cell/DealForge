import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ShieldAlert,
  ArrowRight,
  FileText,
  RefreshCw,
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Printer,
  Scale,
  Zap,
  SlidersHorizontal,
  Copy,
  CheckCheck,
  MessageSquare,
  Lightbulb,
  Send,
  Users,
} from 'lucide-react';
import { dealforgeApi } from '../services/dealforgeApi';
import { useToast } from '../context/ToastContext';

export default function CompletenessChecker() {
  const [searchParams] = useSearchParams();
  const initialPropId = searchParams.get('proposalId');
  const { showToast } = useToast();

  const [proposals, setProposals] = useState([]);
  const [mode, setMode] = useState('select'); // 'select' | 'direct'
  const [selectedPropId, setSelectedPropId] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [applyingActionId, setApplyingActionId] = useState(null);
  const [result, setResult] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'complete' | 'attention' | 'high_risk'
  const [questionPriorityFilter, setQuestionPriorityFilter] = useState('all'); // 'all' | 'Critical' | 'High' | 'Medium'
  const [expandedCategories, setExpandedCategories] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  // Interactive AI Q&A consultation
  const [userQuery, setUserQuery] = useState('');
  const [aiAnswers, setAiAnswers] = useState([]);
  const [askingAi, setAskingAi] = useState(false);

  // Direct Entry Form State
  const [directForm, setDirectForm] = useState({
    title: 'Custom Client Agreement Draft',
    price: '45000',
    timeline: '8 Weeks',
    scope: 'Web application frontend and backend API design. Excludes mobile applications.',
    terms: 'Includes 2 rounds of revisions. 30 days post-launch warranty. 100% IP ownership transfers upon final payment.',
    description: 'Enterprise workflow automation platform streamlining internal operations and data processing.',
  });

  useEffect(() => {
    async function load() {
      try {
        const list = await dealforgeApi.getProposals();
        const safeList = Array.isArray(list) ? list : [];
        setProposals(safeList);
        if (safeList.length > 0) {
          const toSelect = initialPropId || safeList[0].id;
          setSelectedPropId(toSelect);
          runAnalysisForSaved(toSelect, safeList);
        }
      } catch (e) {
        console.error('Failed to load proposals:', e);
      }
    }
    load();
  }, [initialPropId]);

  const runAnalysisForSaved = async (propId, listToUse) => {
    const pList = listToUse || proposals;
    const prop = pList.find((p) => p.id === propId || p.code === propId);
    if (!prop) return;

    setAnalyzing(true);
    try {
      const data = await dealforgeApi.checkProposalCompleteness(prop);
      if (data) {
        setResult(data);
        const initialExpanded = {};
        (data.categories || []).forEach((c) => {
          if (c.status === 'INCOMPLETE' || c.status === 'UNCLEAR') {
            initialExpanded[c.id] = true;
          }
        });
        setExpandedCategories(initialExpanded);
      }
    } catch (e) {
      showToast('Completeness audit failed to execute', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const runAnalysisForDirect = async () => {
    setAnalyzing(true);
    try {
      const payload = {
        title: directForm.title,
        project_title: directForm.title,
        price: Number(directForm.price) || 0,
        timeline: directForm.timeline,
        scope: directForm.scope,
        terms: directForm.terms,
        description: directForm.description,
        deliverables: [
          { name: 'Architecture Spec', expectedCompletion: 'Week 2', acceptanceCriteria: 'CTO Sign-off' },
          { name: 'Core MVP Platform', expectedCompletion: 'Week 5', acceptanceCriteria: 'Passes test suite' },
          { name: 'Production Rollout', expectedCompletion: 'Week 8', acceptanceCriteria: 'UAT Sign-off' },
        ],
        payment_milestones: [
          { label: 'Kickoff Deposit', percentage: 40, amount: Math.round(Number(directForm.price) * 0.4) },
          { label: 'MVP Delivery', percentage: 35, amount: Math.round(Number(directForm.price) * 0.35) },
          { label: 'Final Handover', percentage: 25, amount: Math.round(Number(directForm.price) * 0.25) },
        ],
      };

      const data = await dealforgeApi.checkProposalCompleteness(payload);
      if (data) {
        setResult(data);
        const initialExpanded = {};
        (data.categories || []).forEach((c) => {
          if (c.status === 'INCOMPLETE' || c.status === 'UNCLEAR') {
            initialExpanded[c.id] = true;
          }
        });
        setExpandedCategories(initialExpanded);
      }
    } catch (e) {
      showToast('Failed to analyze direct proposal text', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleApplySuggestion = async (action) => {
    if (mode === 'direct') {
      setDirectForm((prev) => {
        const field = action.fieldToUpdate || 'terms';
        const currentVal = prev[field] || '';
        return {
          ...prev,
          [field]: `${currentVal}\n\n${action.suggestedValue}`.trim(),
        };
      });
      showToast(`Applied fix to ${action.category}. Re-analyzing...`, 'success');
      setTimeout(() => runAnalysisForDirect(), 200);
      return;
    }

    if (!selectedPropId) return;
    setApplyingActionId(action.id);

    try {
      const res = await dealforgeApi.applyProposalSuggestion(selectedPropId, {
        fieldToUpdate: action.fieldToUpdate,
        suggestedValue: action.suggestedValue,
        mode: 'append',
      });

      if (res && res.analysis) {
        setResult(res.analysis);
        showToast(`Successfully applied fix to proposal! Re-analyzed score: ${res.analysis.score}/100`, 'success');
        const updatedList = await dealforgeApi.getProposals();
        if (Array.isArray(updatedList)) setProposals(updatedList);
      } else {
        await runAnalysisForSaved(selectedPropId);
        showToast('Applied fix to proposal and re-evaluated.', 'success');
      }
    } catch (err) {
      showToast('Could not apply suggestion automatically', 'error');
    } finally {
      setApplyingActionId(null);
    }
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Copied to clipboard!', 'success');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const copyAllQuestions = () => {
    const list = probingQuestions
      .map((q, idx) => `${idx + 1}. [${q.category.toUpperCase()}] ${q.question}\n   Why it matters: ${q.rationale}`)
      .join('\n\n');
    const header = `DEALFORGE PROPOSAL DISCOVERY & CLARIFICATION QUESTIONS\nProposal: ${currentProposal?.title || directForm.title}\n======================================================\n\n`;
    navigator.clipboard.writeText(header + list);
    showToast('Copied all discovery questions to clipboard for client email!', 'success');
  };

  const handleAskAi = (e) => {
    e?.preventDefault();
    if (!userQuery.trim()) return;

    setAskingAi(true);
    const query = userQuery.trim();
    setUserQuery('');

    setTimeout(() => {
      let response = '';
      const lower = query.toLowerCase();

      if (lower.includes('deposit') || lower.includes('payment') || lower.includes('milestone')) {
        response = 'Recommended Payment Terms: Require a 40% non-refundable kickoff deposit before any technical development commences, 35% upon staging MVP presentation, and 25% upon final UAT approval. Link milestone sign-offs directly to DealForge OTP authorization.';
      } else if (lower.includes('scope') || lower.includes('exclusion') || lower.includes('creep')) {
        response = 'Scope Protection Advice: Explicitly list 3-5 standard out-of-scope exclusions (e.g. native mobile apps, legacy data migration, third-party API license fees). Direct any new requests into the DealForge Change Request module for formal cost & timeline re-estimation.';
      } else if (lower.includes('sla') || lower.includes('warranty') || lower.includes('support')) {
        response = 'Warranty vs SLA: Offer a standard 30-day post-launch warranty strictly covering critical bugs related to the original scope. Pitch an optional monthly support SLA retainer ($1,500 - $3,500/mo) for ongoing feature maintenance, on-call support, and security updates.';
      } else if (lower.includes('ip') || lower.includes('ownership') || lower.includes('code')) {
        response = 'Intellectual Property Safeguard: State in terms that custom code and deliverables transfer to client ownership ONLY upon receipt of 100% of contract fees. Reusable agency boilerplate and starter code remain licensed royalty-free.';
      } else {
        response = `Strategic Advice for "${query}": Ensure all commitments are tied to tangible milestones with objective pass/fail acceptance criteria. Establish a 5-day deemed-accepted clause so client delays do not stall milestone payouts or project schedules.`;
      }

      setAiAnswers((prev) => [
        {
          id: Date.now(),
          question: query,
          answer: response,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev,
      ]);
      setAskingAi(false);
    }, 600);
  };

  const toggleCategory = (id) => {
    setExpandedCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const currentProposal = proposals.find((p) => p.id === selectedPropId) || proposals[0];

  // Scoring and metrics
  const score = result ? Number(result.score) || 0 : 0;
  const overallStatus = result?.overallStatus || (score >= 90 ? 'EXCELLENT' : score >= 75 ? 'GOOD' : score >= 50 ? 'NEEDS_IMPROVEMENT' : 'INCOMPLETE');
  const overallLabel = result?.overallLabel || (score >= 75 ? 'Complete & Ready to Send' : 'Significant Gaps Detected');

  const categories = Array.isArray(result?.categories) ? result.categories : [];
  const contradictions = Array.isArray(result?.contradictions) ? result.contradictions : [];
  const risks = Array.isArray(result?.risks) ? result.risks : [];
  const priorityActions = Array.isArray(result?.priorityActions) ? result.priorityActions : [];
  const probingQuestions = Array.isArray(result?.probingQuestions) ? result.probingQuestions : [];
  const strategicAdvice = Array.isArray(result?.strategicAdvice) ? result.strategicAdvice : [];

  const metrics = result?.metrics || {
    totalCategories: categories.length || 15,
    completeCount: categories.filter((c) => c.status === 'COMPLETE').length,
    incompleteCount: categories.filter((c) => c.status === 'INCOMPLETE').length,
    unclearCount: categories.filter((c) => c.status === 'UNCLEAR').length,
    highRiskCount: categories.filter((c) => c.riskLevel === 'HIGH').length,
  };

  // Filtered categories
  const filteredCategories = categories.filter((c) => {
    if (activeFilter === 'complete') return c.status === 'COMPLETE';
    if (activeFilter === 'attention') return c.status === 'INCOMPLETE' || c.status === 'UNCLEAR';
    if (activeFilter === 'high_risk') return c.riskLevel === 'HIGH';
    return true;
  });

  // Filtered probing questions
  const filteredQuestions = probingQuestions.filter((q) => {
    if (questionPriorityFilter === 'all') return true;
    return q.priority === questionPriorityFilter;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETE':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">COMPLETE</span>;
      case 'UNCLEAR':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">UNCLEAR</span>;
      case 'INCOMPLETE':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">INCOMPLETE</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-50 text-slate-600 border border-slate-200">N/A</span>;
    }
  };

  const getRiskBadge = (level) => {
    switch (level) {
      case 'HIGH':
      case 'Critical':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 uppercase tracking-wider">CRITICAL / HIGH</span>;
      case 'MEDIUM':
      case 'High':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 uppercase tracking-wider">HIGH PRIORITY</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 uppercase tracking-wider">STANDARD</span>;
    }
  };

  const getScoreColor = (val) => {
    if (val >= 90) return 'text-emerald-700';
    if (val >= 75) return 'text-teal-700';
    if (val >= 50) return 'text-amber-700';
    return 'text-rose-700';
  };

  return (
    <div className="space-y-6 max-w-[1120px] mx-auto pb-16">
      {/* SECTION A: Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <div className="p-1.5 bg-teal-50 text-teal-700 rounded-lg border border-teal-200">
              <Sparkles size={20} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Proposal Intelligence
            </h1>
            <span className="ml-2 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-slate-100 text-slate-600 border border-slate-200">
              15-Category & Clarification Engine
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            Identify missing requirements, ask intelligent probing questions, and safeguard agency scope before sending.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <Printer size={14} />
            <span>Print Report</span>
          </button>
          {selectedPropId && mode === 'select' && (
            <Link
              to={`/proposals?id=${selectedPropId}`}
              className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors flex items-center gap-1.5 shadow-2xs"
            >
              <span>Edit in Builder</span>
              <ArrowRight size={13} />
            </Link>
          )}
        </div>
      </div>

      {/* Advisory Legal Disclaimer */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
        <ShieldAlert size={16} className="text-slate-500 mt-0.5 shrink-0" />
        <div className="leading-relaxed">
          <strong className="text-slate-800 font-semibold">Advisory Notice:</strong> The completeness score is advisory and does not constitute a legal certification or guarantee of project delivery. Use this analysis, recommended advice, and client probing questions to eliminate scope ambiguity.
        </div>
      </div>

      {/* SECTION B: Proposal Selection / Direct Entry Mode */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
        {/* Mode Switcher */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => { setMode('select'); if (selectedPropId) runAnalysisForSaved(selectedPropId); }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                mode === 'select'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Select Saved Proposal ({proposals.length})
            </button>
            <button
              type="button"
              onClick={() => setMode('direct')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                mode === 'direct'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Direct Content Entry / Text
            </button>
          </div>

          <div className="text-[11px] font-mono text-slate-500">
            Engine: <span className="font-semibold text-slate-700">{result?.analysisMethod || 'dealforge_heuristic_engine'}</span>
          </div>
        </div>

        {/* Mode 1: Select Existing Proposal */}
        {mode === 'select' ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex-1 min-w-[280px]">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Target Commercial Proposal
              </label>
              <select
                value={selectedPropId}
                onChange={(e) => {
                  setSelectedPropId(e.target.value);
                  runAnalysisForSaved(e.target.value);
                }}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-none focus:border-slate-900 bg-white"
              >
                {proposals.map((p) => {
                  const pTitle = p.title || p.project_title || p.name || 'Commercial Proposal';
                  const pCode = p.code || p.id || 'DF-2026';
                  const pVal = p.totalValueINR || p.price || 0;
                  return (
                    <option key={p.id} value={p.id}>
                      {pTitle} ({pCode}) — ₹{Number(pVal).toLocaleString()}
                    </option>
                  );
                })}
              </select>
            </div>

            <button
              type="button"
              onClick={() => runAnalysisForSaved(selectedPropId)}
              disabled={analyzing}
              className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 shadow-2xs disabled:opacity-50"
            >
              <RefreshCw size={14} className={analyzing ? 'animate-spin' : ''} />
              <span>{analyzing ? 'Auditing Proposal...' : 'Analyze Proposal'}</span>
            </button>
          </div>
        ) : (
          /* Mode 2: Direct Entry Form */
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Project Title</label>
                <input
                  type="text"
                  value={directForm.title}
                  onChange={(e) => setDirectForm({ ...directForm, title: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Commercial Price (₹)</label>
                <input
                  type="number"
                  value={directForm.price}
                  onChange={(e) => setDirectForm({ ...directForm, price: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Timeline</label>
                <input
                  type="text"
                  value={directForm.timeline}
                  onChange={(e) => setDirectForm({ ...directForm, timeline: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Scope of Work & Technical Responsibilities</label>
                <textarea
                  rows={3}
                  value={directForm.scope}
                  onChange={(e) => setDirectForm({ ...directForm, scope: e.target.value })}
                  placeholder="Describe included features and explicit out-of-scope exclusions..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900 font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Terms, Revisions & IP Clauses</label>
                <textarea
                  rows={3}
                  value={directForm.terms}
                  onChange={(e) => setDirectForm({ ...directForm, terms: e.target.value })}
                  placeholder="Detail revision limits, warranty duration, and IP ownership triggers..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900 font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  setDirectForm({
                    title: 'B2B Client Portal & Order Reconciliation',
                    price: '85000',
                    timeline: '10 Weeks from Kickoff',
                    scope: 'Included: User auth, billing sync, order history, and cloud API deployment.\n\nExclusions:\n- Native iOS/Android app\n- Third party SMS gateway charges',
                    terms: 'Includes 2 rounds of revisions. 30 days post-launch warranty. 100% IP transfers upon full payment settlement. 5 business days UAT acceptance inspection window.',
                    description: 'Modernization of client billing portal with automated reconciliation and ERP syncing.',
                  });
                }}
                className="text-[11px] font-medium text-teal-700 hover:underline"
              >
                + Load Comprehensive Sample Proposal
              </button>

              <button
                type="button"
                onClick={runAnalysisForDirect}
                disabled={analyzing}
                className="px-5 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-2 shadow-2xs disabled:opacity-50"
              >
                <RefreshCw size={14} className={analyzing ? 'animate-spin' : ''} />
                <span>{analyzing ? 'Analyzing Text...' : 'Analyze Direct Content'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Loading Skeleton */}
      {analyzing && !result && (
        <div className="p-16 text-center text-xs text-slate-500 font-mono bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
          <RefreshCw size={24} className="animate-spin text-teal-700 mx-auto" />
          <p className="font-semibold text-slate-700">Evaluating proposal across 15 commercial and legal scope categories...</p>
          <p className="text-[11px] text-slate-400">Formulating intelligent discovery questions and executive advice...</p>
        </div>
      )}

      {/* SECTION D: Completeness Overview Card */}
      {result && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-6 pb-6 border-b border-slate-100">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
                    Completeness Assessment
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                    overallStatus === 'EXCELLENT' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                    overallStatus === 'GOOD' ? 'bg-teal-50 text-teal-700 border border-teal-200' :
                    overallStatus === 'NEEDS_IMPROVEMENT' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                    'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}>
                    {overallStatus.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-xl font-bold text-slate-900">
                  {mode === 'select'
                    ? (currentProposal?.title || currentProposal?.project_title || 'Commercial Agreement')
                    : directForm.title}
                </div>
                <div className="text-xs text-slate-500">
                  {overallLabel} • Evaluated at {new Date(result.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>

              {/* Gauge Score Display */}
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-[11px] font-mono text-slate-400 uppercase font-semibold">Overall Score</div>
                  <div className="text-xs text-slate-500 font-mono">Weighted 100 pt Scale</div>
                </div>
                <div className="flex items-baseline gap-1 bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 font-mono tabular-nums">
                  <span className={`text-5xl font-black ${getScoreColor(score)}`}>{score}</span>
                  <span className="text-base text-slate-400 font-bold">/ 100</span>
                </div>
              </div>
            </div>

            {/* Metric Counters Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
              <div className="p-3.5 rounded-lg bg-emerald-50/60 border border-emerald-100">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1">
                  <CheckCircle2 size={14} className="text-emerald-700" />
                  <span>Complete Categories</span>
                </div>
                <div className="text-2xl font-bold font-mono text-emerald-900">
                  {metrics.completeCount} <span className="text-xs font-normal text-emerald-700">/ 15</span>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-amber-50/60 border border-amber-100">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 mb-1">
                  <AlertTriangle size={14} className="text-amber-700" />
                  <span>Needs Detail / Unclear</span>
                </div>
                <div className="text-2xl font-bold font-mono text-amber-900">
                  {metrics.unclearCount + metrics.incompleteCount}
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-rose-50/60 border border-rose-100">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800 mb-1">
                  <AlertCircle size={14} className="text-rose-700" />
                  <span>High Risk Findings</span>
                </div>
                <div className="text-2xl font-bold font-mono text-rose-900">
                  {metrics.highRiskCount}
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 mb-1">
                  <MessageSquare size={14} className="text-teal-700" />
                  <span>Probing Questions</span>
                </div>
                <div className="text-2xl font-bold font-mono text-teal-800">
                  {probingQuestions.length}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION: AI PROBING DISCOVERY QUESTIONS FOR CLIENT */}
          {probingQuestions.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg border border-indigo-200">
                    <MessageSquare size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      AI Probing Questions to Ask the Client ({probingQuestions.length})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Trained questions derived from identified scope gaps to clarify requirements before signing.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Priority Filter */}
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-medium">
                    {['all', 'Critical', 'High', 'Medium'].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setQuestionPriorityFilter(lvl)}
                        className={`px-2.5 py-1 rounded-md transition-all ${
                          questionPriorityFilter === lvl
                            ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {lvl === 'all' ? 'All' : lvl}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={copyAllQuestions}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors flex items-center gap-1.5 shadow-2xs"
                  >
                    <Copy size={13} />
                    <span>Copy All for Email</span>
                  </button>
                </div>
              </div>

              {/* Questions List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-indigo-100/70 text-indigo-900 uppercase">
                          {q.category}
                        </span>
                        {getRiskBadge(q.priority)}
                      </div>

                      <div className="text-xs font-bold text-slate-900 leading-snug">
                        "{q.question}"
                      </div>

                      <div className="p-2.5 rounded bg-white border border-slate-200 text-[11px] text-slate-600 space-y-1">
                        <div className="font-semibold text-slate-800 flex items-center gap-1">
                          <Users size={12} className="text-slate-400" />
                          <span>Target: {q.targetAudience || 'Client Stakeholder'}</span>
                        </div>
                        <p className="text-slate-500">{q.rationale}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex justify-end">
                      <button
                        type="button"
                        onClick={() => copyToClipboard(q.question, q.id)}
                        className="px-2.5 py-1 rounded text-[11px] font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1"
                      >
                        {copiedId === q.id ? (
                          <>
                            <CheckCheck size={12} className="text-emerald-700" />
                            <span className="text-emerald-700 font-semibold">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={12} />
                            <span>Copy Question</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION: EXECUTIVE COMMERCIAL & LEGAL ADVICE PANEL */}
          {strategicAdvice.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <div className="p-2 bg-amber-50 text-amber-700 rounded-lg border border-amber-200">
                  <Lightbulb size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Executive Strategic & Legal Advice ({strategicAdvice.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    High-impact tactical recommendations to defend agency margins and enforce client accountability.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {strategicAdvice.map((adv) => (
                  <div
                    key={adv.id}
                    className="p-4 rounded-xl border border-slate-200 bg-amber-50/30 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">{adv.title}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-100 text-amber-900 uppercase">
                          {adv.type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium leading-relaxed">{adv.advice}</p>
                    </div>

                    <div className="p-2.5 rounded bg-white border border-amber-200/80 text-[11px] text-amber-950">
                      <strong className="text-amber-900 block font-semibold mb-0.5">Commercial Impact:</strong>
                      {adv.impact}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION: INTERACTIVE ASK AI CONSULTANT */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="p-1.5 bg-teal-50 text-teal-700 rounded-lg">
                <Sparkles size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Ask DealForge AI for Custom Advisory or Client Questions
                </h3>
                <p className="text-xs text-slate-500">
                  Need specific phrasing for a difficult clause or client objection? Ask below.
                </p>
              </div>
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={() => setUserQuery('What payment schedule best protects agency cash flow?')}
                className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                💰 Best Payment Schedule?
              </button>
              <button
                type="button"
                onClick={() => setUserQuery('How do I politely explain out-of-scope exclusions to the client?')}
                className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                🛡️ Explaining Out-of-Scope Items
              </button>
              <button
                type="button"
                onClick={() => setUserQuery('What SLA warranty duration should I provide after production launch?')}
                className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                ⏱️ Warranty & SLA Terms
              </button>
            </div>

            {/* Ask AI Input */}
            <form onSubmit={handleAskAi} className="flex gap-2">
              <input
                type="text"
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                placeholder="Ask e.g. 'What questions should I ask about third-party API dependencies?'"
                className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
              />
              <button
                type="submit"
                disabled={askingAi || !userQuery.trim()}
                className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                {askingAi ? <RefreshCw size={13} className="animate-spin" /> : <Send size={13} />}
                <span>Ask AI</span>
              </button>
            </form>

            {/* AI Answers History */}
            {aiAnswers.length > 0 && (
              <div className="space-y-3 pt-2">
                {aiAnswers.map((item) => (
                  <div key={item.id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-slate-500 font-mono text-[10px]">
                      <span className="font-bold text-slate-700">Q: {item.question}</span>
                      <span>{item.timestamp}</span>
                    </div>
                    <p className="text-slate-800 leading-relaxed font-medium bg-white p-3 rounded border border-slate-200/80">
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SECTION F: Priority Actions Panel ("Apply to Proposal") */}
          {priorityActions.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-teal-50 text-teal-700 rounded-lg">
                    <Zap size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Recommended Priority Improvements ({priorityActions.length})
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Apply concrete clauses directly to resolve scope gaps and boost your score.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {priorityActions.map((action) => (
                  <div
                    key={action.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-bold text-slate-900">{action.title}</span>
                        {getRiskBadge(action.riskLevel)}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{action.recommendation}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">
                        Target Field: <strong className="text-slate-700">{action.fieldToUpdate}</strong>
                      </span>

                      <button
                        type="button"
                        onClick={() => handleApplySuggestion(action)}
                        disabled={applyingActionId === action.id}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors flex items-center gap-1.5 shadow-2xs disabled:opacity-50"
                      >
                        {applyingActionId === action.id ? (
                          <>
                            <RefreshCw size={12} className="animate-spin" />
                            <span>Applying...</span>
                          </>
                        ) : (
                          <>
                            <Check size={13} />
                            <span>Apply to Proposal</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION G: Contradictions & Risk Report */}
          {(contradictions.length > 0 || risks.length > 0) && (
            <div className="space-y-4">
              {/* Contradiction Alerts */}
              {contradictions.map((contra) => (
                <div
                  key={contra.id}
                  className="p-5 rounded-xl bg-rose-50/70 border border-rose-200 text-rose-950 space-y-3 shadow-2xs"
                >
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={18} className="text-rose-700 shrink-0" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-900">
                      Cross-Section Contradiction Detected: {contra.title}
                    </h4>
                  </div>

                  <p className="text-xs text-rose-900 leading-relaxed">{contra.explanation}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white/80 p-3 rounded-lg border border-rose-200">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-500 font-bold block mb-1">
                        Statement A ({contra.sectionsInvolved[0]})
                      </span>
                      <p className="text-slate-800 font-medium">{contra.contradictoryStatements[0]}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-500 font-bold block mb-1">
                        Statement B ({contra.sectionsInvolved[1] || 'Terms'})
                      </span>
                      <p className="text-slate-800 font-medium">{contra.contradictoryStatements[1]}</p>
                    </div>
                  </div>

                  <div className="text-xs text-rose-800 font-medium">
                    <strong>Suggested Correction:</strong> {contra.suggestedCorrection}
                  </div>
                </div>
              ))}

              {/* Critical Risks Overview */}
              {risks.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <ShieldAlert size={16} className="text-amber-700" />
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                      Commercial & Operational Risk Assessment ({risks.length})
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {risks.map((risk) => (
                      <div
                        key={risk.id}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900">{risk.title}</span>
                          {getRiskBadge(risk.severity)}
                        </div>
                        <p className="text-slate-600">{risk.explanation}</p>
                        <div className="p-2 rounded bg-white border border-slate-200 text-slate-700 font-medium">
                          <span className="text-[10px] font-mono text-slate-400 block font-bold uppercase mb-0.5">
                            Why it matters:
                          </span>
                          {risk.whyItMatters}
                        </div>
                        <div className="text-teal-800 font-medium">
                          <strong>Mitigation:</strong> {risk.recommendedAction}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SECTION E: 15-Category Commercial & Legal Analysis */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            {/* Filter Tabs Header */}
            <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Category Breakdown (15 Dimensions)
                </h3>
                <p className="text-xs text-slate-500">
                  Comprehensive audit examining both Agency protections and Client clarity.
                </p>
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setActiveFilter('all')}
                  className={`px-3 py-1 rounded-md transition-all ${
                    activeFilter === 'all'
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All (15)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFilter('complete')}
                  className={`px-3 py-1 rounded-md transition-all ${
                    activeFilter === 'complete'
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Complete ({metrics.completeCount})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFilter('attention')}
                  className={`px-3 py-1 rounded-md transition-all ${
                    activeFilter === 'attention'
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Needs Attention ({metrics.incompleteCount + metrics.unclearCount})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFilter('high_risk')}
                  className={`px-3 py-1 rounded-md transition-all ${
                    activeFilter === 'high_risk'
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  High Risk ({metrics.highRiskCount})
                </button>
              </div>
            </div>

            {/* Category Accordion Items */}
            <div className="divide-y divide-slate-100">
              {filteredCategories.map((cat, idx) => {
                const isExpanded = !!expandedCategories[cat.id];
                return (
                  <div key={cat.id} className="transition-colors">
                    {/* Category Header Row */}
                    <div
                      onClick={() => toggleCategory(cat.id)}
                      className="p-4 sm:px-6 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/70 select-none"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-mono text-slate-400 font-bold w-5">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-bold text-slate-900">{cat.name}</span>
                            {getStatusBadge(cat.status)}
                            {cat.riskLevel === 'HIGH' && getRiskBadge('HIGH')}
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                            {cat.explanation}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right font-mono text-xs">
                          <span className="font-bold text-slate-900">{cat.score}</span>
                          <span className="text-slate-400">/{cat.weight} pts</span>
                        </div>
                        {isExpanded ? (
                          <ChevronUp size={16} className="text-slate-400" />
                        ) : (
                          <ChevronDown size={16} className="text-slate-400" />
                        )}
                      </div>
                    </div>

                    {/* Category Expanded Details */}
                    {isExpanded && (
                      <div className="px-6 pb-6 pt-2 bg-slate-50/50 space-y-4 border-t border-slate-100 text-xs">
                        {/* Explanation */}
                        <div className="p-3.5 rounded-lg bg-white border border-slate-200 leading-relaxed text-slate-700">
                          {cat.explanation}
                        </div>

                        {/* Agency & Client Perspectives */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="p-3 rounded-lg bg-white border border-slate-200">
                            <div className="text-[10px] font-mono font-bold uppercase text-slate-400 mb-1">
                              Agency Perspective (Risk & Margin)
                            </div>
                            <p className="text-slate-700 font-medium leading-relaxed">
                              {cat.agencyPerspective || 'Ensures clear scope boundaries and protects unbilled labor.'}
                            </p>
                          </div>
                          <div className="p-3 rounded-lg bg-white border border-slate-200">
                            <div className="text-[10px] font-mono font-bold uppercase text-slate-400 mb-1">
                              Client Perspective (Clarity & ROI)
                            </div>
                            <p className="text-slate-700 font-medium leading-relaxed">
                              {cat.clientPerspective || 'Provides transparent understanding of project deliverables.'}
                            </p>
                          </div>
                        </div>

                        {/* Missing Information Items */}
                        {cat.missingInformation && cat.missingInformation.length > 0 && (
                          <div className="p-3.5 rounded-lg bg-rose-50/60 border border-rose-200">
                            <div className="text-[11px] font-bold text-rose-900 mb-1.5 flex items-center gap-1.5">
                              <AlertCircle size={13} className="text-rose-700" />
                              <span>Missing Information to Address:</span>
                            </div>
                            <ul className="space-y-1 text-rose-800 list-disc list-inside">
                              {cat.missingInformation.map((item, mIdx) => (
                                <li key={mIdx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Recommended Improvement & Apply Button */}
                        <div className="p-3.5 rounded-lg bg-teal-50/60 border border-teal-200 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex-1 min-w-[240px]">
                            <div className="text-[11px] font-bold text-teal-900 mb-0.5">
                              Recommended Action:
                            </div>
                            <p className="text-teal-800 leading-relaxed">
                              {cat.recommendedAction}
                            </p>
                          </div>

                          {cat.suggestedPatch && (
                            <button
                              type="button"
                              onClick={() => handleApplySuggestion({
                                id: `patch_${cat.id}`,
                                category: cat.name,
                                fieldToUpdate: cat.suggestedPatch.fieldToUpdate,
                                suggestedValue: cat.suggestedPatch.suggestedValue,
                              })}
                              disabled={applyingActionId === `patch_${cat.id}`}
                              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors flex items-center gap-1.5 shrink-0 shadow-2xs disabled:opacity-50"
                            >
                              <Check size={13} />
                              <span>{cat.suggestedPatch.actionLabel || 'Apply Fix to Proposal'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION H: Final Actions Footer */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-500">
              Analysis completed with DEALFORGE Proposal Intelligence Engine.
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (mode === 'select') runAnalysisForSaved(selectedPropId);
                  else runAnalysisForDirect();
                }}
                disabled={analyzing}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-2xs"
              >
                <RefreshCw size={13} className={analyzing ? 'animate-spin' : ''} />
                <span>Re-analyze Proposal</span>
              </button>

              {selectedPropId && mode === 'select' && (
                <Link
                  to={`/proposals?id=${selectedPropId}`}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors flex items-center gap-1.5 shadow-2xs"
                >
                  <span>Edit in Proposal Builder</span>
                  <ArrowRight size={13} />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
