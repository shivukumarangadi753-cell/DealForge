import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  ShieldCheck,
  Clock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function OtpVerification() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(300); // 5 minutes (300s)
  const [resendCooldown, setResendCooldown] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const [verifiedPayload, setVerifiedPayload] = useState(null);
  const [simulatedCode, setSimulatedCode] = useState('784912');

  // Countdown timer (mm:ss)
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => Math.max(prev - 1, 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(prev - 1, 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleDigitChange = (index, value) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    const updated = [...otpDigits];
    updated[index] = value;
    setOtpDigits(updated);

    // Auto-advance cursor
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleVerify = (e) => {
    e.preventDefault();
    const entered = otpDigits.join('');
    if (entered.length < 6) {
      showToast('Please enter all 6 digits of your authorization challenge.', 'error');
      return;
    }

    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      // Valid if matches simulated or standard 6 digits
      if (entered === simulatedCode || entered === '123456') {
        setVerifiedPayload({
          signee: user?.name || 'Sarah Jenkins',
          email: user?.email || 'sarah@fincorp.io',
          document: 'Enterprise Core Banking Modernization (DF-2026-084)',
          timestamp: new Date().toISOString(),
          auditProof: 'HMAC-SHA256:d84f98124018bc92a81230189ab10248c8917234',
        });
        showToast('Agreement execution authorization verified!', 'success');
      } else {
        showToast('Invalid verification code. Use code ' + simulatedCode, 'error');
      }
    }, 600);
  };

  const handleResend = () => {
    if (resendCooldown > 0) return;
    const newCode = String(Math.floor(100000 + Math.random() * 900000));
    setSimulatedCode(newCode);
    setCountdown(300);
    setResendCooldown(45);
    setOtpDigits(['', '', '', '', '', '']);
    showToast(`New 6-digit challenge dispatched: ${newCode}`, 'info');
  };

  // Format mm:ss
  const minutes = Math.floor(countdown / 60);
  const seconds = countdown % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className="space-y-6 max-w-[680px] mx-auto">
      {/* Header */}
      <div className="text-center space-y-1">
        <div className="inline-flex p-3 rounded-full bg-teal-50 border border-teal-100 text-teal-700 mb-2">
          <KeyRound size={24} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Simulated OTP Sign-Off Challenge
        </h1>
        <p className="text-xs text-slate-600 max-w-[480px] mx-auto">
          Cryptographically verify agreement authorization and contract milestones with time-restricted one-time passcodes.
        </p>
      </div>

      {verifiedPayload ? (
        /* Verified Confirmation Card */
        <div className="bg-white rounded-xl border border-emerald-200 p-8 shadow-xs space-y-6 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 size={28} />
          </div>

          <div>
            <span className="text-emerald-700 text-xs font-mono font-bold uppercase tracking-wider">
              AUTHORIZATION CONFIRMED
            </span>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Agreement Executed & Sealed
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Your electronic signature has been bound to the contract ledger with timestamp proof.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-100 text-left text-xs font-mono space-y-2 text-slate-700">
            <div>Signee: <strong>{verifiedPayload.signee}</strong></div>
            <div>Email: <strong>{verifiedPayload.email}</strong></div>
            <div>Document: <strong>{verifiedPayload.document}</strong></div>
            <div>Timestamp: <strong>{verifiedPayload.timestamp}</strong></div>
            <div className="text-slate-400 break-all text-[10px]">Proof: {verifiedPayload.auditProof}</div>
          </div>

          <button
            type="button"
            onClick={() => setVerifiedPayload(null)}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs"
          >
            Authorize Another Agreement
          </button>
        </div>
      ) : (
        /* Form Card */
        <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-xs space-y-6">
          {/* Simulation Helper Banner */}
          <div className="p-3 rounded-lg bg-teal-50/60 border border-teal-200 text-xs text-teal-800 flex items-center justify-between">
            <div>
              <span>Testing Simulation Code: </span>
              <strong className="font-mono text-sm tracking-widest">{simulatedCode}</strong>
            </div>
            <button
              type="button"
              onClick={() => {
                setOtpDigits(simulatedCode.split(''));
                showToast('Filled code into fields', 'info');
              }}
              className="text-[11px] font-semibold text-teal-700 hover:underline"
            >
              Autofill
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleVerify} className="space-y-6">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-3">
                <span>Enter 6-Digit Verification Code</span>
                <span className="font-mono tabular-nums text-slate-500 flex items-center gap-1">
                  <Clock size={13} />
                  <span>Expires in: {timeFormatted}</span>
                </span>
              </div>

              {/* 6 Digit Input Boxes */}
              <div className="flex justify-between gap-2 sm:gap-3">
                {otpDigits.map((digit, i) => (
                  <input
                    key={i}
                    id={`otp-input-${i}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    className="w-12 h-14 sm:w-14 sm:h-16 text-center text-xl sm:text-2xl font-mono font-bold rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-900 transition-all"
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={verifying}
              className="w-full py-3 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              {verifying ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  <span>Verifying HMAC Signature...</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={16} />
                  <span>Verify & Authorize Agreement</span>
                </>
              )}
            </button>
          </form>

          {/* Resend Cooldown */}
          <div className="text-center pt-2 border-t border-slate-100 text-xs text-slate-500">
            Didn't receive the one-time code?{' '}
            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0}
              className="font-semibold text-teal-700 hover:underline disabled:opacity-50 disabled:no-underline"
            >
              {resendCooldown > 0 ? `Resend available in ${resendCooldown}s` : 'Resend Challenge'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
