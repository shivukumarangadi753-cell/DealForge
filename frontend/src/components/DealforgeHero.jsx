import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, ArrowRight, LogIn } from 'lucide-react';

export default function DealforgeHero() {
  const [btn1Pos, setBtn1Pos] = useState({ x: 0, y: 0 });
  const [btn2Pos, setBtn2Pos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e, setPos) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.28;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
    setPos({ x, y });
  };

  const handleMouseLeave = (setPos) => {
    setPos({ x: 0, y: 0 });
  };

  const tickerItems = [
    'Custom Software Delivery',
    'Cloud & DevOps Migrations',
    'UI/UX Design Retainers',
    'AI & Data Engineering PoCs',
    'Cybersecurity Audits',
    'Managed IT & SLA Renewals',
  ];

  return (
    <section className="relative min-h-[78vh] bg-[#FAFAFA] border-b border-slate-200 overflow-hidden flex flex-col justify-between pt-8 pb-16">
      {/* 56px Architectural Grid & Soft Teal Glow */}
      <div className="absolute inset-0 architectural-grid pointer-events-none" />
      <div className="absolute inset-0 teal-glow pointer-events-none" />

      {/* Top Angled Ticker Band */}
      <div className="relative z-10 w-full mb-12 -rotate-1 scale-[1.03] border-y border-slate-200 bg-white/80 backdrop-blur-md py-3.5 overflow-hidden select-none">
        <div className="marquee-track flex items-center space-x-6 text-xs sm:text-sm font-medium text-slate-700 whitespace-nowrap">
          {[...tickerItems, ...tickerItems, ...tickerItems].map((item, idx) => (
            <React.Fragment key={idx}>
              <span>{item}</span>
              <span className="text-teal-700 font-bold">•</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-[1040px] mx-auto px-6 text-center my-auto">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-50/70 border border-teal-200 text-teal-700 text-sm font-medium mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-teal-600 animate-pulse" />
          B2B Capability-to-Contract Platform
        </div>

        {/* H1 */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-slate-900 leading-[1.06] mb-6">
          From verified capability <br className="hidden sm:inline" />
          to signed contract.
        </h1>

        {/* Subtitle */}
        <p className="max-w-[760px] mx-auto text-base sm:text-lg lg:text-xl text-slate-600 leading-relaxed mb-10 font-normal">
          Connect agency capability passports, structured proposals, requirement completeness checks,
          digital deal rooms, SHA-256 contract sealing, and intelligent change requests in one calm workspace.
        </p>

        {/* Magnetic Pill Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          {/* Primary CTA */}
          <Link
            to="/register"
            onMouseMove={(e) => handleMouseMove(e, setBtn1Pos)}
            onMouseLeave={() => handleMouseLeave(setBtn1Pos)}
            style={{
              transform: `translate3d(${btn1Pos.x}px, ${btn1Pos.y}px, 0)`,
              transition: 'transform 0.15s cubic-bezier(0.2, 0, 0, 1)',
            }}
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-slate-900 text-white font-medium text-sm hover:bg-slate-800 transition-colors shadow-sm whitespace-nowrap shrink-0"
          >
            <UserPlus size={16} />
            <span>Register</span>
            <ArrowRight size={16} />
          </Link>

          {/* Secondary CTA */}
          <Link
            to="/login"
            onMouseMove={(e) => handleMouseMove(e, setBtn2Pos)}
            onMouseLeave={() => handleMouseLeave(setBtn2Pos)}
            style={{
              transform: `translate3d(${btn2Pos.x}px, ${btn2Pos.y}px, 0)`,
              transition: 'transform 0.15s cubic-bezier(0.2, 0, 0, 1)',
            }}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white border border-slate-200 text-slate-800 font-medium text-sm hover:bg-slate-50 transition-colors shadow-xs whitespace-nowrap shrink-0"
          >
            <LogIn size={16} />
            <span>Sign In</span>
          </Link>
        </div>
      </div>

      <div className="h-4" />
    </section>
  );
}
