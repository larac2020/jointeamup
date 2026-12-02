import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { APP_BASE_URL } from "@/lib/site-config";
import { alertIdempotencyKey, shouldSendMessageAlert } from "@/lib/message-alerts";

export async function touchMessagingActivity(userId: string) {
  await supabaseAdmin.from("messaging_activity").upsert({ user_id: userId, last_active_at: new Date().toISOString() });
}

/** Emails the recipient about a new message when the alert rules allow it. Never throws. */
export async function notifyNewMessage(args: { conversationId: string; senderId: string; recipientId: string; body: string }) {
  try {
    const now = new Date();
    const [consent, activity, last, sender] = await Promise.all([
      supabaseAdmin.from("user_consents").select("notifications_messages").eq("user_id", args.recipientId).maybeSingle(),
      supabaseAdmin.from("messaging_activity").select("last_active_at").eq("user_id", args.recipientId).maybeSingle(),
      supabaseAdmin.from("message_email_alerts").select("last_sent_at")
        .eq("conversation_id", args.conversationId).eq("recipient_id", args.recipientId).maybeSingle(),
      supabaseAdmin.from("profiles").select("first_name").eq("id", args.senderId).maybeSingle(),
    ]);
    const decision = shouldSendMessageAlert({
      senderId: args.senderId,
      recipientId: args.recipientId,
      notificationsMessages: consent.data?.notifications_messages ?? null,
      lastActiveAt: activity.data ? new Date(activity.data.last_active_at) : null,
      lastSentAt: last.data ? new Date(last.data.last_sent_at) : null,
      now,
    });
    if (!decision.send) {
      console.log(`[message-alert] skipped (${decision.reason}) conversation=${args.conversationId}`);
      return decision;
    }
    const { data: u } = await supabaseAdmin.auth.admin.getUserById(args.recipientId);
    const email = u?.user?.email;
    if (!email) return { send: false as const, reason: "no_email" as const };

    // Record first so concurrent messages don't double-send.
    await supabaseAdmin.from("message_email_alerts").upsert({
      conversation_id: args.conversationId, recipient_id: args.recipientId, last_sent_at: now.toISOString(),
    });
    const preview = args.body.length > 140 ? `${args.body.slice(0, 137)}…` : args.body;
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    const result = await sendTemplateEmail("new-message", email, {
      templateData: {
        senderName: sender.data?.first_name || "An athlete",
        preview,
        conversationUrl: `${APP_BASE_URL}/messages?c=${args.conversationId}`,
        settingsUrl: `${APP_BASE_URL}/settings`,
      },
      idempotencyKey: alertIdempotencyKey(args.conversationId, args.recipientId, now),
    });
    console.log(`[message-alert] sent=${result.sent} conversation=${args.conversationId}`);
    return result;
  } catch (e) {
    console.error("[message-alert] failed", e);
    return { send: false as const, reason: "error" as const };
  }
}
