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

function renderBrandedEmail(opts: {
  preheader: string;
  badgeText: string;
  badgeBg?: string;
  badgeColor?: string;
  heading: string;
  greetingName: string;
  bodyHtml: string;
  calloutHtml?: string;
  cta?: { label: string; url: string; bg?: string };
  fallbackUrl?: string;
  footerNote?: string;
}): string {
  const appUrl = getAppUrl();
  const badgeBg = opts.badgeBg ?? "#ECFDF5";
  const badgeColor = opts.badgeColor ?? "#047857";
  const ctaBg = opts.cta?.bg ?? "#10B981";
  const footerNote =
    opts.footerNote ??
    "Manage your notification preferences anytime on your Skill Bloom profile page.";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(opts.heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F1F5F9;font-family:'Plus Jakarta Sans','Segoe UI',Arial,sans-serif;color:#0B1F3A;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(opts.preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F1F5F9;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background-color:#0B1F3A;padding:24px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="display:inline-block;font-size:20px;font-weight:800;letter-spacing:-0.02em;color:#FFFFFF;">Skill Bloom</span>
                    <div style="font-size:12px;font-weight:600;color:#34D399;margin-top:3px;">Learn, Practice &amp; Grow • Data Analytics &amp; Power BI</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 28px 24px 28px;">
              <span style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:${badgeBg};color:${badgeColor};font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;">
                ${escapeHtml(opts.badgeText)}
              </span>
              <h1 style="margin:14px 0 12px 0;font-size:22px;line-height:1.3;font-weight:800;color:#0B1F3A;">
                ${escapeHtml(opts.heading)}
              </h1>
              <p style="margin:0 0 12px 0;font-size:15px;line-height:1.6;color:#334155;">
                Hi ${escapeHtml(opts.greetingName)},
              </p>
              <div style="font-size:15px;line-height:1.6;color:#334155;">
                ${opts.bodyHtml}
              </div>
              ${
                opts.calloutHtml
                  ? `<div style="margin:18px 0;padding:14px 16px;border-radius:12px;background-color:#F8FAFC;border:1px solid #E2E8F0;font-size:14px;line-height:1.5;color:#0B1F3A;">${opts.calloutHtml}</div>`
                  : ""
              }
              ${
                opts.cta
                  ? `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0 16px 0;">
                      <tr>
                        <td style="border-radius:10px;background-color:${ctaBg};">
                          <a href="${opts.cta.url}" style="display:inline-block;padding:13px 24px;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:10px;">
                            ${escapeHtml(opts.cta.label)}
                          </a>
                        </td>
                      </tr>
                    </table>`
                  : ""
              }
              ${
                opts.fallbackUrl
                  ? `<p style="margin:12px 0 0 0;font-size:12px;line-height:1.5;color:#64748B;word-break:break-all;">
                      If the button doesn&rsquo;t work, copy and paste this link into your browser:<br />
                      <a href="${opts.fallbackUrl}" style="color:#0B1F3A;text-decoration:underline;">${escapeHtml(opts.fallbackUrl)}</a>
                    </p>`
                  : ""
              }
            </td>
          </tr>
          <tr>
            <td style="background-color:#F8FAFC;border-top:1px solid #E2E8F0;padding:18px 28px;font-size:12px;line-height:1.5;color:#64748B;">
              <p style="margin:0 0 8px 0;">${escapeHtml(footerNote)}</p>
              <p style="margin:0;">
                <a href="${appUrl}" style="color:#0B1F3A;font-weight:600;text-decoration:none;">Dashboard</a>
                &nbsp;&bull;&nbsp;
                <a href="${appUrl}/library" style="color:#0B1F3A;font-weight:600;text-decoration:none;">Learning Library</a>
                &nbsp;&bull;&nbsp;
                <a href="${appUrl}/profile" style="color:#0B1F3A;font-weight:600;text-decoration:none;">Profile</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildWelcomeEmail(name: string): EmailPayload {
  const libraryUrl = `${getAppUrl()}/library`;
  return {
    subject: "Welcome to Skill Bloom — start your Data Analytics journey",
    text: `Hi ${name},\n\nWelcome to Skill Bloom! Your learning account is active and ready.\nExplore structured lessons in Excel, SQL, Python, Power BI, and DAX:\n${libraryUrl}\n\nHappy learning,\nSkill Bloom`,
    html: renderBrandedEmail({
      preheader: "Your Skill Bloom account is ready. Start your Data Analytics & Power BI journey.",
      badgeText: "Welcome",
      heading: "Welcome to Skill Bloom!",
      greetingName: name,
      bodyHtml:
        "<p style='margin:0 0 12px 0;'>Your account is ready. Pick up structured lessons across <strong>Analytics Fundamentals, Excel, SQL, Python, Power BI, and DAX</strong> &mdash; your progress, quizzes, and achievements sync automatically.</p>",
      cta: { label: "Explore Learning Library", url: libraryUrl, bg: "#10B981" },
    }),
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
  const libraryUrl = `${getAppUrl()}/library`;
  return {
    subject: `Achievement unlocked: ${payload.title}`,
    text: `Hi ${name},\n\nCongratulations! You unlocked the "${payload.title}" achievement on Skill Bloom.\n${payload.description} (${payload.criteriaText})\n\nKeep your momentum going and jump into your next lesson:\n${libraryUrl}\n\nView your achievements:\n${achUrl}`,
    html: renderBrandedEmail({
      preheader: `Congratulations! You unlocked "${payload.title}" on Skill Bloom — keep studying!`,
      badgeText: "Achievement Unlocked",
      heading: payload.title,
      greetingName: name,
      bodyHtml: `<p style="margin:0 0 12px 0;">${escapeHtml(payload.description)}</p><p style="margin:0;">Keep your momentum going &mdash; jump into your next lesson in the <a href="${libraryUrl}" style="color:#059669;font-weight:700;text-decoration:underline;">Learning Library</a> to unlock your next milestone!</p>`,
      calloutHtml: `<strong>Milestone:</strong> ${escapeHtml(payload.criteriaText)}`,
      cta: { label: "Continue Studying", url: libraryUrl, bg: "#10B981" },
      fallbackUrl: achUrl,
    }),
  };
}

export function buildStreakMilestoneEmail(
  name: string,
  payload: { streakDays: number }
): EmailPayload {
  const dashUrl = getAppUrl();
  return {
    subject: `${payload.streakDays}-day learning streak reached on Skill Bloom!`,
    text: `Hi ${name},\n\nGreat consistency! You reached a ${payload.streakDays}-day active learning streak on Skill Bloom.\nKeep going:\n${dashUrl}`,
    html: renderBrandedEmail({
      preheader: `You reached a ${payload.streakDays}-day learning streak on Skill Bloom.`,
      badgeText: "Streak Milestone",
      badgeBg: "#FEF3C7",
      badgeColor: "#B45309",
      heading: `${payload.streakDays}-Day Learning Streak!`,
      greetingName: name,
      bodyHtml:
        "<p style='margin:0;'>Consistent daily practice compounds fast. Keep your momentum going with a quick lesson or practice challenge today.</p>",
      cta: { label: "Continue Learning", url: dashUrl, bg: "#10B981" },
    }),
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
    subject: `Skill Bloom Milestone: ${payload.milestoneTitle}`,
    text: `Hi ${name},\n\n${payload.milestoneTitle}\n${payload.message}\n\nOpen Skill Bloom:\n${targetUrl}`,
    html: renderBrandedEmail({
      preheader: payload.milestoneTitle,
      badgeText: "Learning Milestone",
      badgeBg: "#EFF6FF",
      badgeColor: "#1D4ED8",
      heading: payload.milestoneTitle,
      greetingName: name,
      bodyHtml: `<p style="margin:0;">${escapeHtml(payload.message)}</p>`,
      cta: { label: "Open Dashboard", url: targetUrl, bg: "#0B1F3A" },
    }),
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
      subject: "Verify your Skill Bloom email address",
      text: `Hi ${name},\n\nVerify your Skill Bloom email address by opening this link (valid for 24 hours):\n${verifyUrl}\n\nIf you did not create an account, you can safely ignore this email.`,
      html: renderBrandedEmail({
        preheader: "Verify your email address to complete your Skill Bloom account setup.",
        badgeText: "Email Verification",
        heading: "Verify your Skill Bloom account",
        greetingName: name,
        bodyHtml:
          "<p style='margin:0;'>Please verify your email address to complete your Skill Bloom account setup. This verification link expires in <strong>24 hours</strong>.</p>",
        cta: { label: "Verify Email Address", url: verifyUrl, bg: "#10B981" },
        fallbackUrl: verifyUrl,
        footerNote:
          "If you did not create a Skill Bloom account, you can safely ignore this email.",
      }),
    });
  },

  async sendPasswordResetEmail(to: string, name: string, rawToken: string) {
    const resetUrl = `${getAppUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
    return sendRawEmail({
      to,
      subject: "Reset your Skill Bloom password",
      text: `Hi ${name},\n\nWe received a request to reset your Skill Bloom password. Open this link within 1 hour:\n${resetUrl}\n\nIf you didn't request this, ignore this email.`,
      html: renderBrandedEmail({
        preheader: "Reset your Skill Bloom password (link expires in 1 hour).",
        badgeText: "Security",
        badgeBg: "#F1F5F9",
        badgeColor: "#0B1F3A",
        heading: "Password Reset Request",
        greetingName: name,
        bodyHtml:
          "<p style='margin:0;'>We received a request to reset your Skill Bloom password. Click the button below to choose a new password. This link expires in <strong>1 hour</strong>.</p>",
        cta: { label: "Reset Password", url: resetUrl, bg: "#0B1F3A" },
        fallbackUrl: resetUrl,
        footerNote:
          "If you did not request a password reset, you can safely ignore this email.",
      }),
    });
  },

  async sendPasswordChangedNotice(to: string, name: string) {
    const resetPageUrl = `${getAppUrl()}/forgot-password`;
    return sendRawEmail({
      to,
      subject: "Your Skill Bloom password was changed",
      text: `Hi ${name},\n\nThis is a confirmation that your Skill Bloom password was just changed. If this wasn't you, reset your password immediately.`,
      html: renderBrandedEmail({
        preheader: "Confirmation that your Skill Bloom password was updated.",
        badgeText: "Security Notice",
        badgeBg: "#FEE2E2",
        badgeColor: "#B91C1C",
        heading: "Your password was updated",
        greetingName: name,
        bodyHtml:
          "<p style='margin:0;'>This is a confirmation that your Skill Bloom password was changed and older sessions have been signed out.</p>",
        calloutHtml:
          "If you did not make this change, reset your password immediately to secure your account.",
        cta: { label: "Secure Account", url: resetPageUrl, bg: "#0B1F3A" },
      }),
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
