import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Award,
  Sparkles,
  FolderLock,
  GitPullRequestDraft,
  ArrowRight,
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dealforgeApi } from '../services/dealforgeApi';

export default function AgencyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [proposals, setProposals] = useState([]);
  const [dealRooms, setDealRooms] = useState([]);
  const [changeRequests, setChangeRequests] = useState([]);
  const [agencyProfile, setAgencyProfile] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [props, rooms, crs, profile] = await Promise.all([
          dealforgeApi.getProposals(),
          dealforgeApi.getDealRooms(),
          dealforgeApi.getChangeRequests(),
          dealforgeApi.getAgencyProfile(),
        ]);
        setProposals(props || []);
        setDealRooms(rooms || []);
        setChangeRequests(crs || []);
        setAgencyProfile(profile || null);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Compute metrics
  const totalProposals = proposals.length;
  const pendingProposals = proposals.filter((p) => p.status === 'sent' || p.status === 'draft').length;
  const acceptedProjects = proposals.filter((p) => p.status === 'accepted').length;
  const activeRoomsCount = dealRooms.filter((r) => r.status === 'active' || r.status === 'negotiation').length;
  const openCRs = changeRequests.filter((cr) => cr.status === 'pending_agency').length;

  // Compute profile readiness percentage
  let passportPercent = 60;
  if (agencyProfile) {
    if (agencyProfile.services?.length >= 3) passportPercent += 15;
    if (agencyProfile.caseStudies?.length >= 1) passportPercent += 15;
    if (agencyProfile.certifications?.length >= 1) passportPercent += 10;
  }
  passportPercent = Math.min(passportPercent, 100);

  // Status text styles (semantic plain text, never pill badges)
  const getStatusText = (status) => {
    switch (status) {
      case 'accepted':
        return <span className="text-emerald-700 font-semibold text-xs">Accepted</span>;
      case 'sent':
        return <span className="text-amber-700 font-semibold text-xs">Pending Review</span>;
      case 'changes_requested':
        return <span className="text-amber-700 font-semibold text-xs">Changes Requested</span>;
      case 'rejected':
        return <span className="text-red-700 font-semibold text-xs">Rejected</span>;
      default:
        return <span className="text-slate-500 font-medium text-xs">Draft</span>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Section */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-1">
          Agency Command Center
        </h1>
        <p className="text-sm text-slate-600 mb-5">
          Welcome back, {user?.name || 'Aarav Mehta'}. Here is your current B2B pipeline and agreement status.
        </p>

        {/* 3 Inline Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/proposals?new=1"
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-2 shadow-xs whitespace-nowrap shrink-0"
          >
            <span>+ Create Proposal</span>
          </Link>
          <Link
            to="/capability-passport"
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 transition-colors flex items-center gap-2 shadow-xs whitespace-nowrap shrink-0"
          >
            <Award size={14} className="text-teal-700" />
            <span>Capability Passport</span>
          </Link>
          <Link
            to="/completeness-checker"
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 transition-colors flex items-center gap-2 shadow-xs whitespace-nowrap shrink-0"
          >
            <Sparkles size={14} className="text-teal-700" />
            <span>AI Auditor</span>
          </Link>
        </div>
      </div>

      {/* 5-Card 3-Column KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Card 1: Total Proposals */}
        <div
          onClick={() => navigate('/proposals')}
          className="cursor-pointer bg-white rounded-xl border border-slate-200 p-6 min-h-[156px] flex flex-col justify-between hover:border-slate-300 hover:shadow-xs transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Total Proposals</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
              <FileText size={16} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold font-mono text-slate-900 tabular-nums">
              {totalProposals}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {pendingProposals} pending client review
            </div>
          </div>
        </div>

        {/* Card 2: Accepted Projects */}
        <div
          onClick={() => navigate('/proposals?status=accepted')}
          className="cursor-pointer bg-white rounded-xl border border-slate-200 p-6 min-h-[156px] flex flex-col justify-between hover:border-slate-300 hover:shadow-xs transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Accepted Projects</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700">
              <ShieldCheck size={16} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold font-mono text-slate-900 tabular-nums">
              {acceptedProjects}
            </div>
            <div className="text-xs text-emerald-700 font-medium mt-1">
              Active client contracts
            </div>
          </div>
        </div>

        {/* Card 3: Active Deal Rooms */}
        <div
          onClick={() => navigate('/deal-rooms')}
          className="cursor-pointer bg-white rounded-xl border border-slate-200 p-6 min-h-[156px] flex flex-col justify-between hover:border-slate-300 hover:shadow-xs transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Active Deal Rooms</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-700">
              <FolderLock size={16} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold font-mono text-slate-900 tabular-nums">
              {activeRoomsCount}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Shared collaboration spaces
            </div>
          </div>
        </div>

        {/* Card 4: Change Requests */}
        <div
          onClick={() => navigate('/change-requests')}
          className="cursor-pointer bg-white rounded-xl border border-slate-200 p-6 min-h-[156px] flex flex-col justify-between hover:border-slate-300 hover:shadow-xs transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Change Requests</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
              <GitPullRequestDraft size={16} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold font-mono text-slate-900 tabular-nums">
              {changeRequests.length}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {openCRs} awaiting agency decision
            </div>
          </div>
        </div>

        {/* Card 5: Passport Completion */}
        <div
          onClick={() => navigate('/capability-passport')}
          className="cursor-pointer bg-white rounded-xl border border-slate-200 p-6 min-h-[156px] flex flex-col justify-between hover:border-slate-300 hover:shadow-xs transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Passport Completion</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-700">
              <Award size={16} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold font-mono text-teal-700 tabular-nums">
              {passportPercent}%
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Capability profile readiness
            </div>
          </div>
        </div>
      </div>

      {/* Recent Proposals Table */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Commercial Proposals</h2>
            <p className="text-xs text-slate-500">Live agreement pipeline awaiting execution or sign-off</p>
          </div>
          <Link
            to="/proposals"
            className="text-xs font-semibold text-slate-900 hover:text-teal-700 transition-colors flex items-center gap-1"
          >
            <span>View All Proposals</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-mono uppercase text-[11px]">
                <th className="py-3 font-semibold">Proposal & Code</th>
                <th className="py-3 font-semibold">Client Organization</th>
                <th className="py-3 font-semibold">Value (INR)</th>
                <th className="py-3 font-semibold">Status</th>
                <th className="py-3 font-semibold">Updated</th>
                <th className="py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {proposals.slice(0, 5).map((prop) => (
                <tr key={prop.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 pr-4">
                    <Link to={`/proposals?id=${prop.id}`} className="font-semibold text-slate-900 hover:text-teal-700">
                      {prop.title}
                    </Link>
                    <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                      {prop.code} • v{prop.version || 1}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-slate-700">
                    <div>{prop.clientName}</div>
                    <div className="text-[11px] text-slate-400">{prop.clientContact}</div>
                  </td>
                  <td className="py-3.5 pr-4 font-mono font-semibold tabular-nums text-slate-900">
                    ₹{Number(prop.totalValueINR || prop.price || 0).toLocaleString()}
                  </td>
                  <td className="py-3.5 pr-4">
                    {getStatusText(prop.status)}
                  </td>
                  <td className="py-3.5 pr-4 font-mono text-slate-500 tabular-nums">
                    {new Date(prop.updatedAt || Date.now()).toLocaleDateString('en-GB')}
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap">
                    <Link
                      to={`/proposals?id=${prop.id}`}
                      className="px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors font-semibold"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2-Column Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scope Change Notifications (Left) */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <GitPullRequestDraft size={16} className="text-teal-700" />
                <h3 className="text-sm font-bold text-slate-900">Scope Change Notifications</h3>
              </div>
              <Link to="/change-requests" className="text-xs font-semibold text-teal-700 hover:underline">
                View all
              </Link>
            </div>

            <div className="space-y-3">
              {changeRequests.slice(0, 3).map((cr) => (
                <div key={cr.id} className="p-3 rounded-lg border border-slate-100 bg-slate-50/50 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-bold text-slate-900">{cr.code}</span>
                    <span className={`font-semibold ${
                      cr.classification === 'already_included' ? 'text-emerald-700' :
                      cr.classification === 'additional_scope' ? 'text-amber-700' : 'text-slate-500'
                    }`}>
                      {cr.classification === 'already_included' ? 'Already Included' : 'Additional Scope'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 line-clamp-2">
                    "{cr.requirementText}"
                  </p>
                  <div className="text-[11px] text-slate-400">
                    From {cr.clientName} • Impact: +₹{(cr.suggestedImpact?.budgetAddINR || 0).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Deal Room Activity Feed (Right) */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FolderLock size={16} className="text-teal-700" />
                <h3 className="text-sm font-bold text-slate-900">Deal Room Recent Activity</h3>
              </div>
              <Link to="/deal-rooms" className="text-xs font-semibold text-teal-700 hover:underline">
                Open rooms
              </Link>
            </div>

            <div className="space-y-3">
              {dealRooms[0]?.activityTimeline?.slice(0, 4).map((act, i) => (
                <div key={i} className="flex items-start gap-3 text-xs border-b border-slate-100 pb-2.5 last:border-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <div className="font-semibold text-slate-900">{act.event}</div>
                    <div className="text-slate-500 text-[11px]">By {act.user}</div>
                  </div>
                  <div className="font-mono text-[11px] text-slate-400 shrink-0">
                    {act.time}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
