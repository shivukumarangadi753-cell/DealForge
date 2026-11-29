import React, { useState, useEffect } from 'react';
import { CreditCard, Check, X, Shield, ArrowRight } from 'lucide-react';
import PricingSection from '../components/PricingSection';
import { dealforgeApi } from '../services/dealforgeApi';
import { useToast } from '../context/ToastContext';

export default function Subscriptions() {
  const { showToast } = useToast();
  const [currentSub, setCurrentSub] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const sub = await dealforgeApi.getCurrentSubscription();
        setCurrentSub(sub);
      } catch (e) {
        console.error(e);
      }
    }
    load();
  }, []);

  const handleSelectPlan = async (planId) => {
    try {
      const updated = await dealforgeApi.updateSubscription(planId);
      setCurrentSub(updated);
      showToast(`Subscription plan updated to ${planId.toUpperCase()}!`, 'success');
    } catch (e) {
      showToast('Could not upgrade subscription', 'error');
    }
  };

  const comparisonFeatures = [
    { name: 'Active Commercial Proposals', starter: '3', pro: '25', business: 'Unlimited', enterprise: 'Unlimited' },
    { name: 'Active Digital Deal Rooms', starter: '1', pro: '10', business: 'Unlimited', enterprise: 'Unlimited' },
    { name: 'AI Completeness Analysis', starter: '5 / mo', pro: '50 / mo', business: 'Unlimited', enterprise: 'Unlimited' },
    { name: 'SHA-256 Bitstream Sealing', starter: 'Basic', pro: 'Full Ledger', business: 'Full Ledger', enterprise: 'Dedicated HSM' },
    { name: 'Intelligent Change Detection', starter: '✗', pro: '40 / mo', business: 'Unlimited', enterprise: 'Custom Models' },
    { name: 'RBAC Multi-Seat Permissions', starter: '1 Seat', pro: '5 Seats', business: 'Unlimited', enterprise: 'SCIM / Okta' },
    { name: 'SAML 2.0 / Enterprise SSO', starter: '✗', pro: '✗', business: '✗', enterprise: '✓ Included' },
    { name: 'Dedicated Legal SLA & Onboarding', starter: '✗', pro: '✗', business: 'Priority', enterprise: '✓ Dedicated' },
  ];

  return (
    <div className="space-y-12">
      {/* Current Subscription Active Banner */}
      {currentSub && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div>
            <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              CURRENT ACTIVE SUBSCRIPTION
            </div>
            <div className="text-xl font-bold text-slate-900 capitalize mt-0.5">
              {currentSub.planId} Tier ({currentSub.billingCycle})
            </div>
            <div className="text-xs text-slate-500 font-mono mt-1">
              Renewal Scheduled: {currentSub.renewalDate} • Standard SLA Active
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Billing Active
            </span>
          </div>
        </div>
      )}

      {/* Reusable Pricing Section */}
      <div className="-mt-8">
        <PricingSection
          currentPlanId={currentSub?.planId || 'professional'}
          onSelectPlan={handleSelectPlan}
        />
      </div>

      {/* Plan Comparison Table */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 max-w-[1280px] mx-auto shadow-xs">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-slate-900">Comprehensive Plan Feature Comparison</h3>
          <p className="text-xs text-slate-500">Examine platform limits, cryptographic guarantees, and governance tiers.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 font-mono text-slate-700">
                <th className="py-3 px-4 font-bold">Platform Capability</th>
                <th className="py-3 px-4 font-bold">Starter</th>
                <th className="py-3 px-4 font-bold text-teal-800">Professional</th>
                <th className="py-3 px-4 font-bold">Business</th>
                <th className="py-3 px-4 font-bold text-slate-900">Enterprise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {comparisonFeatures.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50/50">
                  <td className="py-3.5 px-4 font-sans font-semibold text-slate-900">{row.name}</td>
                  <td className="py-3.5 px-4 text-slate-600">{row.starter}</td>
                  <td className="py-3.5 px-4 font-bold text-teal-700">{row.pro}</td>
                  <td className="py-3.5 px-4 text-slate-800">{row.business}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{row.enterprise}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
