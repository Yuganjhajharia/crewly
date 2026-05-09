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

