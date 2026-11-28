import React, { useState, useEffect } from 'react';
import { Check, Shield, Zap, Sparkles, CreditCard, ArrowRight, Lock } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Breadcrumb from '../components/Breadcrumb';
import LoadingSkeleton from '../components/LoadingSkeleton';
import Modal from '../components/Modal';

export default function Subscriptions() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState([]);
  const [currentSub, setCurrentSub] = useState(null);
  const [upgrading, setUpgrading] = useState(false);
  const [selectedPlanForUpgrade, setSelectedPlanForUpgrade] = useState(null);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  const loadData = async () => {
    try {
      const [plansRes, subRes] = await Promise.allSettled([
        api.getPlans(),
        api.getCurrentSubscription(),
      ]);

      if (plansRes.status === 'fulfilled' && plansRes.value.success) {
        setPlans(plansRes.value.data.plans || []);
      }
      if (subRes.status === 'fulfilled' && subRes.value.success) {
        setCurrentSub(subRes.value.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenUpgrade = (plan) => {
    setSelectedPlanForUpgrade(plan);
    setUpgradeModalOpen(true);
  };

  const handleConfirmUpgrade = async () => {
    if (!selectedPlanForUpgrade) return;
    setUpgrading(true);

    try {
      const res = await api.upgradeSubscription(selectedPlanForUpgrade.id);
      if (res.success) {
        showToast(`Plan successfully updated to ${selectedPlanForUpgrade.name}!`, 'success');
        setUpgradeModalOpen(false);
        await loadData();
      }
    } catch (err) {
      showToast(err.message || 'Upgrade failed', 'error');
    } finally {
      setUpgrading(false);
    }
  };

  if (loading) {
    return <LoadingSkeleton rows={6} height="40px" />;
  }

  const isAgency = user?.role === 'agency';
  const activePlanId = currentSub?.subscription?.plan_name || 'starter';

  return (
    <div>
      <Breadcrumb items={[
        { label: isAgency ? 'Agency Dashboard' : 'Client Portal', to: isAgency ? '/agency/dashboard' : '/client/dashboard' },
        { label: 'SaaS Subscription & Plans' }
      ]} />

      <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 3rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--deep-navy)', marginBottom: '0.5rem' }}>
          Flexible SaaS Plans for Growing Agencies
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.5 }}>
          Transparent pricing with essential cryptographic security included across all tiers.
        </p>

        {currentSub && (
          <div style={{ marginTop: '1rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.875rem', borderRadius: '9999px', backgroundColor: 'var(--primary-blue-light)', color: 'var(--primary-blue)', fontSize: '0.8125rem', fontWeight: 700 }}>
            <Zap size={14} /> Current Subscription: <strong>{currentSub.planDetails?.name || 'Active Plan'}</strong>
          </div>
        )}
      </div>

      {/* 3 Pricing Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '2rem',
        maxWidth: '1100px',
        margin: '0 auto 3rem'
      }}>
        {plans.map((plan) => {
          const isCurrent = activePlanId === plan.id;
          return (
            <div
              key={plan.id}
              className="card"
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '2rem',
                border: plan.popular ? '2px solid var(--primary-blue)' : '1px solid var(--border-light)',
                boxShadow: plan.popular ? 'var(--shadow-lg)' : 'var(--shadow-sm)',
                backgroundColor: '#FFFFFF'
              }}
            >
              {plan.badge && (
                <div style={{
                  position: 'absolute',
                  top: '-12px',
                  right: '24px',
                  backgroundColor: plan.popular ? 'var(--primary-blue)' : '#475467',
                  color: '#FFFFFF',
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '0.25rem 0.625rem',
                  borderRadius: '9999px'
                }}>
                  {plan.badge}
                </div>
              )}

              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--deep-navy)', marginBottom: '0.25rem' }}>
                  {plan.name}
                </h3>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', minHeight: '40px' }}>
                  {plan.description}
                </p>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--deep-navy)', letterSpacing: '-0.03em' }}>
                    {plan.priceInr === 0 ? '₹0' : `₹${plan.priceInr.toLocaleString()}`}
                  </span>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    / month
                  </span>
                </div>

                <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1.25rem', marginBottom: '1.5rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                    What's Included:
                  </div>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.8125rem' }}>
                    {plan.features.map((feat, i) => (
                      <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                        <Check size={16} color="var(--primary-blue)" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                {isCurrent ? (
                  <button className="btn btn-secondary" style={{ width: '100%' }} disabled>
                    Current Plan
                  </button>
                ) : (
                  <button
                    className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ width: '100%' }}
                    onClick={() => handleOpenUpgrade(plan)}
                  >
                    Upgrade to {plan.name} <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Upgrade Confirmation Modal (Simulated Sandbox Billing Workflow) */}
      <Modal isOpen={upgradeModalOpen} onClose={() => setUpgradeModalOpen(false)} title="Confirm Subscription Upgrade" maxWidth="500px">
        {selectedPlanForUpgrade && (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary-blue-light)',
              color: 'var(--primary-blue)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem'
            }}>
              <CreditCard size={28} />
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Upgrade to {selectedPlanForUpgrade.name}
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Fee: <strong>{selectedPlanForUpgrade.priceMonthlyText}</strong> (Billed monthly)
            </p>

            {/* Clearly marked simulated demo note as mandated by prompt */}
            <div style={{
              padding: '0.75rem 1rem',
              backgroundColor: '#EFF8FF',
              border: '1px dashed #3267D6',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.8125rem',
              color: '#1849A9',
              textAlign: 'left',
              marginBottom: '1.5rem'
            }}>
              <strong>Demo Environment Workflow:</strong> No live payment gateway charge will be processed. This will simulate a completed subscription transition and instantly activate all {selectedPlanForUpgrade.name} features.
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setUpgradeModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={handleConfirmUpgrade}
                disabled={upgrading}
              >
                {upgrading ? 'Activating...' : 'Activate Plan'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
