"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.transporter = void 0;
exports.sendEmail = sendEmail;
exports.generateOTP = generateOTP;
const nodemailer_1 = __importDefault(require("nodemailer"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.transporter = nodemailer_1.default.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: parseInt(process.env.SMTP_PORT || '587') === 465,
    auth: {
        user: process.env.SMTP_USER || 'ethereal.user@ethereal.email',
        pass: process.env.SMTP_PASS || 'ethereal_password',
    },
});
async function sendEmail({ to, subject, html }) {
    try {
        // Disable email sending in local dev to prevent hangs/timeouts
        if (process.env.NODE_ENV !== 'production' && !process.env.SMTP_USER) {
            console.log('Skipping email send in dev without credentials: ', subject, to);
            return true;
        }
        const info = await exports.transporter.sendMail({
            from: `"Crewly" <${process.env.FROM_EMAIL || 'noreply@crewly.app'}>`,
            to,
            subject,
            html,
        });
        console.log('Message sent: %s', info.messageId);
        return true;
    }
    catch (error) {
        console.error('Error sending email:', error);
        return false;
    }
}
// Function to generate a standard 6-digit OTP
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}
//# sourceMappingURL=email.js.map