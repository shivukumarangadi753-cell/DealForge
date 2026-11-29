import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DealforgeHero from '../components/DealforgeHero';
import PricingSection from '../components/PricingSection';
import WordmarkRevealFooter from '../components/WordmarkRevealFooter';
import { Award, FileText, FolderLock, ShieldCheck } from 'lucide-react';

export default function LandingPage() {
  const { user } = useAuth();
  const location = useLocation();

  // If user is already authenticated and visits '/', redirect to their role dashboard
  // If they visit '/home', render landing page always
  if (user && location.pathname === '/') {
    return <Navigate to={user.role === 'agency' ? '/dashboard' : '/client'} replace />;
  }

  const workflowSteps = [
    {
      step: '01.',
      icon: Award,
      title: 'Capability Passport',
      description: 'Publish verified services, engineering stacks, delivery case studies, and compliance certifications in a shareable client profile.',
    },
    {
      step: '02.',
      icon: FileText,
      title: 'Proposal Builder & Completeness Check',
      description: 'Assemble proposals from reusable service blocks with milestone math, then run advisory completeness analysis to catch ambiguous clauses.',
    },
    {
      step: '03.',
      icon: FolderLock,
      title: 'Digital Deal Room & OTP Sign-Off',
      description: 'Collaborate with client stakeholders on controlled documents, threaded discussions, activity timelines, and six-digit verification.',
    },
    {
      step: '04.',
      icon: ShieldCheck,
      title: 'SHA-256 Sealing & Scope Change Detector',
      description: 'Verify finalized contract integrity against stored cryptographic hashes and classify incoming client requests against approved scope.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 font-sans">
      {/* Sticky 3-Zone Top Header */}
      <header className="sticky top-0 z-50 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto h-full px-6 flex items-center justify-between">
          {/* Left: Brand */}
          <Link to="/" className="text-xl font-bold tracking-tight text-slate-900 hover:opacity-90 transition-opacity">
            DEALFORGE
          </Link>

          {/* Center: Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8 text-xs font-semibold text-slate-600">
            <a href="#workflow" className="hover:text-slate-900 transition-colors">
              Workflow
            </a>
            <a href="#pricing" className="hover:text-slate-900 transition-colors">
              Pricing
            </a>
            <Link to="/login" className="hover:text-slate-900 transition-colors">
              Client Portal
            </Link>
            <Link to="/register" className="hover:text-slate-900 transition-colors">
              Register
            </Link>
          </nav>

          {/* Right: CTA */}
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <DealforgeHero />

      {/* Core Workflow Section (#workflow) */}
      <section id="workflow" className="max-w-[1200px] mx-auto px-6 py-24">
        <div className="max-w-[760px] mb-16">
          <div className="text-teal-700 text-sm font-medium mb-2">How DEALFORGE works</div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
            One structured path from first capability pitch to audited delivery.
          </h2>
        </div>

        {/* 2×2 Grid with Top Hairline Border */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16 border-t border-slate-200 pt-12">
          {workflowSteps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex flex-col space-y-4">
                <div className="flex items-baseline justify-between border-b border-slate-100 pb-3">
                  <span className="font-mono text-2xl font-bold text-teal-700 tabular-nums">
                    {item.step}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700">
                    <Icon size={16} />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing Section (#pricing) */}
      <PricingSection />

      {/* Wordmark Reveal Footer */}
      <WordmarkRevealFooter />
    </div>
  );
}
