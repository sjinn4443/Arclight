const { getReminderStore } = require("../storage/reminder-store.cjs");
const { writesAllowed } = require("../security/emergency-mode.cjs");
const { resolvePushConfig } = require("./web-push-config.cjs");
const {
  deliverQueuedNotification,
  sendPush,
} = require("./notification-delivery.cjs");
const { dueMilestone } = require("./practice-reminder-policy.cjs");
const {
  NOTI06_CAMPAIGN,
  eligibleForCampaign,
} = require("./noti04-campaign.cjs");

async function dispatchPracticeReminders({
  store,
  send,
  now = Date.now(),
  campaign = null,
}) {
  if (!writesAllowed()) return 0;
  return store.runDispatchBatch(async () => {
    let sent = 0;
    for (const id of await store.ids({ campaign, limit: 100, now })) {
      if (!writesAllowed()) break;
      const result = await deliverQueuedNotification({
        store,
        id,
        send,
        now,
        batch: true,
        choose(record) {
          if (record.pendingActivationId || !record.welcomeSentAt)
            return {
              creditCampaign: eligibleForCampaign(record, campaign)
                ? campaign.id
                : null,
            };
          if (eligibleForCampaign(record, campaign))
            return { campaignId: campaign.id };
          if (now - (record.lastNotificationAt || 0) < 86400000) return null;
          const milestone = dueMilestone(record, now);
          return milestone ? { milestone } : null;
        },
      });
      if (result.sent) sent += 1;
    }
    return sent;
  });
}

function startPracticeReminderScheduler() {
  let running = false;
  let startupLogged = false;
  const tick = async () => {
    if (running || !writesAllowed()) return;
    running = true;
    try {
      const store = getReminderStore();
      const config = await resolvePushConfig({ store });
      if (!config) return;
      const sent = await dispatchPracticeReminders({
        store,
        campaign: NOTI06_CAMPAIGN,
        send: (subscription, payload) =>
          sendPush(subscription, payload, config),
      });
      if (sent || !startupLogged)
        console.warn(
          `[reminders] provider accepted ${sent} notification(s); campaign=${NOTI06_CAMPAIGN.id}`,
        );
      startupLogged = true;
    } catch {
      console.warn(
        "[reminders] delivery unavailable; retrying on next scheduled check",
      );
    } finally {
      running = false;
    }
  };
  const timer = setInterval(tick, 60000);
  timer.unref();
  void tick();
  return () => clearInterval(timer);
}
module.exports = { dispatchPracticeReminders, startPracticeReminderScheduler };
