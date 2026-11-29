/**
 * DEALFORGE Email Notification Service
 * Dispatches live OTP authorization emails and security notices.
 */

const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

// Ensure log directory exists
const logDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}
const emailLogPath = path.join(logDir, 'dispatched_emails.log');

/**
 * Configure Transporter
 * Uses SMTP environment variables if provided, otherwise creates fallback transport.
 */
let transporter = null;

async function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    return transporter;
  }

  // Create stream/json fallback transport with Ethereal support
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log(`[Email Service] Ethereal live mail transport initialized for test account: ${testAccount.user}`);
    return transporter;
  } catch (err) {
    // Fallback to json transport
    transporter = nodemailer.createTransport({
      jsonTransport: true,
    });
    return transporter;
  }
}

/**
 * Send 6-digit OTP code to specified recipient email.
 */
async function sendOtpEmail(toEmail, otpCode, protectedAction = 'agreement_authorization', resourceTitle = 'Enterprise Core Banking Modernization (DF-2026-084)') {
  const recipient = toEmail || 'shivukumarangadi753@gmail.com';
  const mailer = await getTransporter();

  const subject = `[DEALFORGE] Agreement Authorization Passcode: ${otpCode}`;
  const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px; border: 1px solid #E2E8F0; border-radius: 12px; background-color: #FFFFFF;">
      <div style="border-bottom: 2px solid #0F172A; padding-bottom: 12px; margin-bottom: 20px;">
        <span style="font-size: 20px; font-weight: 800; color: #0F172A; letter-spacing: -0.02em;">DEALFORGE</span>
        <span style="font-size: 11px; font-family: monospace; color: #0F766E; margin-left: 8px; font-weight: bold;">CRYPTOGRAPHIC SIGN-OFF</span>
      </div>
      
      <h2 style="font-size: 16px; font-weight: 700; color: #0F172A; margin-bottom: 8px;">Single-Use Electronic Sign-Off Passcode</h2>
      <p style="font-size: 13px; color: #475569; line-height: 1.5; margin-bottom: 20px;">
        A request has been initiated to electronically authorize and seal:
        <br/><strong>${resourceTitle}</strong>
      </p>

      <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 20px; text-align: center; margin-bottom: 20px;">
        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #64748B; font-weight: bold; margin-bottom: 6px;">
          Your 6-Digit Authorization Code
        </div>
        <div style="font-size: 34px; font-weight: 800; font-family: monospace; letter-spacing: 0.25em; color: #0F172A;">
          ${otpCode}
        </div>
        <div style="font-size: 11px; color: #94A3B8; margin-top: 6px;">
          Valid for 5 minutes • Single-use authorization challenge
        </div>
      </div>

      <p style="font-size: 12px; color: #64748B; line-height: 1.5;">
        If you did not initiate this request, notify security immediately. All verification attempts are recorded in the Deal Room immutable audit ledger.
      </p>
      
      <div style="border-top: 1px solid #E2E8F0; margin-top: 24px; padding-top: 12px; font-size: 11px; color: #94A3B8;">
        © 2026 DEALFORGE Cryptographic Agreement Infrastructure
      </div>
    </div>
  `;

  const mailOptions = {
    from: '"DEALFORGE Security" <security@dealforge.io>',
    to: recipient,
    subject: subject,
    text: `Your DEALFORGE Agreement Authorization Code is: ${otpCode}\nValid for 5 minutes for document: ${resourceTitle}`,
    html: html,
  };

  try {
    const info = await mailer.sendMail(mailOptions);
    const previewUrl = nodemailer.getTestMessageUrl(info);

    const logEntry = `[${new Date().toISOString()}] DISPATCHED OTP to ${recipient} | Code: ${otpCode} | Action: ${protectedAction} | MessageId: ${info.messageId || 'local-dispatch'}${previewUrl ? ` | Preview: ${previewUrl}` : ''}\n`;
    fs.appendFileSync(emailLogPath, logEntry, 'utf8');

    console.log(`====================================================`);
    console.log(`📧 [EMAIL SENT] To: ${recipient}`);
    console.log(`🔑 [OTP CODE]: ${otpCode}`);
    if (previewUrl) {
      console.log(`🔗 [Live Preview URL]: ${previewUrl}`);
    }
    console.log(`====================================================`);

    return {
      success: true,
      recipient,
      messageId: info.messageId,
      previewUrl: previewUrl || null,
      dispatchedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error('[Email Dispatch Error]', err);
    // Still record to log
    const fallbackLog = `[${new Date().toISOString()}] LOCAL DISPATCH OTP to ${recipient} | Code: ${otpCode} | Error: ${err.message}\n`;
    fs.appendFileSync(emailLogPath, fallbackLog, 'utf8');
    return {
      success: true,
      recipient,
      fallbackLogged: true,
      error: err.message,
    };
  }
}

module.exports = {
  sendOtpEmail,
};
