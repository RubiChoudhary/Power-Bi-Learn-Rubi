import { Resend } from "resend";

export interface EmailSendResult {
  delivered: boolean;
  configured: boolean;
  reason?: string;
}

export interface EmailProvider {
  isConfigured(): boolean;
  sendVerificationEmail(
    to: string,
    name: string,
    rawToken: string
  ): Promise<EmailSendResult>;
  sendPasswordResetEmail(
    to: string,
    name: string,
    rawToken: string
  ): Promise<EmailSendResult>;
  sendPasswordChangedNotice(to: string, name: string): Promise<EmailSendResult>;
}

function getAppUrl(): string {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function isEmailProviderConfigured(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY &&
      process.env.RESEND_API_KEY.trim().length > 0 &&
      process.env.EMAIL_FROM &&
      process.env.EMAIL_FROM.trim().length > 0
  );
}

async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailSendResult> {
  if (!isEmailProviderConfigured()) {
    return {
      delivered: false,
      configured: false,
      reason: "RESEND_API_KEY or EMAIL_FROM is not configured.",
    };
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
    });

    if (error) {
      console.error("[EMAIL_SEND_ERROR]", error.message);
      return {
        delivered: false,
        configured: true,
        reason: "Transactional email provider rejected the request.",
      };
    }

    return { delivered: true, configured: true };
  } catch (err) {
    console.error(
      "[EMAIL_SEND_EXCEPTION]",
      err instanceof Error ? err.message : "Unknown error"
    );
    return {
      delivered: false,
      configured: true,
      reason: "Failed to reach transactional email provider.",
    };
  }
}

export const emailService: EmailProvider = {
  isConfigured: isEmailProviderConfigured,

  async sendVerificationEmail(to: string, name: string, rawToken: string) {
    const verifyUrl = `${getAppUrl()}/verify-email?token=${encodeURIComponent(rawToken)}`;
    return sendEmail({
      to,
      subject: "Verify your Learn Rubi email address",
      text: `Hi ${name},\n\nVerify your Learn Rubi email address by opening this link (valid for 24 hours):\n${verifyUrl}\n\nIf you did not create an account, you can safely ignore this email.`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#0B1F3A;">
          <h2>Verify your Learn Rubi account</h2>
          <p>Hi ${escapeHtml(name)},</p>
          <p>Please verify your email address to complete your Learn Rubi setup. This link expires in 24 hours.</p>
          <p style="margin:24px 0;">
            <a href="${verifyUrl}" style="background:#10B981;color:#ffffff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700;">
              Verify Email Address
            </a>
          </p>
          <p style="font-size:12px;color:#475569;">If you did not create an account, you can ignore this message.</p>
        </div>
      `,
    });
  },

  async sendPasswordResetEmail(to: string, name: string, rawToken: string) {
    const resetUrl = `${getAppUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
    return sendEmail({
      to,
      subject: "Reset your Learn Rubi password",
      text: `Hi ${name},\n\nWe received a request to reset your Learn Rubi password. Open this link within 1 hour:\n${resetUrl}\n\nIf you didn't request this, ignore this email.`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#0B1F3A;">
          <h2>Password Reset Request</h2>
          <p>Hi ${escapeHtml(name)},</p>
          <p>Click the button below to choose a new password. This link expires in 1 hour.</p>
          <p style="margin:24px 0;">
            <a href="${resetUrl}" style="background:#0B1F3A;color:#ffffff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700;">
              Reset Password
            </a>
          </p>
          <p style="font-size:12px;color:#475569;">If you did not request a password reset, you can safely ignore this email.</p>
        </div>
      `,
    });
  },

  async sendPasswordChangedNotice(to: string, name: string) {
    return sendEmail({
      to,
      subject: "Your Learn Rubi password was changed",
      text: `Hi ${name},\n\nThis is a confirmation that your Learn Rubi password was just changed. If this wasn't you, reset your password immediately.`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#0B1F3A;">
          <h2>Password Updated</h2>
          <p>Hi ${escapeHtml(name)},</p>
          <p>Your Learn Rubi password was updated and older sessions have been signed out.</p>
          <p style="font-size:12px;color:#475569;">If you did not make this change, reset your password immediately.</p>
        </div>
      `,
    });
  },
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
