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
} from 'lucide-react';
import { dealforgeApi } from '../services/dealforgeApi';
import { useToast } from '../context/ToastContext';

export default function CompletenessChecker() {
  const [searchParams] = useSearchParams();
  const initialPropId = searchParams.get('proposalId');
  const { showToast } = useToast();

  const [proposals, setProposals] = useState([]);
  const [selectedPropId, setSelectedPropId] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const list = await dealforgeApi.getProposals();
        const safeList = Array.isArray(list) ? list : [];
        setProposals(safeList);
        if (safeList.length > 0) {
          const toSelect = initialPropId || safeList[0].id;
          setSelectedPropId(toSelect);
          runAnalysisFor(toSelect, safeList);
        }
      } catch (e) {
        console.error(e);
      }
    }
    load();
  }, [initialPropId]);

  const runAnalysisFor = async (propId, listToUse) => {
    const pList = listToUse || proposals;
    const prop = pList.find((p) => p.id === propId || p.code === propId);
    if (!prop) return;

    setAnalyzing(true);
    setResult(null);

    try {
      const data = await dealforgeApi.checkProposalCompleteness(prop);
      if (data) {
        setResult(data);
      }
    } catch (e) {
      showToast('Completeness audit failed to execute', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSelectChange = (e) => {
    const id = e.target.value;
    setSelectedPropId(id);
    runAnalysisFor(id);
  };

  const currentProposal = proposals.find((p) => p.id === selectedPropId) || proposals[0];

  // Safe normalized fields from result
  const missingItems = result
    ? (Array.isArray(result.missingItems) ? result.missingItems : Array.isArray(result.missingInformation) ? result.missingInformation : [])
    : [];

  const vagueClauses = result
    ? (Array.isArray(result.vagueClauses) ? result.vagueClauses : Array.isArray(result.risks) ? result.risks : [])
    : [];

  const recommendations = result
    ? (Array.isArray(result.recommendations) ? result.recommendations : Array.isArray(result.suggestedImprovements) ? result.suggestedImprovements : [])
    : [];

  const score = result ? (Number(result.score) || 85) : 85;
  const status = result?.status || (result?.isComplete ? 'Comprehensive' : 'Advisory Action Required');

  const formattedTime = result?.timestamp
    ? new Date(result.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="space-y-6 max-w-[1080px]">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={22} className="text-teal-700" />
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Requirement Completeness Checker
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-600">
          Advisory AI analysis inspecting project proposals for vague scope clauses, missing milestones, and unmitigated commercial risks.
        </p>
      </div>

      {/* Advisory Disclaimer Notice */}
      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
        <ShieldAlert size={16} className="text-slate-500 mt-0.5 shrink-0" />
        <div>
          <strong className="text-slate-800">Advisory Disclaimer:</strong> Completeness analysis provides heuristic scope suggestions and clarity benchmarks. It does not constitute formal legal counsel or guarantee dispute indemnity.
        </div>
      </div>

      {/* Selector & Actions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex-1 min-w-[280px]">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Target Commercial Proposal
          </label>
          <select
            value={selectedPropId}
            onChange={handleSelectChange}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-none focus:border-slate-900 bg-white"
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
          onClick={() => runAnalysisFor(selectedPropId)}
          disabled={analyzing}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 shadow-xs"
        >
          <RefreshCw size={14} className={analyzing ? 'animate-spin' : ''} />
          <span>{analyzing ? 'Auditing Proposal...' : 'Re-run Analysis'}</span>
        </button>
      </div>

      {/* Loading Skeleton */}
      {analyzing && !result && (
        <div className="p-12 text-center text-xs text-slate-400 font-mono bg-white rounded-xl border border-slate-200">
          <RefreshCw size={20} className="animate-spin text-teal-700 mx-auto mb-2" />
          <span>Evaluating proposal across 12 commercial and legal scope dimensions...</span>
        </div>
      )}

      {/* Analysis Results View */}
      {result && (
        <div className="space-y-6">
          {/* Score Header Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-6 shadow-xs">
            <div className="space-y-1">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                Overall Completeness Readiness
              </span>
              <div className="text-base font-bold text-slate-900">
                {currentProposal?.title || currentProposal?.project_title || 'Commercial Project Agreement'}
              </div>
              <div className="text-xs text-slate-500">
                Status: <strong className="text-teal-700">{status}</strong> • Audited at {formattedTime}
              </div>
            </div>

            <div className="flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-5xl font-bold text-slate-900">{score}</span>
              <span className="text-base text-slate-400">/ 100</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Missing Information Flags */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <AlertTriangle size={16} className="text-amber-700" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                  Identified Omissions & Gaps ({missingItems.length})
                </h3>
              </div>

              {missingItems.length === 0 ? (
                <div className="text-xs text-slate-500 py-4 text-center">
                  No critical information omissions detected in baseline scope.
                </div>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {missingItems.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 p-2.5 rounded bg-amber-50/50 border border-amber-100 text-amber-900">
                      <span className="font-mono font-bold text-amber-700 shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Unclear Language Flags */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <HelpCircle size={16} className="text-teal-700" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                  Ambiguous Clauses & Risks ({vagueClauses.length})
                </h3>
              </div>

              {vagueClauses.length === 0 ? (
                <div className="text-xs text-slate-500 py-4 text-center">
                  No vague clauses detected.
                </div>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {vagueClauses.map((clause, i) => (
                    <li key={i} className="flex items-start gap-2 p-2.5 rounded bg-slate-50 border border-slate-100 text-slate-700">
                      <span className="font-mono font-bold text-teal-700 shrink-0">•</span>
                      <span>{clause}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Recommended Additions */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <CheckCircle2 size={16} className="text-emerald-700" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                Advisory Recommendations to Protect Agency Scope
              </h3>
            </div>

            {recommendations.length === 0 ? (
              <div className="text-xs text-slate-500 py-2">
                Proposal scope is structured cleanly.
              </div>
            ) : (
              <div className="space-y-2 text-xs">
                {recommendations.map((rec, i) => (
                  <div key={i} className="p-3 rounded-lg border border-slate-100 bg-slate-50/40 text-slate-800">
                    {rec}
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <Link
                to={`/proposals?id=${selectedPropId}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-teal-700 transition-colors"
              >
                <span>Edit Proposal to Address Gaps</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
