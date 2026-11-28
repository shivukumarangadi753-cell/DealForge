/**
 * DEALFORGE Security - OTP Service
 * Implements secure 6-digit OTP generation, salted HMAC-SHA256 hashing,
 * expiration handling, attempt counters, and resend cooldowns.
 * Plain-text OTPs are NEVER persisted in the database.
 */

const crypto = require('crypto');
const { store, saveDevStore } = require('../../database/db');

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds
const MAX_RESENDS = 3;

/**
 * Hash an OTP using HMAC-SHA256 with a random salt.
 * Stored format: <salt>:<hmac>
 */
function hashOtp(otp, salt = null) {
  const finalSalt = salt || crypto.randomBytes(16).toString('hex');
  const hmac = crypto.createHmac('sha256', finalSalt).update(otp).digest('hex');
  return `${finalSalt}:${hmac}`;
}

/**
 * Compare plain OTP with stored <salt>:<hmac> using timingSafeEqual
 */
function verifyOtpHash(plainOtp, storedHash) {
  if (!plainOtp || !storedHash || !storedHash.includes(':')) {
    return false;
  }
  const [salt, expectedHmac] = storedHash.split(':');
  const computedHmac = crypto.createHmac('sha256', salt).update(String(plainOtp).trim()).digest('hex');
  
  if (computedHmac.length !== expectedHmac.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(computedHmac, 'hex'), Buffer.from(expectedHmac, 'hex'));
}

/**
 * Generate a new OTP Challenge for a user & protected action.
 */
async function generateOtpChallenge(userId, protectedAction, resourceId = null) {
  // Generate cryptographically secure 6-digit OTP
  const rawOtp = crypto.randomInt(100000, 1000000).toString();
  const otpHash = hashOtp(rawOtp);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MS);

  // Invalidate any active pending challenges for the same user and action
  store.otp_challenges.forEach(ch => {
    if (ch.user_id === userId && ch.protected_action === protectedAction && ch.verification_status === 'pending') {
      ch.verification_status = 'superseded';
    }
  });

  const challenge = {
    id: crypto.randomUUID(),
    user_id: userId,
    protected_action: protectedAction,
    resource_id: resourceId,
    otp_hash: otpHash,
    expires_at: expiresAt.toISOString(),
    attempt_count: 0,
    max_attempts: MAX_ATTEMPTS,
    verification_status: 'pending',
    resend_count: 0,
    last_sent_at: now.toISOString(),
    verified_at: null,
    created_at: now.toISOString(),
  };

  store.otp_challenges.push(challenge);
  saveDevStore();

  return {
    challengeId: challenge.id,
    protectedAction: challenge.protected_action,
    resourceId: challenge.resource_id,
    expiresAt: challenge.expires_at,
    maxAttempts: challenge.max_attempts,
    delivery: {
      simulated: true,
      channel: 'simulated_demo',
      notice: 'SIMULATED OTP DELIVERY: No real SMS or email was dispatched.',
      demoOtp: rawOtp, // Only exposed in dev/demo mode for the UI modal
    },
  };
}

/**
 * Verify an OTP challenge.
 */
async function verifyOtpChallenge(userId, challengeId, protectedAction, plainOtp) {
  const challenge = store.otp_challenges.find(ch => ch.id === challengeId);

  if (!challenge || challenge.user_id !== userId) {
    return {
      valid: false,
      error: { code: 'NOT_FOUND', message: 'Verification challenge not found or unauthorized.' }
    };
  }

  if (challenge.protected_action !== protectedAction) {
    return {
      valid: false,
      error: { code: 'ACTION_MISMATCH', message: 'Challenge was generated for a different protected action.' }
    };
  }

  if (challenge.verification_status === 'verified') {
    return {
      valid: false,
      error: { code: 'ALREADY_VERIFIED', message: 'Challenge has already been verified and cannot be reused.' }
    };
  }

  if (challenge.verification_status === 'locked' || challenge.attempt_count >= challenge.max_attempts) {
    challenge.verification_status = 'locked';
    saveDevStore();
    return {
      valid: false,
      error: { code: 'MAX_ATTEMPTS_EXCEEDED', message: 'Maximum attempts exceeded. Please request a new code.' }
    };
  }

  const now = new Date();
  if (new Date(challenge.expires_at) < now || challenge.verification_status === 'expired') {
    challenge.verification_status = 'expired';
    saveDevStore();
    return {
      valid: false,
      error: { code: 'EXPIRED', message: 'The verification code has expired (valid for 5 minutes).' }
    };
  }

  // Increment attempt count
  challenge.attempt_count += 1;

  const matches = verifyOtpHash(plainOtp, challenge.otp_hash);

  if (!matches) {
    if (challenge.attempt_count >= challenge.max_attempts) {
      challenge.verification_status = 'locked';
    }
    saveDevStore();
    return {
      valid: false,
      attemptsRemaining: Math.max(0, challenge.max_attempts - challenge.attempt_count),
      error: {
        code: 'INVALID_OTP',
        message: 'Invalid verification code. Please check and try again.',
        attemptsRemaining: Math.max(0, challenge.max_attempts - challenge.attempt_count)
      }
    };
  }

  // Valid OTP!
  challenge.verification_status = 'verified';
  challenge.verified_at = now.toISOString();
  saveDevStore();

  return {
    valid: true,
    status: 'VERIFIED',
    challengeId: challenge.id,
    protectedAction: challenge.protected_action,
    verifiedAt: challenge.verified_at,
  };
}

/**
 * Resend OTP with cooldown and resend limits.
 */
async function resendOtpChallenge(userId, challengeId) {
  const challenge = store.otp_challenges.find(ch => ch.id === challengeId && ch.user_id === userId);

  if (!challenge) {
    return {
      success: false,
      error: { code: 'NOT_FOUND', message: 'Challenge not found.' }
    };
  }

  if (challenge.verification_status === 'verified') {
    return {
      success: false,
      error: { code: 'ALREADY_VERIFIED', message: 'Challenge is already completed.' }
    };
  }

  const now = new Date();
  const lastSent = new Date(challenge.last_sent_at).getTime();
  const elapsed = now.getTime() - lastSent;

  if (elapsed < RESEND_COOLDOWN_MS) {
    const retryAfter = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
    return {
      success: false,
      error: { code: 'RESEND_COOLDOWN', message: `Please wait ${retryAfter}s before requesting a new code.`, retryAfterSeconds: retryAfter }
    };
  }

  if (challenge.resend_count >= MAX_RESENDS) {
    return {
      success: false,
      error: { code: 'RESEND_LIMIT_EXCEEDED', message: 'Maximum resend limit reached. Please restart verification.' }
    };
  }

  // Generate new code and reset attempts
  const rawOtp = crypto.randomInt(100000, 1000000).toString();
  challenge.otp_hash = hashOtp(rawOtp);
  challenge.expires_at = new Date(now.getTime() + OTP_EXPIRY_MS).toISOString();
  challenge.last_sent_at = now.toISOString();
  challenge.attempt_count = 0;
  challenge.verification_status = 'pending';
  challenge.resend_count += 1;

  saveDevStore();

  return {
    success: true,
    data: {
      resent: true,
      status: 'RESENT',
      challengeId: challenge.id,
      expiresAt: challenge.expires_at,
      resendsRemaining: MAX_RESENDS - challenge.resend_count,
      delivery: {
        simulated: true,
        channel: 'simulated_demo',
        notice: 'SIMULATED OTP DELIVERY: No real SMS or email was sent.',
        demoOtp: rawOtp,
      }
    }
  };
}

module.exports = {
  generateOtpChallenge,
  verifyOtpChallenge,
  resendOtpChallenge,
  hashOtp,
  verifyOtpHash,
};
