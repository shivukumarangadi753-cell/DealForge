import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  FolderLock,
  GitPullRequestDraft,
  CheckCircle2,
  Clock,
  ArrowRight,
  Shield,
  KeyRound,
  ExternalLink,
} from 'lucide-react';
import { dealforgeApi } from '../services/dealforgeApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ClientPortal() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [proposals, setProposals] = useState([]);
  const [dealRooms, setDealRooms] = useState([]);
  const [agencyProfile, setAgencyProfile] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const [props, rooms, profile] = await Promise.all([
          dealforgeApi.getProposals(),
          dealforgeApi.getDealRooms(),
          dealforgeApi.getAgencyProfile(),
        ]);
        setProposals(props || []);
        setDealRooms(rooms || []);
        setAgencyProfile(profile || null);
      } catch (e) {
        console.error(e);
      }
    }
    load();
  }, []);

  const handleProposalAction = (propId, action) => {
    if (action === 'accept') {
      navigate('/otp-verification');
    } else {
      showToast(`Recorded "${action}" response for proposal.`, 'info');
    }
  };

  return (
    <div className="space-y-8 max-w-[1200px]">
      {/* Header Banner */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-1">
          Client Organization Portal
        </h1>
        <p className="text-sm text-slate-600">
          Welcome back, {user?.name || 'Sarah Jenkins'}. Review agreements, execute milestones with OTP sign-off, and monitor your active project Deal Rooms.
        </p>
      </div>

      {/* Partner Agency Summary */}
      {agencyProfile && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-6 shadow-xs">
          <div>
            <div className="text-[10px] font-mono text-teal-700 uppercase tracking-wider font-semibold">
              Assigned IT Engineering Partner
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              {agencyProfile.name}
            </h2>
            <p className="text-xs text-slate-600 max-w-[560px] mt-1">
              {agencyProfile.tagline} • ISO 27001 & AWS Certified Consulting Partner
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/capability-passport"
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors flex items-center gap-1.5"
            >
              <span>View Verified Dossier</span>
              <ExternalLink size={12} />
            </Link>
          </div>
        </div>
      )}

      {/* Received Proposals Section */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Commercial Proposals Awaiting Review</h3>
            <p className="text-xs text-slate-500">Structured deliverables and payment milestone agreements</p>
          </div>
          <span className="font-mono text-xs text-slate-400">
            {proposals.length} agreements
          </span>
        </div>

        <div className="space-y-3">
          {proposals.map((prop) => (
            <div
              key={prop.id}
              className="p-5 rounded-lg border border-slate-200 bg-slate-50/30 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-slate-900">{prop.title}</h4>
                  <span className="font-mono text-[11px] text-slate-400">({prop.code})</span>
                  <span className={`text-xs font-semibold font-mono ${
                    prop.status === 'accepted' ? 'text-emerald-700' : 'text-amber-700'
                  }`}>
                    {prop.status === 'accepted' ? '• Accepted & Sealed' : '• Pending Approval'}
                  </span>
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  Timeline: <strong>{prop.timeline}</strong> • Value: <strong className="font-mono">₹{Number(prop.totalValueINR || prop.price || 0).toLocaleString()}</strong>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`/proposals?id=${prop.id}`}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  View Details
                </Link>

                {prop.status !== 'accepted' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleProposalAction(prop.id, 'request_changes')}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-amber-300 text-amber-800 hover:bg-amber-50 transition-colors"
                    >
                      Request Revisions
                    </button>
                    <button
                      type="button"
                      onClick={() => handleProposalAction(prop.id, 'accept')}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <KeyRound size={13} />
                      <span>Authorize with OTP</span>
                    </button>
                  </>
                )}

                {prop.status === 'accepted' && (
                  <Link
                    to="/deal-rooms"
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors flex items-center gap-1 shadow-xs"
                  >
                    <FolderLock size={13} />
                    <span>Enter Deal Room</span>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Deal Rooms & Scope Management Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Deal Rooms */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FolderLock size={16} className="text-teal-700" />
                <h3 className="text-sm font-bold text-slate-900">Active Project Deal Rooms</h3>
              </div>
              <Link to="/deal-rooms" className="text-xs font-semibold text-teal-700 hover:underline">
                View all
              </Link>
            </div>

            <div className="space-y-2.5">
              {dealRooms.map((dr) => (
                <div key={dr.id} className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-slate-900">{dr.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {dr.documents?.length || 0} sealed documents • {dr.comments?.length || 0} messages
                    </div>
                  </div>
                  <Link
                    to={`/deal-rooms?id=${dr.id}`}
                    className="px-2.5 py-1 rounded text-xs font-semibold border border-slate-200 hover:bg-slate-100 transition-colors"
                  >
                    Open
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Change Request Box */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <GitPullRequestDraft size={16} className="text-teal-700" />
                <h3 className="text-sm font-bold text-slate-900">Project Scope Governance</h3>
              </div>
              <Link to="/change-requests" className="text-xs font-semibold text-teal-700 hover:underline">
                History
              </Link>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Submit additions or requirements adjustments. AI analyzes requests against baseline deliverables to prevent delivery disputes.
            </p>
          </div>

          <Link
            to="/change-requests"
            className="w-full py-2.5 rounded-lg text-center text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs"
          >
            Submit Scope Change Request
          </Link>
        </div>
      </div>
    </div>
  );
}
