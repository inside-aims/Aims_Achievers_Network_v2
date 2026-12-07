import { ConvexError, v } from "convex/values";
import { mutation } from "./_generated/server";
import { RateLimiter, HOUR } from "@convex-dev/rate-limiter";
import { components } from "./_generated/api";
import { resend } from "./resend";

const rateLimiter = new RateLimiter(components.rateLimiter, {
  // Max 5 messages an hour from the same email or phone
  contactMessageSubmit: { kind: "fixed window", rate: 5, period: HOUR },
});

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[\d\s-]{9,16}$/;

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
}

// Public contact form: stores the message and emails the team
export const submit = mutation({
  args: {
    name: v.string(),
    contact: v.string(),
    topic: v.optional(v.string()),
    message: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const name = args.name.trim();
    const raw = args.contact.trim();
    const contact = raw.includes("@") ? raw.toLowerCase() : raw;
    const message = args.message.trim();

    if (!name) throw new ConvexError("Please enter your name");
    if (!EMAIL_PATTERN.test(contact) && !PHONE_PATTERN.test(contact)) {
      throw new ConvexError("Enter an email address or phone number we can reply to");
    }
    if (message.length < 5) throw new ConvexError("Please write a short message");
    if (message.length > 4000) throw new ConvexError("Please keep your message under 4,000 characters");

    await rateLimiter.limit(ctx, "contactMessageSubmit", { key: contact, throws: true });

    const topic = args.topic?.trim() || undefined;
    await ctx.db.insert("contactMessages", {
      name,
      contact,
      topic,
      message,
      status: "new",
      createdAt: Date.now(),
    });

    try {
      await resend.sendEmail(ctx, {
        from: "AAN Platform <noreply@mail.xolace.app>",
        to: "hello@aimsachievers.network",
        subject: `Contact${topic ? ` (${topic})` : ""}: ${name}`,
        html: `
          <p><strong>${escapeHtml(name)}</strong> sent a message${topic ? ` about <strong>${escapeHtml(topic)}</strong>` : ""}.</p>
          <p>Reply to: ${escapeHtml(contact)}</p>
          <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
        `,
      });
    } catch (err) {
      console.error("Contact message notification email failed:", err);
    }

    return null;
  },
});
