/**
 * DEALFORGE OTP Controller
 * Handles 6-digit OTP generation, simulated demo delivery, timing-safe verification,
 * and rate-limited resend.
 */

const {
  generateOtpChallenge,
  verifyOtpChallenge,
  resendOtpChallenge,
} = require('../../security/otp/otpService');
const { sendOtpEmail } = require('../services/emailService');

async function generate(req, res) {
  try {
    const { protectedAction, resourceId, recipientEmail } = req.body;

    if (!protectedAction) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'protectedAction is required (e.g. "approve_proposal", "access_contract").' },
      });
    }

    const challenge = await generateOtpChallenge(req.user.id, protectedAction, resourceId);

    // Send live OTP email
    const targetEmail = recipientEmail || req.user.email || 'shivukumarangadi753@gmail.com';
    const emailResult = await sendOtpEmail(targetEmail, challenge.delivery.demoOtp, protectedAction, resourceId);

    return res.status(201).json({
      success: true,
      message: `OTP challenge generated and dispatched to ${targetEmail}.`,
      data: {
        ...challenge,
        emailDelivery: emailResult,
      },
    });
  } catch (err) {
    console.error('[OTP Generate Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to generate OTP challenge.' },
    });
  }
}

async function verify(req, res) {
  try {
    const { challengeId, protectedAction, otp } = req.body;

    if (!challengeId || !protectedAction || !otp) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'challengeId, protectedAction, and 6-digit otp are required.' },
      });
    }

    const cleanOtp = String(otp).trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_FORMAT', message: 'OTP must be exactly 6 numeric digits.' },
      });
    }

    const result = await verifyOtpChallenge(req.user.id, challengeId, protectedAction, cleanOtp);

    if (!result.valid) {
      const statusCode = result.error.code === 'EXPIRED' ? 410
        : result.error.code === 'MAX_ATTEMPTS_EXCEEDED' ? 429
        : result.error.code === 'NOT_FOUND' ? 404 : 400;

      return res.status(statusCode).json({
        success: false,
        error: result.error,
        data: { attemptsRemaining: result.attemptsRemaining },
      });
    }

    return res.status(200).json({
      success: true,
      message: 'OTP successfully verified.',
      data: result,
    });
  } catch (err) {
    console.error('[OTP Verify Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to verify OTP challenge.' },
    });
  }
}

async function resend(req, res) {
  try {
    const { challengeId } = req.body;

    if (!challengeId) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'challengeId is required.' },
      });
    }

    const result = await resendOtpChallenge(req.user.id, challengeId);

    if (!result.success) {
      const statusCode = result.error.code === 'RESEND_COOLDOWN' ? 429
        : result.error.code === 'NOT_FOUND' ? 404 : 400;

      return res.status(statusCode).json({
        success: false,
        error: result.error,
      });
    }

    // Send resend email
    const targetEmail = req.body.recipientEmail || req.user.email || 'shivukumarangadi753@gmail.com';
    if (result.data?.delivery?.demoOtp) {
      await sendOtpEmail(targetEmail, result.data.delivery.demoOtp, 'otp_resend');
    }

    return res.status(200).json({
      success: true,
      message: `A fresh OTP code has been generated and sent to ${targetEmail}.`,
      data: result.data,
    });
  } catch (err) {
    console.error('[OTP Resend Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to resend OTP.' },
    });
  }
}

module.exports = {
  generate,
  verify,
  resend,
};
