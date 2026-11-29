import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Lock } from 'lucide-react';
import { INITIAL_PLANS } from '../services/sampleData';

export default function PricingSection({ currentPlanId, onSelectPlan }) {
  const [billingCycle, setBillingCycle] = useState('yearly'); // 'monthly' | 'yearly'

  return (
    <section id="pricing" className="max-w-[1280px] mx-auto px-6 py-24 border-t border-slate-200">
      {/* Title & Subtitle */}
      <div className="text-center max-w-[720px] mx-auto mb-12">
        <div className="text-teal-700 text-sm font-medium mb-2">Flexible B2B Plans</div>
        <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 mb-4">
          Simple, Transparent Pricing
        </h2>
        <p className="text-base sm:text-lg text-slate-600">
          Choose the plan built for your delivery volume. Switch billing frequency anytime.
        </p>

        {/* Monthly / Yearly Segmented Toggle */}
        <div className="mt-8 inline-flex items-center p-1 rounded-full bg-slate-100 border border-slate-200">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              billingCycle === 'monthly'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('yearly')}
            className={`px-5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              billingCycle === 'yearly'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Yearly</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-teal-100 text-teal-800">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* 4-Column Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {INITIAL_PLANS.map((plan) => {
          const isYearly = billingCycle === 'yearly';
          const price = isYearly ? plan.priceYearlyINR : plan.priceMonthlyINR;
          const isCurrent = currentPlanId === plan.id;
          const isEnterprise = plan.isDarkCard;

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between p-6 sm:p-7 rounded-2xl transition-all ${
                isEnterprise
                  ? 'bg-slate-900 text-white shadow-lg border border-slate-800'
                  : plan.highlighted
                  ? 'bg-white border-2 border-teal-700 shadow-md'
                  : 'bg-white border border-slate-200 shadow-xs'
              }`}
            >
              {/* Badge if present */}
              {plan.badge && (
                <div className="absolute -top-3 left-6 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-700 text-white shadow-xs">
                  {plan.badge}
                </div>
              )}

              <div>
                {/* Plan Header */}
                <div className="flex items-center justify-between mb-2">
                  <h3 className={`text-lg font-bold ${isEnterprise ? 'text-white' : 'text-slate-900'}`}>
                    {plan.name}
                  </h3>
                  {isCurrent && (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Active Plan
                    </span>
                  )}
                </div>

                <p className={`text-xs mb-6 ${isEnterprise ? 'text-slate-300' : 'text-slate-500'}`}>
                  {plan.description}
                </p>

                {/* Price */}
                <div className="mb-6 font-mono tabular-nums">
                  {price === 0 ? (
                    <div className="text-3xl font-bold text-slate-900">Free</div>
                  ) : price === null ? (
                    <div className="text-3xl font-bold text-white">Custom</div>
                  ) : (
                    <div className="flex items-baseline gap-1">
                      <span className={`text-3xl font-bold ${isEnterprise ? 'text-white' : 'text-slate-900'}`}>
                        ₹{price.toLocaleString()}
                      </span>
                      <span className={`text-xs ${isEnterprise ? 'text-slate-400' : 'text-slate-500'}`}>
                        /mo
                      </span>
                    </div>
                  )}
                  {price && price > 0 && isYearly && (
                    <div className="text-[11px] text-teal-600 font-sans mt-0.5">
                      Billed annually (₹{(price * 12).toLocaleString()}/yr)
                    </div>
                  )}
                </div>

                {/* Features List */}
                <div className="space-y-2.5 mb-8 text-xs">
                  {plan.features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <Check
                        size={14}
                        className={`mt-0.5 shrink-0 ${
                          isEnterprise ? 'text-teal-400' : 'text-teal-700'
                        }`}
                      />
                      <span className={isEnterprise ? 'text-slate-200' : 'text-slate-700'}>
                        {feat}
                      </span>
                    </div>
                  ))}

                  {plan.lockedFeatures.map((lfeat, i) => (
                    <div
                      key={`l-${i}`}
                      className={`flex items-start gap-2 opacity-50 ${
                        isEnterprise ? 'text-slate-400' : 'text-slate-400'
                      }`}
                    >
                      <Lock size={13} className="mt-0.5 shrink-0" />
                      <span>{lfeat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div>
                {onSelectPlan ? (
                  <button
                    type="button"
                    onClick={() => onSelectPlan(plan.id)}
                    disabled={isCurrent}
                    className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                      isCurrent
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : isEnterprise
                        ? 'bg-white text-slate-900 hover:bg-slate-100'
                        : plan.highlighted
                        ? 'bg-teal-700 text-white hover:bg-teal-800'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {isCurrent ? 'Current Plan' : plan.ctaText}
                  </button>
                ) : (
                  <Link
                    to="/register"
                    className={`inline-block w-full text-center py-2.5 px-4 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                      isEnterprise
                        ? 'bg-white text-slate-900 hover:bg-slate-100'
                        : plan.highlighted
                        ? 'bg-teal-700 text-white hover:bg-teal-800'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {plan.ctaText}
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
