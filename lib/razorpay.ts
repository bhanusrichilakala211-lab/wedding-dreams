import crypto from "crypto";
const id = () => process.env.RAZORPAY_KEY_ID, secret = () => process.env.RAZORPAY_KEY_SECRET;
export const razorpayConfigured = () => !!id() && !!secret();
export const isTestMode = () => !!id()?.startsWith("rzp_test_");
export async function createOrder(body: object) {
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: "Basic " + Buffer.from(`${id()}:${secret()}`).toString("base64"), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.description ?? "Razorpay order failed");
  return data as { id: string };
}
const safeEq = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
const hmac = (key: string, data: string) => crypto.createHmac("sha256", key).update(data).digest("hex");
export const verifyCheckoutSignature = (orderId: string, paymentId: string, sig: string) => safeEq(hmac(secret()!, `${orderId}|${paymentId}`), sig);
export const verifyWebhookSignature = (raw: string, sig: string) => !!process.env.RAZORPAY_WEBHOOK_SECRET && safeEq(hmac(process.env.RAZORPAY_WEBHOOK_SECRET, raw), sig);
