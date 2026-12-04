import { Resend } from "resend";

export interface EmailSendResult {
  delivered: boolean;
  configured: boolean;
  reason?: string;
}

export interface EmailPayload {
  subject: string;
  html: string;
  text: string;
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
  sendWelcomeEmail?(to: string, name: string): Promise<EmailSendResult>;
  sendAchievementUnlockedEmail?(
    to: string,
    name: string,
    payload: {
      title: string;
      description: string;
      criteriaText: string;
      achievementSlug: string;
    }
  ): Promise<EmailSendResult>;
  sendStreakMilestoneEmail?(
    to: string,
    name: string,
    payload: { streakDays: number }
  ): Promise<EmailSendResult>;
  sendLearningMilestoneEmail?(
    to: string,
    name: string,
    payload: {
      milestoneTitle: string;
      message: string;
      linkUrl?: string | null;
    }
  ): Promise<EmailSendResult>;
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

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildSafeHref(linkUrl?: string | null): string {
  const base = getAppUrl();
  if (linkUrl && linkUrl.startsWith("/") && !linkUrl.startsWith("//")) {
    return `${base}${linkUrl}`;
  }
  return base;
}

export function buildWelcomeEmail(name: string): EmailPayload {
  const libraryUrl = `${getAppUrl()}/library`;
  return {
    subject: "Welcome to Learn Rubi — start your Data Analytics journey",
    text: `Hi ${name},\n\nWelcome to Learn Rubi! Your learning account is active and ready.\nExplore structured lessons in Excel, SQL, Python, Power BI, and DAX:\n${libraryUrl}\n\nHappy learning,\nLearn Rubi`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#0B1F3A;">
        <h2>Welcome to Learn Rubi!</h2>
        <p>Hi ${escapeHtml(name)},</p>
        <p>Your account is ready. Pick up lessons across Analytics Fundamentals, Excel, SQL, Python, Power BI, and DAX — your progress and achievements sync automatically.</p>
        <p style="margin:24px 0;">
          <a href="${libraryUrl}" style="background:#10B981;color:#ffffff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700;">
            Explore Learning Library
          </a>
        </p>
        <p style="font-size:12px;color:#475569;">Manage your notification preferences anytime on your Learn Rubi profile page.</p>
      </div>
    `,
  };
}

export function buildAchievementUnlockedEmail(
  name: string,
  payload: {
    title: string;
    description: string;
    criteriaText: string;
    achievementSlug: string;
  }
): EmailPayload {
  const achUrl = `${getAppUrl()}/achievements?highlight=${encodeURIComponent(payload.achievementSlug)}`;
  return {
    subject: `Achievement unlocked: ${payload.title}`,
    text: `Hi ${name},\n\nCongratulations! You unlocked the "${payload.title}" achievement on Learn Rubi.\n${payload.description} (${payload.criteriaText})\n\nView your achievements:\n${achUrl}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#0B1F3A;">
        <p style="font-size:12px;font-weight:700;text-transform:uppercase;color:#10B981;margin:0;">Achievement Unlocked</p>
        <h2 style="margin-top:6px;">${escapeHtml(payload.title)}</h2>
        <p>Hi ${escapeHtml(name)},</p>
        <p>${escapeHtml(payload.description)}</p>
        <p style="font-size:13px;font-weight:600;color:#059669;">Milestone: ${escapeHtml(payload.criteriaText)}</p>
        <p style="margin:24px 0;">
          <a href="${achUrl}" style="background:#0B1F3A;color:#ffffff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700;">
            View Achievements
          </a>
        </p>
      </div>
    `,
  };
}

export function buildStreakMilestoneEmail(
  name: string,
  payload: { streakDays: number }
): EmailPayload {
  const dashUrl = getAppUrl();
  return {
    subject: `${payload.streakDays}-day learning streak reached on Learn Rubi!`,
    text: `Hi ${name},\n\nGreat consistency! You reached a ${payload.streakDays}-day active learning streak on Learn Rubi.\nKeep going:\n${dashUrl}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#0B1F3A;">
        <p style="font-size:12px;font-weight:700;text-transform:uppercase;color:#D97706;margin:0;">Streak Milestone</p>
        <h2 style="margin-top:6px;">${payload.streakDays}-Day Learning Streak!</h2>
        <p>Hi ${escapeHtml(name)},</p>
        <p>Consistent daily practice compounds fast. Keep your momentum going with a quick lesson or practice challenge today.</p>
        <p style="margin:24px 0;">
          <a href="${dashUrl}" style="background:#10B981;color:#ffffff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700;">
            Continue Learning
          </a>
        </p>
      </div>
    `,
  };
}

export function buildLearningMilestoneEmail(
  name: string,
  payload: {
    milestoneTitle: string;
    message: string;
    linkUrl?: string | null;
  }
): EmailPayload {
  const targetUrl = buildSafeHref(payload.linkUrl);
  return {
    subject: `Learn Rubi Milestone: ${payload.milestoneTitle}`,
    text: `Hi ${name},\n\n${payload.milestoneTitle}\n${payload.message}\n\nOpen Learn Rubi:\n${targetUrl}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#0B1F3A;">
        <p style="font-size:12px;font-weight:700;text-transform:uppercase;color:#2563EB;margin:0;">Learning Milestone</p>
        <h2 style="margin-top:6px;">${escapeHtml(payload.milestoneTitle)}</h2>
        <p>Hi ${escapeHtml(name)},</p>
        <p>${escapeHtml(payload.message)}</p>
        <p style="margin:24px 0;">
          <a href="${targetUrl}" style="background:#0B1F3A;color:#ffffff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700;">
            Open Dashboard
          </a>
        </p>
      </div>
    `,
  };
}

export async function sendRawEmail(params: {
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
    return sendRawEmail({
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
    return sendRawEmail({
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
    return sendRawEmail({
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

  async sendWelcomeEmail(to: string, name: string) {
    const payload = buildWelcomeEmail(name);
    return sendRawEmail({ to, ...payload });
  },

  async sendAchievementUnlockedEmail(
    to: string,
    name: string,
    payload: {
      title: string;
      description: string;
      criteriaText: string;
      achievementSlug: string;
    }
  ) {
    const built = buildAchievementUnlockedEmail(name, payload);
    return sendRawEmail({ to, ...built });
  },

  async sendStreakMilestoneEmail(
    to: string,
    name: string,
    payload: { streakDays: number }
  ) {
    const built = buildStreakMilestoneEmail(name, payload);
    return sendRawEmail({ to, ...built });
  },

  async sendLearningMilestoneEmail(
    to: string,
    name: string,
    payload: {
      milestoneTitle: string;
      message: string;
      linkUrl?: string | null;
    }
  ) {
    const built = buildLearningMilestoneEmail(name, payload);
    return sendRawEmail({ to, ...built });
  },
};
