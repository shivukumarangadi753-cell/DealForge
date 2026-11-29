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
        setProposals(list || []);
        if (list.length > 0) {
          const toSelect = initialPropId || list[0].id;
          setSelectedPropId(toSelect);
          runAnalysisFor(toSelect, list);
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
      setResult(data);
    } catch (e) {
      showToast('Completeness audit failed', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSelectChange = (e) => {
    const id = e.target.value;
    setSelectedPropId(id);
    runAnalysisFor(id);
  };

  const currentProposal = proposals.find((p) => p.id === selectedPropId);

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
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex-1 min-w-[280px]">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Target Commercial Proposal
          </label>
          <select
            value={selectedPropId}
            onChange={handleSelectChange}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-none focus:border-slate-900 bg-white"
          >
            {proposals.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.code}) — ₹{Number(p.totalValueINR || p.price || 0).toLocaleString()}
              </option>
            ))}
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

      {/* Analysis Results View */}
      {result && (
        <div className="space-y-6">
          {/* Score Header Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                Overall Completeness Readiness
              </span>
              <div className="text-base font-bold text-slate-900">
                {currentProposal?.title}
              </div>
              <div className="text-xs text-slate-500">
                Status: <strong className="text-teal-700">{result.status}</strong> • Audited at {new Date(result.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>

            <div className="flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-5xl font-bold text-slate-900">{result.score}</span>
              <span className="text-base text-slate-400">/ 100</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Missing Information Flags */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <AlertTriangle size={16} className="text-amber-700" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                  Identified Gaps ({result.missingItems?.length || 0})
                </h3>
              </div>

              {result.missingItems?.length === 0 ? (
                <div className="text-xs text-slate-500 py-4 text-center">
                  No critical information omissions detected.
                </div>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {result.missingItems.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 p-2.5 rounded bg-amber-50/50 border border-amber-100 text-amber-900">
                      <span className="font-mono font-bold text-amber-700 shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Unclear Language Flags */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <HelpCircle size={16} className="text-teal-700" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                  Ambiguous Clauses ({result.vagueClauses?.length || 0})
                </h3>
              </div>

              <ul className="space-y-2.5 text-xs">
                {result.vagueClauses.map((clause, i) => (
                  <li key={i} className="flex items-start gap-2 p-2.5 rounded bg-slate-50 border border-slate-100 text-slate-700">
                    <span className="font-mono font-bold text-teal-700 shrink-0">•</span>
                    <span>{clause}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Recommended Additions */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <CheckCircle2 size={16} className="text-emerald-700" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                Advisory Recommendations to Protect Agency Scope
              </h3>
            </div>

            <div className="space-y-2 text-xs">
              {result.recommendations?.map((rec, i) => (
                <div key={i} className="p-3 rounded-lg border border-slate-100 bg-slate-50/40 text-slate-800">
                  {rec}
                </div>
              ))}
            </div>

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
