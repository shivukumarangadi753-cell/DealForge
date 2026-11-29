import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Github, Linkedin, ArrowRight, Check } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function WordmarkRevealFooter() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [timeKolkata, setTimeKolkata] = useState('');
  const [timeLondon, setTimeLondon] = useState('');
  const [timeNewYork, setTimeNewYork] = useState('');
  const [isInView, setIsInView] = useState(false);
  const wordmarkRef = useRef(null);

  // Update world clocks every 30 seconds
  useEffect(() => {
    function updateClocks() {
      const now = new Date();
      setTimeKolkata(
        now.toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      );
      setTimeLondon(
        now.toLocaleTimeString('en-GB', {
          timeZone: 'Europe/London',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      );
      setTimeNewYork(
        now.toLocaleTimeString('en-GB', {
          timeZone: 'America/New_York',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      );
    }

    updateClocks();
    const interval = setInterval(updateClocks, 30000);
    return () => clearInterval(interval);
  }, []);

  // IntersectionObserver for wordmark reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
          }
        });
      },
      { threshold: 0.2 }
    );

    if (wordmarkRef.current) {
      observer.observe(wordmarkRef.current);
    }
    return () => observer.disconnect();
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid work email address.', 'error');
      return;
    }
    setSubscribed(true);
    showToast('Subscribed to DEALFORGE Engineering & Regulatory dispatch.', 'success');
  };

  const letters = 'DEALFORGE'.split('');

  return (
    <footer className="bg-white border-t border-slate-200 pt-16 pb-12 overflow-hidden">
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Top Grid (5fr / 7fr) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16">
          {/* Left Brand Block (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <Link to="/" className="text-xl font-bold tracking-tight text-slate-900">
              DEALFORGE
            </Link>
            <p className="text-sm text-slate-600 leading-relaxed max-w-[420px]">
              B2B Capability-to-Contract SaaS connecting agencies and enterprise clients
              across proposals, deal rooms, SHA-256 verification, and scope governance.
            </p>

            {/* Newsletter Form */}
            <form onSubmit={handleSubscribe} className="pt-2 max-w-[380px]">
              <div className="text-xs font-semibold text-slate-800 mb-1.5">
                Engineering & SLA Updates
              </div>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="work@company.com"
                  disabled={subscribed}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-900 transition-all w-full"
                />
                <button
                  type="submit"
                  disabled={subscribed}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
                >
                  {subscribed ? (
                    <>
                      <Check size={13} className="text-emerald-400" />
                      Subscribed
                    </>
                  ) : (
                    <>
                      Subscribe
                      <ArrowRight size={13} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right 3 Link Columns (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div>
              <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                Platform
              </div>
              <ul className="space-y-2 text-xs text-slate-600">
                <li><Link to="/dashboard" className="hover:text-slate-900 transition-colors">Agency Overview</Link></li>
                <li><Link to="/capability-passport" className="hover:text-slate-900 transition-colors">Capability Passport</Link></li>
                <li><Link to="/proposals" className="hover:text-slate-900 transition-colors">Proposal Builder</Link></li>
                <li><Link to="/client" className="hover:text-slate-900 transition-colors">Client Portal</Link></li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                Verification
              </div>
              <ul className="space-y-2 text-xs text-slate-600">
                <li><Link to="/completeness-checker" className="hover:text-slate-900 transition-colors">Completeness Checker</Link></li>
                <li><Link to="/deal-rooms" className="hover:text-slate-900 transition-colors">Digital Deal Rooms</Link></li>
                <li><Link to="/otp-verification" className="hover:text-slate-900 transition-colors">OTP Verification</Link></li>
                <li><Link to="/contract-verification" className="hover:text-slate-900 transition-colors">SHA-256 Sealing</Link></li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                Account
              </div>
              <ul className="space-y-2 text-xs text-slate-600">
                <li><Link to="/login" className="hover:text-slate-900 transition-colors">Sign In</Link></li>
                <li><Link to="/register" className="hover:text-slate-900 transition-colors">Create Account</Link></li>
                <li><a href="#pricing" className="hover:text-slate-900 transition-colors">Pricing Plans</a></li>
                <li><a href="#workflow" className="hover:text-slate-900 transition-colors">Workflow</a></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Live Operational Status & World Clocks Band */}
        <div className="border-t border-slate-200 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs font-mono tabular-nums text-slate-600">
          {/* Status Left */}
          <div className="flex items-center gap-2 font-sans font-medium text-slate-700">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-600" />
            </span>
            <span>All workspace workflows operational</span>
          </div>

          {/* Clocks Right */}
          <div className="flex items-center gap-4 text-[11px] text-slate-500">
            <span>Bengaluru <strong className="text-slate-800">{timeKolkata || '14:30'} IST</strong></span>
            <span className="text-slate-300">•</span>
            <span>London <strong className="text-slate-800">{timeLondon || '09:00'} BST</strong></span>
            <span className="text-slate-300">•</span>
            <span>New York <strong className="text-slate-800">{timeNewYork || '04:00'} EDT</strong></span>
          </div>
        </div>

        {/* Monumental DEALFORGE Wordmark Reveal */}
        <div ref={wordmarkRef} className="relative pt-12 pb-6 text-center select-none overflow-hidden">
          {/* Floor Hairline */}
          <div className="w-full h-px bg-slate-200 mb-2" />

          {/* Primary Letters */}
          <div className="flex justify-center items-center tracking-tight font-black text-slate-900 overflow-hidden leading-none"
               style={{ fontSize: 'clamp(52px, 12.8vw, 172px)' }}>
            {letters.map((char, index) => (
              <span
                key={index}
                className={`wordmark-char ${isInView ? 'revealed' : ''}`}
                style={{
                  transitionDelay: `${index * 45}ms`,
                  display: 'inline-block',
                }}
              >
                {char}
              </span>
            ))}
          </div>

          {/* Mirror Reflection Underneath */}
          <div
            aria-hidden="true"
            className="flex justify-center items-center tracking-tight font-black text-slate-900 overflow-hidden leading-none wordmark-mirror"
            style={{ fontSize: 'clamp(52px, 12.8vw, 172px)', marginTop: '-12px' }}
          >
            {letters.map((char, index) => (
              <span key={`mirror-${index}`} style={{ display: 'inline-block' }}>
                {char}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="border-t border-slate-200 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © 2026 DEALFORGE. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <Link to="/contract-verification" className="hover:text-slate-800 transition-colors">
              Security Overview
            </Link>
            <a href="/api/health" target="_blank" rel="noreferrer" className="hover:text-slate-800 transition-colors">
              API Status
            </a>
          </div>
          <div className="flex items-center gap-3 text-slate-400">
            <a href="https://github.com/shivukumarangadi753-cell/DealForge" target="_blank" rel="noreferrer" className="hover:text-slate-700 transition-colors">
              <Github size={15} />
            </a>
            <a href="#" className="hover:text-slate-700 transition-colors">
              <Linkedin size={15} />
            </a>
            <a href="#" className="hover:text-slate-700 transition-colors">
              <Globe size={15} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
