import nodemailer from 'nodemailer';
export declare const transporter: nodemailer.Transporter<import("nodemailer/lib/smtp-transport").SentMessageInfo, import("nodemailer/lib/smtp-transport").Options>;
export declare function sendEmail({ to, subject, html }: {
    to: string;
    subject: string;
    html: string;
}): Promise<boolean>;
export declare function generateOTP(): string;
//# sourceMappingURL=email.d.ts.map