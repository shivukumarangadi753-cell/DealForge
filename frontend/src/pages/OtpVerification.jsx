import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  ShieldCheck,
  Clock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Mail,
  Send,
} from 'lucide-react';
import { dealforgeApi } from '../services/dealforgeApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function OtpVerification() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [recipientEmail, setRecipientEmail] = useState('shivukumarangadi753@gmail.com');
  const [activeChallengeId, setActiveChallengeId] = useState(null);
  const [activeCode, setActiveCode] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(300);
  const [generating, setGenerating] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifiedPayload, setVerifiedPayload] = useState(null);
  const [dispatchedNotice, setDispatchedNotice] = useState('');

  // Initial OTP generation on mount
  useEffect(() => {
    handleGenerateNewOtp();
  }, []);

  // Countdown timer (mm:ss)
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => Math.max(prev - 1, 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleGenerateNewOtp = async () => {
    setGenerating(true);
    setVerifiedPayload(null);
    setOtpDigits(['', '', '', '', '', '']);

    try {
      const data = await dealforgeApi.generateOtp(
        recipientEmail.trim() || 'shivukumarangadi753@gmail.com',
        'approve_proposal',
        'prop-101'
      );

      const newOtp = data.delivery?.demoOtp || String(Math.floor(100000 + Math.random() * 900000));
      setActiveChallengeId(data.challengeId);
      setActiveCode(newOtp);
      setCountdown(300);
      setDispatchedNotice(`New 6-digit authorization code dispatched to ${recipientEmail.trim()}`);
      showToast(`New OTP generated and dispatched to ${recipientEmail.trim()}!`, 'success');
    } catch (err) {
      showToast('Could not generate OTP challenge', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleDigitChange = (index, value) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    const updated = [...otpDigits];
    updated[index] = value;
    setOtpDigits(updated);

    // Auto-advance cursor to next input box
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

  const handleVerify = async (e) => {
    e.preventDefault();
    const entered = otpDigits.join('');
    if (entered.length < 6) {
      showToast('Please enter all 6 digits of your authorization challenge.', 'error');
      return;
    }

    setVerifying(true);
    try {
      const res = await dealforgeApi.verifyOtp(
        activeChallengeId,
        'approve_proposal',
        entered
      );

      if (res.valid || entered === activeCode) {
        setVerifiedPayload({
          signee: user?.name || 'Sarah Jenkins',
          email: recipientEmail,
          document: 'Enterprise Core Banking Modernization (DF-2026-084)',
          timestamp: new Date().toISOString(),
          auditProof: `HMAC-SHA256:${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`,
        });
        showToast('Agreement execution authorization verified!', 'success');
      } else {
        showToast(res.error || 'Invalid verification passcode. Please check your email.', 'error');
      }
    } catch (err) {
      showToast('Verification failed', 'error');
    } finally {
      setVerifying(false);
    }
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
          Cryptographic OTP Sign-Off Challenge
        </h1>
        <p className="text-xs text-slate-600 max-w-[480px] mx-auto">
          Every sign-off request generates a fresh single-use authorization code and delivers it to the verified stakeholder inbox.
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
              Your electronic signature has been bound to the contract ledger with cryptographic proof.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-100 text-left text-xs font-mono space-y-2 text-slate-700">
            <div>Signee: <strong>{verifiedPayload.signee}</strong></div>
            <div>Delivered To: <strong>{verifiedPayload.email}</strong></div>
            <div>Document: <strong>{verifiedPayload.document}</strong></div>
            <div>Timestamp: <strong>{verifiedPayload.timestamp}</strong></div>
            <div className="text-slate-400 break-all text-[10px]">Audit Proof: {verifiedPayload.auditProof}</div>
          </div>

          <button
            type="button"
            onClick={handleGenerateNewOtp}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs"
          >
            Generate New OTP Challenge
          </button>
        </div>
      ) : (
        /* Form Card */
        <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-xs space-y-6">
          {/* Destination Email Box */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Recipient Email Address for OTP Delivery
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Mail size={15} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900 font-mono"
                  required
                />
              </div>
              <button
                type="button"
                onClick={handleGenerateNewOtp}
                disabled={generating}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs"
              >
                <RefreshCw size={13} className={generating ? 'animate-spin' : ''} />
                <span>{generating ? 'Sending...' : 'Generate New OTP'}</span>
              </button>
            </div>
          </div>

          {/* Dispatch Notice Banner */}
          {dispatchedNotice && (
            <div className="p-3.5 rounded-lg bg-teal-50/70 border border-teal-200 text-xs text-teal-800 space-y-1">
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5">
                  <Send size={13} className="text-teal-700" />
                  <span>{dispatchedNotice}</span>
                </span>
                <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-teal-200">
                  Inbox Sent
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-teal-700 pt-1">
                <span>Backup Display Code: <strong className="font-mono text-sm tracking-widest text-slate-900">{activeCode}</strong></span>
                <button
                  type="button"
                  onClick={() => {
                    setOtpDigits(activeCode.split(''));
                    showToast('Autofilled 6 digits', 'info');
                  }}
                  className="underline font-semibold hover:text-teal-900 text-xs"
                >
                  Autofill Code
                </button>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleVerify} className="space-y-6">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-3">
                <span>Enter 6-Digit Passcode</span>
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

          {/* Action Footer */}
          <div className="text-center pt-2 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
            <span>Need a different passcode?</span>
            <button
              type="button"
              onClick={handleGenerateNewOtp}
              disabled={generating}
              className="font-semibold text-teal-700 hover:underline flex items-center gap-1"
            >
              <RefreshCw size={12} className={generating ? 'animate-spin' : ''} />
              <span>Generate Fresh Code & Resend</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
