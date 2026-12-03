export const toPaise = (r: number) => Math.round(r * 100);
export const inr = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const feeFor = (paise: number) => Math.ceil((paise * Number(process.env.RAZORPAY_FEE_BPS ?? 236)) / 10000);
