// এই browser এর গোপন চিহ্ন — গ্রাহকের account নেই, তাই রেটিং আর রিপোর্ট এটা দিয়ে চেনা
const KEY = "houseone_device";

const newId = () => {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
};

// private window বা বন্ধ storage এ — এই পাতার জন্য নতুন চিহ্ন
let fallback = null;

export const getDeviceId = () => {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && /^[A-Za-z0-9_-]{16,64}$/.test(saved)) return saved;
    const id = newId();
    localStorage.setItem(KEY, id);
    return id;
  } catch {
    fallback ??= newId();
    return fallback;
  }
};
