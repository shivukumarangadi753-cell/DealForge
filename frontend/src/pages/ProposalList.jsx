import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Plus,
  ArrowLeft,
  Sparkles,
  Save,
  Send,
  Eye,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Home,
  ChevronRight,
  PlusCircle,
  Printer,
  Copy,
  FolderLock,
} from 'lucide-react';
import { dealforgeApi } from '../services/dealforgeApi';
import { useToast } from '../context/ToastContext';

export default function ProposalList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const isNew = searchParams.get('new') === '1';
  const editingId = searchParams.get('id');
  const activeStatusFilter = searchParams.get('status') || 'all';

  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('editor'); // 'editor' | 'preview'
  const serviceBlocks = dealforgeApi.getServiceBlocks();

  // Active form state for editing / new
  const [formData, setFormData] = useState({
    title: 'New Commercial Software Proposal',
    clientName: 'FinCorp Global Technologies Ltd.',
    clientContact: 'Sarah Jenkins',
    clientEmail: 'sarah@fincorp.io',
    timeline: '8 Weeks',
    currency: 'INR',
    description: 'High-throughput architecture modernization and API integration delivery.',
    requirements: [
      'Zero downtime database migration pipeline',
      'Event-driven message queues handling 10,000 TPS',
      'End-to-end automated integration tests and OpenAPI documentation',
    ],
    deliverables: [
      { name: 'System Architecture Document & Threat Model', week: 'Week 2', criteria: 'Signed off by client tech lead' },
      { name: 'Core Microservices & APIs', week: 'Week 6', criteria: 'Passing 100% CI/CD test automation' },
      { name: 'Production Cutover & Verification', week: 'Week 8', criteria: 'Zero error rate in staging load test' },
    ],
    milestones: [
      { name: 'Deposit & Architecture Approval', percentage: 30, condition: 'Upon agreement execution' },
      { name: 'Core APIs & Sandbox Delivery', percentage: 40, condition: 'Upon delivery to staging sandbox' },
      { name: 'Final Cutover & Acceptance', percentage: 30, condition: 'Upon production sign-off' },
    ],
    terms: 'Payment Net 15 days from milestone completion. All scope adjustments must be filed through DEALFORGE Change Request detector.',
    servicesList: [
      { name: 'Cloud-Native REST & GraphQL APIs', amount: 320000 },
      { name: 'Discovery & Architectural Blueprint', amount: 150000 },
    ],
  });

  const loadProposals = async () => {
    try {
      const list = await dealforgeApi.getProposals();
      setProposals(list || []);
      if (editingId) {
        const found = list.find((p) => p.id === editingId || p.code === editingId);
        if (found) {
          setFormData({
            ...found,
            servicesList: found.servicesList || [
              { name: 'Core Engineering Scope', amount: found.totalValueINR || found.price || 450000 },
            ],
          });
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProposals();
  }, [editingId]);

  // Compute live subtotal & milestone amounts
  const subtotal = formData.servicesList.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const milestoneSum = formData.milestones.reduce((acc, curr) => acc + (Number(curr.percentage) || 0), 0);
  const isMilestoneValid = milestoneSum === 100;

  // Filter proposals
  const filteredProposals = proposals.filter((p) => {
    if (activeStatusFilter === 'all') return true;
    return p.status === activeStatusFilter;
  });

  const handleSaveProposal = async () => {
    if (!isMilestoneValid) {
      showToast('Payment milestone percentages must equal exactly 100%.', 'error');
      return;
    }

    try {
      if (editingId) {
        await dealforgeApi.updateProposal(editingId, {
          ...formData,
          totalValueINR: subtotal,
        });
        showToast('Proposal updated successfully!', 'success');
      } else {
        const created = await dealforgeApi.createProposal({
          ...formData,
          totalValueINR: subtotal,
        });
        showToast(`Proposal ${created.code} drafted successfully!`, 'success');
        navigate(`/proposals?id=${created.id}`);
      }
      loadProposals();
    } catch (e) {
      showToast('Failed to save proposal', 'error');
    }
  };

  const handleSendToClient = async () => {
    if (!isMilestoneValid) {
      showToast('Payment milestone sum must equal 100% before sending.', 'error');
      return;
    }
    const propId = editingId || (proposals[0] && proposals[0].id);
    if (!propId) return;

    await dealforgeApi.updateProposal(propId, { status: 'sent' });
    showToast(`Proposal dispatched to ${formData.clientEmail} via secure link!`, 'success');
    navigate('/proposals');
    loadProposals();
  };

  const handleInsertServiceBlock = (sb) => {
    setFormData((prev) => ({
      ...prev,
      servicesList: [...prev.servicesList, { name: sb.name, amount: sb.defaultPriceINR }],
    }));
    showToast(`Added block: "${sb.name}"`, 'info');
  };

  // Status text styles (plain colored text, never pill badges)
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

  // If in Builder/Editor or Preview mode
  if (isNew || editingId) {
    return (
      <div className="space-y-6">
        {/* Breadcrumb at Top */}
        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
          <Link to="/" className="hover:text-slate-900 transition-colors flex items-center gap-1">
            <Home size={13} />
          </Link>
          <ChevronRight size={12} />
          <Link to="/dashboard" className="hover:text-slate-900 transition-colors">
            Agency Dashboard
          </Link>
          <ChevronRight size={12} />
          <Link to="/proposals" className="hover:text-slate-900 transition-colors">
            Commercial Proposals
          </Link>
          {editingId && (
            <>
              <ChevronRight size={12} />
              <span className="text-slate-900 font-semibold">{formData.code || editingId}</span>
            </>
          )}
        </div>

        {/* Builder Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <Link
              to="/proposals"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back to Commercial Proposals</span>
            </Link>

            <div className="h-4 w-px bg-slate-200" />

            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="text-lg font-bold text-slate-900 bg-transparent border-0 focus:outline-none focus:ring-0 p-0 max-w-[400px]"
              placeholder="Proposal Title..."
            />
          </div>

          <div className="flex items-center gap-3">
            {/* Editor / Preview Segmented Toggle */}
            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('editor')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-all whitespace-nowrap shrink-0 ${
                  viewMode === 'editor'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => setViewMode('preview')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-all whitespace-nowrap shrink-0 ${
                  viewMode === 'preview'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Preview Mode
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate(`/completeness-checker?proposalId=${editingId || ''}`)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Sparkles size={14} className="text-teal-700" />
              <span>Analyze Proposal</span>
            </button>

            <button
              type="button"
              onClick={handleSaveProposal}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs"
            >
              <Save size={14} />
              <span>Save</span>
            </button>

            <button
              type="button"
              onClick={handleSendToClient}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs"
            >
              <Send size={14} />
              <span>Send to Client</span>
            </button>
          </div>
        </div>

        {/* VIEW MODE: PREVIEW */}
        {viewMode === 'preview' ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-12 max-w-[960px] mx-auto shadow-xs space-y-10">
            {/* Header */}
            <div className="flex justify-between items-start border-b border-slate-200 pb-8">
              <div>
                <div className="text-xs font-mono text-slate-400 mb-1">
                  {formData.code || 'DF-2026-DRAFT'} • v{formData.version || 1}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
                  {formData.title}
                </h1>
                <p className="text-xs text-slate-500 max-w-[540px]">
                  {formData.description}
                </p>
              </div>

              <div className="text-right font-mono tabular-nums">
                <div className="text-xs text-slate-400">Total Agreed Value</div>
                <div className="text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
                  ₹{subtotal.toLocaleString()}
                </div>
                <div className="text-[11px] text-teal-700 font-sans mt-1">
                  {formData.timeline} Duration
                </div>
              </div>
            </div>

            {/* Parties */}
            <div className="grid grid-cols-2 gap-8 text-xs border-b border-slate-100 pb-6">
              <div>
                <div className="text-slate-400 font-mono uppercase text-[10px] mb-1">Prepared For</div>
                <div className="font-bold text-slate-900">{formData.clientName}</div>
                <div className="text-slate-600">{formData.clientContact}</div>
                <div className="text-slate-500 font-mono">{formData.clientEmail}</div>
              </div>
              <div>
                <div className="text-slate-400 font-mono uppercase text-[10px] mb-1">Authoring Agency</div>
                <div className="font-bold text-slate-900">Apex Software Studio</div>
                <div className="text-slate-600">Aarav Mehta (Managing Partner)</div>
                <div className="text-slate-500 font-mono">aarav@apexsoftware.io</div>
              </div>
            </div>

            {/* Scope Requirements */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono mb-3">
                1. Project Scope & Functional Requirements
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 list-disc list-inside">
                {formData.requirements.map((req, i) => (
                  <li key={i}>{req}</li>
                ))}
              </ul>
            </div>

            {/* Services & Deliverables */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono mb-3">
                2. Deliverables & Acceptance Criteria
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200">
                  <thead className="bg-slate-50 font-mono text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Deliverable</th>
                      <th className="py-2.5 px-3">Target Phase</th>
                      <th className="py-2.5 px-3">Acceptance Benchmark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {formData.deliverables.map((del, i) => (
                      <tr key={i}>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">{del.name}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-500">{del.week}</td>
                        <td className="py-2.5 px-3 text-slate-600">{del.criteria}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Milestones */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono mb-3">
                3. Payment Milestones (Net 15 Days)
              </h3>
              <div className="space-y-2">
                {formData.milestones.map((m, i) => {
                  const mAmount = Math.round((subtotal * (Number(m.percentage) || 0)) / 100);
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 rounded border border-slate-200 bg-slate-50/50 text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-900">{m.name}</span>
                        <div className="text-[11px] text-slate-500">{m.condition}</div>
                      </div>
                      <div className="font-mono text-right tabular-nums">
                        <div className="font-bold text-slate-900">₹{mAmount.toLocaleString()}</div>
                        <div className="text-[11px] text-slate-400">{m.percentage}%</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Terms */}
            <div className="border-t border-slate-200 pt-6">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono mb-2">
                4. Commercial Terms & Cryptographic Integrity
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {formData.terms}
              </p>
              <div className="mt-4 p-3 rounded bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-500">
                Authorized electronically under DEALFORGE 6-digit OTP verification with SHA-256 seal.
              </div>
            </div>
          </div>
        ) : (
          /* VIEW MODE: EDITOR */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Main Form (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Card 1: Client & Project Info */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                  Client & Project Overview
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Client Organization *</label>
                    <input
                      type="text"
                      value={formData.clientName}
                      onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Key Stakeholder Name</label>
                    <input
                      type="text"
                      value={formData.clientContact}
                      onChange={(e) => setFormData({ ...formData, clientContact: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Client Work Email *</label>
                    <input
                      type="email"
                      value={formData.clientEmail}
                      onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Estimated Timeline</label>
                    <input
                      type="text"
                      value={formData.timeline}
                      onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1 text-xs">Project Summary / Mission</label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              {/* Card 2: Services & Pricing Table */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                    Services & Commercial Pricing
                  </h3>
                  <div className="text-xs font-mono font-bold tabular-nums text-slate-900">
                    Subtotal: ₹{subtotal.toLocaleString()}
                  </div>
                </div>

                <div className="space-y-2">
                  {formData.servicesList.map((svc, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <input
                        type="text"
                        value={svc.name}
                        onChange={(e) => {
                          const updated = [...formData.servicesList];
                          updated[i].name = e.target.value;
                          setFormData({ ...formData, servicesList: updated });
                        }}
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                        placeholder="Service component name..."
                      />
                      <div className="relative w-36 font-mono text-xs">
                        <span className="absolute left-3 top-2 text-slate-400">₹</span>
                        <input
                          type="number"
                          value={svc.amount}
                          onChange={(e) => {
                            const updated = [...formData.servicesList];
                            updated[i].amount = Number(e.target.value);
                            setFormData({ ...formData, servicesList: updated });
                          }}
                          className="w-full pl-6 pr-3 py-2 rounded-lg border border-slate-200 text-xs font-mono tabular-nums focus:outline-none focus:border-slate-900"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = formData.servicesList.filter((_, idx) => idx !== i);
                          setFormData({ ...formData, servicesList: updated });
                        }}
                        className="text-slate-400 hover:text-red-700 p-1"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      servicesList: [...formData.servicesList, { name: 'Additional Engineering Sprint', amount: 120000 }],
                    })
                  }
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1"
                >
                  <PlusCircle size={14} />
                  <span>Add Line Item</span>
                </button>
              </div>

              {/* Card 3: Requirements List */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                  Scope Requirements
                </h3>

                <div className="space-y-2">
                  {formData.requirements.map((req, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="font-mono text-xs text-slate-400 w-5">{i + 1}.</span>
                      <input
                        type="text"
                        value={req}
                        onChange={(e) => {
                          const updated = [...formData.requirements];
                          updated[i] = e.target.value;
                          setFormData({ ...formData, requirements: updated });
                        }}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = formData.requirements.filter((_, idx) => idx !== i);
                          setFormData({ ...formData, requirements: updated });
                        }}
                        className="text-slate-400 hover:text-red-700 p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      requirements: [...formData.requirements, 'New technical requirement...'],
                    })
                  }
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1"
                >
                  <PlusCircle size={14} />
                  <span>Add Requirement</span>
                </button>
              </div>

              {/* Card 4: Payment Milestones (Sum must equal 100%) */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                      Payment Milestones Breakdown
                    </h3>
                    <p className="text-[11px] text-slate-500">Must total exactly 100%</p>
                  </div>
                  <div
                    className={`text-xs font-mono font-bold tabular-nums px-2.5 py-1 rounded ${
                      isMilestoneValid
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    Sum: {milestoneSum}% {isMilestoneValid ? '✓ Valid' : '✗ Must equal 100%'}
                  </div>
                </div>

                <div className="space-y-3">
                  {formData.milestones.map((ms, i) => {
                    const calcAmount = Math.round((subtotal * (Number(ms.percentage) || 0)) / 100);
                    return (
                      <div key={i} className="p-3 rounded-lg border border-slate-100 bg-slate-50/50 space-y-2">
                        <div className="flex items-center gap-3">
                          <input
                            type="text"
                            value={ms.name}
                            onChange={(e) => {
                              const updated = [...formData.milestones];
                              updated[i].name = e.target.value;
                              setFormData({ ...formData, milestones: updated });
                            }}
                            className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-none focus:border-slate-900"
                            placeholder="Milestone phase title..."
                          />
                          <div className="relative w-28">
                            <input
                              type="number"
                              value={ms.percentage}
                              onChange={(e) => {
                                const updated = [...formData.milestones];
                                updated[i].percentage = Number(e.target.value);
                                setFormData({ ...formData, milestones: updated });
                              }}
                              className="w-full pr-7 pl-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono tabular-nums text-right focus:outline-none focus:border-slate-900"
                            />
                            <span className="absolute right-2.5 top-1.5 text-xs text-slate-400 font-mono">%</span>
                          </div>
                          <div className="font-mono text-xs font-bold text-slate-900 tabular-nums w-28 text-right">
                            ₹{calcAmount.toLocaleString()}
                          </div>
                        </div>

                        <input
                          type="text"
                          value={ms.condition}
                          onChange={(e) => {
                            const updated = [...formData.milestones];
                            updated[i].condition = e.target.value;
                            setFormData({ ...formData, milestones: updated });
                          }}
                          className="w-full px-3 py-1 rounded border border-slate-200 text-[11px] text-slate-600 focus:outline-none focus:border-slate-900"
                          placeholder="Verification condition for payout..."
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Card 5: Terms & Conditions */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-2">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                  Commercial Terms
                </h3>
                <textarea
                  rows={3}
                  value={formData.terms}
                  onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            {/* Reusable Service Blocks Sidebar (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white rounded-xl border border-slate-200 p-5 sticky top-24">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                    Reusable Service Blocks
                  </h4>
                  <span className="text-[10px] text-slate-400">1-Click Insert</span>
                </div>
                <p className="text-[11px] text-slate-500 mb-4">
                  Standardized agency deliverables with pre-calibrated estimation and scopes.
                </p>

                <div className="space-y-2.5">
                  {serviceBlocks.map((sb) => (
                    <div
                      key={sb.id}
                      className="p-3 rounded-lg border border-slate-200 hover:border-teal-700 bg-white hover:bg-teal-50/30 transition-all text-xs group"
                    >
                      <div className="flex items-center justify-between font-bold text-slate-900 mb-1">
                        <span>{sb.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mb-2 font-normal">
                        {sb.description}
                      </p>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                        <span className="font-mono font-semibold text-slate-800 text-[11px] tabular-nums">
                          ₹{sb.defaultPriceINR.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleInsertServiceBlock(sb)}
                          className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-900 text-white group-hover:bg-teal-700 transition-colors"
                        >
                          + Insert
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // DEFAULT INDEX VIEW (`/proposals` list)
  return (
    <div className="space-y-6">
      {/* Breadcrumb at Top */}
      <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
        <Link to="/" className="hover:text-slate-900 transition-colors flex items-center gap-1">
          <Home size={13} />
        </Link>
        <ChevronRight size={12} />
        <Link to="/dashboard" className="hover:text-slate-900 transition-colors">
          Agency Dashboard
        </Link>
        <ChevronRight size={12} />
        <span className="text-slate-900 font-semibold">Commercial Proposals</span>
      </div>

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Commercial Proposals
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Author structured B2B agreements, audit with AI, and track client acceptance.
          </p>
        </div>

        <Link
          to="/proposals?new=1"
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-2 shadow-xs whitespace-nowrap shrink-0"
        >
          <Plus size={15} />
          <span>+ New Proposal</span>
        </Link>
      </div>

      {/* Horizontal Status Filter Buttons */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { key: 'all', label: 'All' },
          { key: 'draft', label: 'Draft' },
          { key: 'sent', label: 'Sent' },
          { key: 'accepted', label: 'Accepted' },
          { key: 'changes_requested', label: 'Changes Requested' },
          { key: 'rejected', label: 'Rejected' },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setSearchParams(f.key === 'all' ? {} : { status: f.key })}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              activeStatusFilter === f.key
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Main White Bordered Card */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        {filteredProposals.length === 0 ? (
          /* Empty State */
          <div className="min-h-[340px] flex flex-col items-center justify-center p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <FileText size={24} />
            </div>
            <h3 className="text-base font-bold text-slate-900">No proposals found</h3>
            <p className="text-xs text-slate-500 max-w-[360px]">
              Get started by creating your first client proposal with structured milestones and AI audit.
            </p>
            <div className="pt-2 flex flex-col items-center gap-2">
              <Link
                to="/proposals?new=1"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs"
              >
                + Create Proposal
              </Link>
              {activeStatusFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className="text-xs text-teal-700 hover:underline"
                >
                  Show all {proposals.length} proposals
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Proposals Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-slate-400 font-mono uppercase text-[11px]">
                  <th className="py-3 px-6 font-semibold">Proposal & Code</th>
                  <th className="py-3 px-4 font-semibold">Client Organization</th>
                  <th className="py-3 px-4 font-semibold">Value (INR)</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Updated</th>
                  <th className="py-3 px-6 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProposals.map((prop) => (
                  <tr key={prop.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-6">
                      <Link to={`/proposals?id=${prop.id}`} className="font-semibold text-slate-900 hover:text-teal-700">
                        {prop.title}
                      </Link>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                        {prop.code} • v{prop.version || 1}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-700">
                      <div className="font-medium">{prop.clientName}</div>
                      <div className="text-[11px] text-slate-400">{prop.clientContact}</div>
                    </td>
                    <td className="py-4 px-4 font-mono font-semibold tabular-nums text-slate-900">
                      ₹{Number(prop.totalValueINR || prop.price || 0).toLocaleString()}
                    </td>
                    <td className="py-4 px-4">
                      {getStatusText(prop.status)}
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-500 tabular-nums">
                      {new Date(prop.updatedAt || Date.now()).toLocaleDateString('en-GB')}
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap space-x-2">
                      <Link
                        to={`/proposals?id=${prop.id}`}
                        className="px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors font-semibold"
                      >
                        Edit
                      </Link>
                      <Link
                        to={`/completeness-checker?proposalId=${prop.id}`}
                        className="px-2.5 py-1 rounded border border-slate-200 text-teal-700 hover:bg-teal-50 transition-colors font-semibold inline-flex items-center gap-1"
                      >
                        <Sparkles size={12} />
                        Audit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
