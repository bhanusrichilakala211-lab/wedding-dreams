import { z } from "zod";
import { toPaise } from "./money";
const url = z.string().url().max(500).or(z.literal("")).transform(v => v || null);
export const dreamSchema = z.object({
  title: z.string().trim().min(1, "Give your dream a title").max(80),
  description: z.string().trim().max(600).optional().transform(v => v || null),
  imageUrl: url.optional(),
  targetRupees: z.coerce.number().min(100, "Target must be at least ₹100").max(100000000),
  offlineRupees: z.coerce.number().min(0).max(100000000).optional(),
  status: z.enum(["ACTIVE", "COMPLETED", "HIDDEN", "CLOSED"]).optional(),
}).strict().transform(({ targetRupees, offlineRupees, ...r }) => ({ ...r, targetAmount: toPaise(targetRupees), ...(offlineRupees !== undefined && { offlineCollectedAmount: toPaise(offlineRupees) }) }));
