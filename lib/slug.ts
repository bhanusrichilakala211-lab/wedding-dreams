import { randomBytes } from "crypto";
export const makeSlug = (a: string, b: string) =>
  `${a}-${b}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) + "-" + randomBytes(3).toString("hex");
