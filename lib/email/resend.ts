import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY!);

const FROM = process.env.RESEND_FROM_EMAIL ?? "noreply@cms.example.com";
const FROM_NAME = process.env.RESEND_FROM_NAME ?? "Enterprise CMS";
const FROM_ADDRESS = `${FROM_NAME} <${FROM}>`;

export async function sendWelcomeEmail(to: string, name: string) {
  return resend.emails.send({
    from: FROM_ADDRESS,
    to,
    subject: `Welcome to ${FROM_NAME}!`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #1a1a2e;">Welcome, ${name}!</h1>
        <p>Thank you for joining ${FROM_NAME}. We're thrilled to have you on board.</p>
        <p>Explore our latest articles, save your favorites, and join the conversation.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}" 
           style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 16px;">
          Start Reading
        </a>
        <p style="color: #666; margin-top: 32px; font-size: 14px;">
          If you have any questions, reply to this email.
        </p>
      </div>
    `,
  });
}

export async function sendCommentNotification(data: {
  to: string;
  authorName: string;
  commenterName: string;
  postTitle: string;
  postSlug: string;
  commentContent: string;
}) {
  return resend.emails.send({
    from: FROM_ADDRESS,
    to: data.to,
    subject: `New comment on "${data.postTitle}"`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a1a2e;">New Comment on Your Post</h2>
        <p>Hi ${data.authorName},</p>
        <p><strong>${data.commenterName}</strong> commented on <strong>"${data.postTitle}"</strong>:</p>
        <blockquote style="border-left: 4px solid #6366f1; padding-left: 16px; color: #444; margin: 16px 0;">
          ${data.commentContent}
        </blockquote>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/${data.postSlug}#comments"
           style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none;">
          View Comment
        </a>
      </div>
    `,
  });
}

export async function sendWeeklyDigest(to: string, name: string, posts: Array<{ title: string; slug: string; excerpt: string }>) {
  const postList = posts
    .map(
      (p) => `
      <div style="margin-bottom: 24px; border-bottom: 1px solid #eee; padding-bottom: 24px;">
        <h3 style="margin: 0 0 8px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/${p.slug}" style="color: #6366f1; text-decoration: none;">
            ${p.title}
          </a>
        </h3>
        <p style="color: #666; margin: 0;">${p.excerpt}</p>
      </div>
    `
    )
    .join("");

  return resend.emails.send({
    from: FROM_ADDRESS,
    to,
    subject: `Your Weekly Digest from ${FROM_NAME}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #1a1a2e;">Weekly Digest</h1>
        <p>Hi ${name}, here's what you missed this week:</p>
        ${postList}
        <a href="${process.env.NEXT_PUBLIC_APP_URL}"
           style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 8px;">
          Read More
        </a>
        <p style="color: #999; font-size: 12px; margin-top: 32px;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/unsubscribe" style="color: #999;">Unsubscribe</a>
        </p>
      </div>
    `,
  });
}

export async function sendAiBatchComplete(to: string, name: string, count: number) {
  return resend.emails.send({
    from: FROM_ADDRESS,
    to,
    subject: `AI Batch Generation Complete — ${count} articles ready`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a1a2e;">Batch Generation Complete</h2>
        <p>Hi ${name},</p>
        <p>Your AI batch generation job has completed. <strong>${count} articles</strong> have been generated and saved as drafts.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/posts?status=draft"
           style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 8px;">
          Review Drafts
        </a>
      </div>
    `,
  });
}
