import React, { useState, useEffect } from 'react';
import {
  GitPullRequestDraft,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Plus,
  Send,
  ArrowRight,
  Clock,
  ShieldCheck,
  Check,
  X,
} from 'lucide-react';
import { dealforgeApi } from '../services/dealforgeApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ChangeRequests() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [proposals, setProposals] = useState([]);
  const [changeRequests, setChangeRequests] = useState([]);
  const [selectedPropId, setSelectedPropId] = useState('');
  const [newRequirement, setNewRequirement] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitBox, setShowSubmitBox] = useState(false);

  const isAgency = user?.role === 'agency';

  const loadData = async () => {
    try {
      const [props, crs] = await Promise.all([
        dealforgeApi.getProposals(),
        dealforgeApi.getChangeRequests(),
      ]);
      setProposals(props || []);
      setChangeRequests(crs || []);
      if (props.length > 0 && !selectedPropId) {
        setSelectedPropId(props[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmitNewCR = async (e) => {
    e.preventDefault();
    if (!newRequirement.trim() || !selectedPropId) return;

    setSubmitting(true);
    try {
      const created = await dealforgeApi.createChangeRequest({
        proposalId: selectedPropId,
        requirementText: newRequirement.trim(),
        submittedBy: user?.name || (isAgency ? 'Aarav Mehta' : 'Sarah Jenkins'),
      });
      showToast(`Change request ${created.code} analyzed and submitted!`, 'success');
      setNewRequirement('');
      setShowSubmitBox(false);
      loadData();
    } catch (e) {
      showToast('Failed to submit change request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecision = async (crId, decision) => {
    try {
      await dealforgeApi.recordChangeRequestDecision(crId, decision);
      showToast(`Change request marked as "${decision}".`, 'success');
      loadData();
    } catch (e) {
      showToast('Could not record decision', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-[1100px]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <GitPullRequestDraft size={22} className="text-teal-700" />
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Intelligent Scope Change Request Detector
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            Automated semantic analysis comparing incoming client requests against approved contract baseline deliverables.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSubmitBox(!showSubmitBox)}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-2 shadow-xs whitespace-nowrap shrink-0"
        >
          <Plus size={14} />
          <span>+ Submit New Requirement</span>
        </button>
      </div>

      {/* Submit New Change Request Dropdown Box */}
      {showSubmitBox && (
        <form onSubmit={handleSubmitNewCR} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
              Submit In-Flight Project Scope Requirement
            </h3>
            <button
              type="button"
              onClick={() => setShowSubmitBox(false)}
              className="text-slate-400 hover:text-slate-600 text-xs font-mono"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Approved Agreement</label>
              <select
                value={selectedPropId}
                onChange={(e) => setSelectedPropId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900 bg-white"
              >
                {proposals.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Client Request / Requirement Description
            </label>
            <textarea
              rows={3}
              value={newRequirement}
              onChange={(e) => setNewRequirement(e.target.value)}
              placeholder="e.g. Integrate SMS notifications with Twilio for freight trucks..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900"
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50 transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Sparkles size={14} />
              <span>{submitting ? 'Analyzing Scope Creep...' : 'Run Scope Detection & Submit'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Change Requests Feed */}
      <div className="space-y-4">
        {changeRequests.map((cr) => {
          const isAdditional = cr.classification === 'additional_scope';
          const isIncluded = cr.classification === 'already_included';
          const isUnclear = cr.classification === 'unclear';

          return (
            <div
              key={cr.id}
              className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-xs"
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-slate-900">
                    {cr.code}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs text-slate-600 font-semibold">
                    {cr.proposalTitle}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Semantic Plain Colored Text */}
                  {isIncluded && (
                    <span className="text-emerald-700 text-xs font-semibold flex items-center gap-1 font-mono">
                      <CheckCircle2 size={13} />
                      Already Included in Scope
                    </span>
                  )}
                  {isAdditional && (
                    <span className="text-amber-700 text-xs font-semibold flex items-center gap-1 font-mono">
                      <AlertTriangle size={13} />
                      Additional / New Scope
                    </span>
                  )}
                  {isUnclear && (
                    <span className="text-slate-500 text-xs font-semibold flex items-center gap-1 font-mono">
                      <HelpCircle size={13} />
                      Unclear / Needs Clarification
                    </span>
                  )}
                  <span className="text-[11px] font-mono text-slate-400">
                    ({cr.confidenceScore}% confidence)
                  </span>
                </div>
              </div>

              {/* Requirement Text */}
              <div>
                <div className="text-[11px] font-mono text-slate-400 uppercase mb-1">
                  Requested Client Requirement
                </div>
                <p className="text-sm text-slate-800 font-medium leading-relaxed">
                  "{cr.requirementText}"
                </p>
                <div className="text-[11px] text-slate-400 mt-1 font-mono">
                  Submitted by {cr.submittedBy} on {new Date(cr.submittedAt).toLocaleDateString('en-GB')}
                </div>
              </div>

              {/* AI Reasoning & Commercial Impact */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-100 space-y-3 text-xs">
                <div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase">
                    AI Scope Boundary Evaluation
                  </div>
                  <p className="text-slate-700 mt-0.5 leading-relaxed">
                    {cr.aiReasoning}
                  </p>
                </div>

                {/* Suggested Impact */}
                <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-slate-200/60 font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Commercial Impact</span>
                    <strong className="text-slate-900 tabular-nums">
                      {cr.suggestedImpact?.budgetAddINR === 0
                        ? '₹0 (Zero Extra Charge)'
                        : `+₹${(cr.suggestedImpact?.budgetAddINR || 0).toLocaleString()}`}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Timeline Delta</span>
                    <strong className="text-slate-900 tabular-nums">
                      {cr.suggestedImpact?.timelineAddWeeks === 0
                        ? '0 Weeks (In-Flight)'
                        : `+${cr.suggestedImpact?.timelineAddWeeks} Weeks`}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Agency Decision Controls */}
              {isAgency && cr.agencyDecision === 'pending' && (
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500 font-medium">Agency Action:</span>
                  <div className="space-x-2">
                    <button
                      type="button"
                      onClick={() => handleDecision(cr.id, 'accepted')}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors"
                    >
                      Accept as In-Scope
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision(cr.id, 'quoted')}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                    >
                      Quote Additional Scope (+₹{(cr.suggestedImpact?.budgetAddINR || 0).toLocaleString()})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision(cr.id, 'declined')}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                    >
                      Decline / Out-of-Scope
                    </button>
                  </div>
                </div>
              )}

              {cr.agencyDecision !== 'pending' && (
                <div className="text-xs text-slate-500 pt-1 font-mono">
                  Agency Decision: <strong className="text-slate-800 uppercase font-semibold">[{cr.agencyDecision}]</strong>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
