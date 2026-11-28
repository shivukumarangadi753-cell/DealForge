/**
 * DEALFORGE Subscription & Pricing Module
 * Configurable SaaS plans: Starter (Free), Professional (₹799/mo), Business (₹2,499/mo).
 * Manages user plan upgrades and feature entitlements.
 */

const crypto = require('crypto');
const { store, saveDevStore } = require('../../database/db');

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    badge: 'Free Forever',
    priceInr: 0,
    priceMonthlyText: '₹0 / month',
    description: 'Essential toolkit for independent agencies and clients getting started.',
    features: [
      'Basic Capability Passport',
      'Up to 3 Active Proposals',
      'Basic Deal Rooms (up to 2)',
      'Basic Requirement Completeness Checker',
      'Simplified Client Portal Access',
      'Cryptographic Simulated OTP Verification',
      'SHA-256 Contract Integrity Verification',
      'Community Support'
    ],
    limits: {
      proposals: 3,
      dealRooms: 2,
      aiChecksPerMonth: 10,
    },
    popular: false,
  },
  {
    id: 'professional',
    name: 'Professional',
    badge: 'Most Popular',
    priceInr: 799,
    priceMonthlyText: '₹799 / month',
    description: 'Accelerate agency deal velocity with advanced AI analysis and unlimited proposals.',
    features: [
      'Comprehensive Capability Passport with Case Studies',
      'Unlimited Proposals & Version History',
      'Unlimited Digital Deal Rooms',
      'Advanced Gemini AI Completeness Checker',
      'Intelligent Change Request Detector',
      'Document Access Control & Audit Trails',
      'SHA-256 Multi-version Contract Sealing',
      'Export Proposal to Real Printable PDF',
      'Priority Email Support'
    ],
    limits: {
      proposals: -1, // Unlimited
      dealRooms: -1,
      aiChecksPerMonth: 250,
    },
    popular: true,
  },
  {
    id: 'business',
    name: 'Business',
    badge: 'Enterprise Grade',
    priceInr: 2499,
    priceMonthlyText: '₹2,499 / month',
    description: 'Designed for scaling digital agencies managing high-stakes client retainers.',
    features: [
      'Everything in Professional',
      'Team Collaboration & Multi-seat Permissions',
      'Custom Agency Domain & White-label Deal Rooms',
      'Automated Change Order PDF Generation',
      'Dedicated Account Manager',
      '99.9% Uptime SLA',
      'API & Webhook Integrations',
      '24/7 Phone & Slack Support'
    ],
    limits: {
      proposals: -1,
      dealRooms: -1,
      aiChecksPerMonth: -1,
    },
    popular: false,
  }
];

async function getPlans(req, res) {
  return res.status(200).json({
    success: true,
    data: { plans: PLANS },
  });
}

async function getCurrentSubscription(req, res) {
  try {
    const userId = req.user.id;
    let sub = store.subscriptions.find(s => s.user_id === userId);

    if (!sub) {
      // Create default starter subscription
      const agencyProfile = store.agency_profiles.find(p => p.user_id === userId);
      sub = {
        id: crypto.randomUUID(),
        user_id: userId,
        agency_id: agencyProfile ? agencyProfile.id : null,
        plan_name: req.user.role === 'agency' ? 'professional' : 'free',
        status: 'active',
        start_date: new Date().toISOString().split('T')[0],
        renewal_date: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      store.subscriptions.push(sub);
      saveDevStore();
    }

    const currentPlan = PLANS.find(p => p.id === sub.plan_name) || PLANS[0];

    return res.status(200).json({
      success: true,
      data: {
        subscription: sub,
        planDetails: currentPlan,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve subscription.' },
    });
  }
}

async function upgradePlan(req, res) {
  try {
    const { planId } = req.body;
    const targetPlan = PLANS.find(p => p.id === planId);

    if (!targetPlan) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: `Invalid plan specified. Valid plans: ${PLANS.map(p => p.id).join(', ')}` },
      });
    }

    let sub = store.subscriptions.find(s => s.user_id === req.user.id);
    const now = new Date();
    const renewal = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    if (sub) {
      sub.plan_name = targetPlan.id;
      sub.status = 'active';
      sub.renewal_date = renewal.toISOString().split('T')[0];
      sub.updated_at = now.toISOString();
    } else {
      const agencyProfile = store.agency_profiles.find(p => p.user_id === req.user.id);
      sub = {
        id: crypto.randomUUID(),
        user_id: req.user.id,
        agency_id: agencyProfile ? agencyProfile.id : null,
        plan_name: targetPlan.id,
        status: 'active',
        start_date: now.toISOString().split('T')[0],
        renewal_date: renewal.toISOString().split('T')[0],
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      };
      store.subscriptions.push(sub);
    }

    saveDevStore();

    return res.status(200).json({
      success: true,
      message: `Plan successfully upgraded to ${targetPlan.name} (Simulated Sandbox Billing Workflow).`,
      data: {
        subscription: sub,
        planDetails: targetPlan,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to upgrade plan.' },
    });
  }
}

module.exports = {
  getPlans,
  getCurrentSubscription,
  upgradePlan,
  PLANS,
};
