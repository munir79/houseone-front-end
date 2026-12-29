// support এর WhatsApp আর সময় — Help আর Contact পাতায়; WhatsApp .env এ না থাকলে "শীঘ্রই"
export const SUPPORT_WHATSAPP = (process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "").replace(/\D/g, "");
export const SUPPORT_HOURS = "10am – 8pm, every day";
