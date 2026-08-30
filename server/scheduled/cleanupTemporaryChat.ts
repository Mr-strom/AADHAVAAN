import type { Request, Response } from "express";
import { purgeExpiredDecisionPins, purgeExpiredTemporaryMessages } from "../db";
import { sdk } from "../_core/sdk";

/** Cron-only cleanup. Safe to retry because deleting already-expired rows is idempotent. */
export async function cleanupTemporaryChat(req: Request, res: Response) {
  try {
    const user = await sdk.authenticateRequest(req);
    if (!user.isCron || !user.taskUid) return res.status(403).json({ error: "cron-only" });
    const deletedMessages = await purgeExpiredTemporaryMessages();
    const deletedPins = await purgeExpiredDecisionPins();
    return res.json({
      ok: true,
      deletedMessages,
      deletedPins,
      deleted: deletedMessages + deletedPins,
      taskUid: user.taskUid,
      ranAt: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown cleanup failure";
    return res.status(500).json({ error: message, timestamp: new Date().toISOString(), context: { route: "/api/scheduled/cleanup-temporary-chat" } });
  }
}
