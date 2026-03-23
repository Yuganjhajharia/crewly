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

export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  try {
    // If no real SMTP user is configured, DO NOT attempt to send email even in production, 
    // to prevent the API request from hanging or failing entirely.
    if (!process.env.SMTP_USER || process.env.SMTP_USER === 'ethereal.user@ethereal.email') {
      console.log('Skipping email send without real credentials: ', subject, to);
      return true;
    }

    const info = await transporter.sendMail({
      from: `"Crewly" <${process.env.FROM_EMAIL || 'noreply@crewly.app'}>`,
      to,
      subject,
      html,
    });
    console.log('Message sent: %s', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

// Function to generate a standard 6-digit OTP
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}