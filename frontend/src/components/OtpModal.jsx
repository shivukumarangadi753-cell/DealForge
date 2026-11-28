import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, AlertCircle, RefreshCw, Lock, CheckCircle2 } from 'lucide-react';
import Modal from './Modal';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function OtpModal({
  isOpen,
  onClose,
  protectedAction = 'approve_proposal',
  resourceId = null,
  actionTitle = 'Sensitive Action Verification',
  actionDescription = 'Please confirm this action with your 6-digit security code.',
  onVerified,
}) {
  const { showToast } = useToast();
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [attemptsRemaining, setAttemptsRemaining] = useState(5);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [isSuccess, setIsSuccess] = useState(false);

  const inputRefs = useRef([]);

  // Generate challenge when modal opens
  useEffect(() => {
    if (isOpen) {
      setDigits(['', '', '', '', '', '']);
      setErrorMsg('');
      setIsSuccess(false);
      setAttemptsRemaining(5);
      setTimeLeft(300);

      const generate = async () => {
        setLoading(true);
        try {
          const res = await api.generateOtp({ protectedAction, resourceId });
          if (res.success && res.data) {
            setChallenge(res.data);
            setTimeLeft(300);
          }
        } catch (err) {
          setErrorMsg(err.message || 'Failed to initialize security verification.');
        } finally {
          setLoading(false);
        }
      };

      generate();
    }
  }, [isOpen, protectedAction, resourceId]);

  // Countdown timer for 5 minutes expiration
  useEffect(() => {
    if (!isOpen || timeLeft <= 0 || isSuccess) return;
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setErrorMsg('The verification code has expired. Please request a new code.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, timeLeft, isSuccess]);

  const handleDigitChange = (index, value) => {
    if (value && !/^\d+$/.test(value)) return;

    const newDigits = [...digits];
    // Handle paste of 6 digits
    if (value.length > 1) {
      const pasted = value.slice(0, 6).split('');
      pasted.forEach((d, i) => {
        if (i < 6) newDigits[i] = d;
      });
      setDigits(newDigits);
      const nextIdx = Math.min(5, pasted.length);
      inputRefs.current[nextIdx]?.focus();
      return;
    }

    newDigits[index] = value.slice(-1);
    setDigits(newDigits);
    setErrorMsg('');

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const fullOtp = digits.join('');
    if (fullOtp.length !== 6) {
      setErrorMsg('Please enter all 6 digits of the verification code.');
      return;
    }

    if (!challenge) {
      setErrorMsg('No active verification challenge.');
      return;
    }

    setVerifying(true);
    setErrorMsg('');

    try {
      const res = await api.verifyOtp({
        challengeId: challenge.challengeId,
        protectedAction,
        otp: fullOtp,
      });

      if (res.success && res.data?.valid) {
        setIsSuccess(true);
        showToast('Identity verification successful!', 'success');
        setTimeout(() => {
          onVerified(challenge.challengeId);
          onClose();
        }, 1200);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Verification failed');
      if (err.attemptsRemaining !== undefined) {
        setAttemptsRemaining(err.attemptsRemaining);
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!challenge) return;
    setResending(true);
    setErrorMsg('');
    try {
      const res = await api.resendOtp({ challengeId: challenge.challengeId });
      if (res.success && res.data) {
        setChallenge(prev => ({
          ...prev,
          delivery: res.data.delivery,
          expiresAt: res.data.expiresAt,
        }));
        setDigits(['', '', '', '', '', '']);
        setTimeLeft(300);
        setAttemptsRemaining(5);
        showToast('A new 6-digit code has been generated.', 'info');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Could not resend OTP.');
    } finally {
      setResending(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={actionTitle} maxWidth="500px">
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: isSuccess ? 'var(--status-success-bg)' : 'var(--primary-blue-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1rem',
          color: isSuccess ? 'var(--status-success)' : 'var(--primary-blue)'
        }}>
          {isSuccess ? <CheckCircle2 size={30} /> : <ShieldCheck size={30} />}
        </div>

        <h4 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem' }}>
          {isSuccess ? 'Verification Complete' : 'Security Verification Required'}
        </h4>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
          {actionDescription}
        </p>

        {/* Development / Demo Mode Simulated Delivery Banner */}
        {challenge?.delivery?.demoOtp && !isSuccess && (
          <div style={{
            background: '#F0F9FF',
            border: '1px dashed #0284C7',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem 1rem',
            marginBottom: '1.25rem',
            textAlign: 'left'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <Lock size={15} color="#0284C7" />
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0369A1', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Simulated Sandbox Demo Mode
              </span>
            </div>
            <p style={{ fontSize: '0.8125rem', color: '#0C4A6E', marginBottom: '0.5rem' }}>
              No real SMS/email is dispatched in test mode. Use this generated secure code:
            </p>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: '#FFFFFF',
              border: '1px solid #BAE6FD',
              borderRadius: 'var(--radius-sm)',
              padding: '0.375rem 0.75rem',
              fontWeight: 800,
              fontSize: '1.125rem',
              color: '#0369A1',
              letterSpacing: '0.15em'
            }}>
              {challenge.delivery.demoOtp}
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                style={{ padding: '0.15rem 0.5rem', fontSize: '0.75rem' }}
                onClick={() => setDigits(challenge.delivery.demoOtp.split(''))}
              >
                Auto-fill
              </button>
            </div>
          </div>
        )}

        {/* 6-digit OTP Inputs */}
        {!isSuccess && (
          <>
            <div className="otp-container">
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={el => (inputRefs.current[idx] = el)}
                  type="text"
                  maxLength={1}
                  className="otp-digit"
                  value={digit}
                  onChange={e => handleDigitChange(idx, e.target.value)}
                  onKeyDown={e => handleKeyDown(idx, e)}
                  disabled={loading || verifying || timeLeft === 0}
                  autoFocus={idx === 0}
                />
              ))}
            </div>

            {errorMsg && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                justifyContent: 'center',
                color: 'var(--status-error)',
                fontSize: '0.8125rem',
                marginBottom: '1rem',
                padding: '0.5rem',
                background: 'var(--status-error-bg)',
                borderRadius: 'var(--radius-sm)'
              }}>
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.8125rem',
              color: 'var(--text-secondary)',
              marginBottom: '1.5rem',
              padding: '0 0.5rem'
            }}>
              <span>
                Code expires in: <strong style={{ color: timeLeft < 60 ? 'var(--status-error)' : 'var(--text-main)' }}>{formatTime(timeLeft)}</strong>
              </span>
              <span>
                Attempts remaining: <strong>{attemptsRemaining}</strong>
              </span>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={handleResend}
                disabled={resending || verifying || loading}
              >
                <RefreshCw size={15} className={resending ? 'spin' : ''} />
                Resend Code
              </button>

              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 2 }}
                onClick={handleVerify}
                disabled={verifying || loading || digits.join('').length !== 6 || timeLeft === 0}
              >
                {verifying ? 'Verifying...' : 'Confirm & Authorize'}
              </button>
            </div>
          </>
        )}

        {isSuccess && (
          <div style={{ padding: '1rem 0' }}>
            <p style={{ fontSize: '0.9375rem', color: 'var(--status-success)', fontWeight: 600 }}>
              Action authorized successfully with cryptographic verification.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
