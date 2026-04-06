import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: parseInt(process.env.SMTP_PORT || '587') === 465,
  auth: {
    user: process.env.SMTP_USER || 'ethereal.user@ethereal.email',
    pass: process.env.SMTP_PASS || 'ethereal_password',
  },
});

// Warn on startup if SMTP is not configured for real email delivery
if (!process.env.SMTP_USER || process.env.SMTP_USER === 'ethereal.user@ethereal.email') {
  console.warn('\n⚠️  [EMAIL] No real SMTP provider configured. All emails will be silently skipped.');
  console.warn('   Set SMTP_HOST, SMTP_USER, SMTP_PASS, and FROM_EMAIL in your .env file.\n');
}

export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  try {
    // If no real SMTP user is configured, DO NOT attempt to send email even in production, 
    // to prevent the API request from hanging or failing entirely.
    if (!process.env.SMTP_USER || process.env.SMTP_USER === 'ethereal.user@ethereal.email') {
      return true;
    }

    const info = await transporter.sendMail({
      from: `"Crewly" <${process.env.FROM_EMAIL || 'noreply@crewly.app'}>`,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

/**
 * Sends a high-end, brand-aligned OTP email for login verification.
 */
export async function sendOTPEmail(to: string, otp: string) {
  const brandColor = '#0070f3'; // Modern blue
  const html = `
    <div style="font-family: 'Inter', system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #1a1a1a;">
      <div style="text-align: center; margin-bottom: 40px;">
        <h1 style="margin: 0; color: ${brandColor}; font-size: 28px; font-weight: 800; letter-spacing: -0.02em;">CREWLY</h1>
        <p style="color: #666; margin-top: 8px;">Premium Resource Management</p>
      </div>
      
      <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 20px; padding: 40px; text-align: center;">
        <h2 style="margin: 0 0 16px; font-size: 20px; font-weight: 600;">Verification Code</h2>
        <p style="color: #666; line-height: 1.5; margin-bottom: 32px;">Please enter the following code to sign in to your Crewly account. This code will expire in 10 minutes.</p>
        
        <div style="background: white; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; display: inline-block;">
          <span style="font-family: 'JetBrains Mono', monospace; font-size: 36px; font-weight: 700; letter-spacing: 0.1em; color: ${brandColor};">
            ${otp}
          </span>
        </div>
      </div>
      
      <div style="text-align: center; margin-top: 40px; color: #999; font-size: 13px;">
        <p>If you didn't request this code, you can safely ignore this email.</p>
        <p>&copy; ${new Date().getFullYear()} Crewly. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to,
    subject: `Login Verification Code: ${otp}`,
    html,
  });
}

// Function to generate a standard 6-digit OTP
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}