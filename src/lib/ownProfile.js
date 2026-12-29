// ============================================================
// সেবাদাতা নিজের public পাতা দেখলে দেখা বা নম্বর নেওয়া গোনা হয় না
// portal খুললে নিজের code এই browser এ মনে রাখা হয়
// ============================================================
const KEY = "houseone_own_profile_codes";
const MAX_CODES = 5;

const readCodes = () => {
  try {
    const codes = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(codes) ? codes : [];
  } catch {
    return [];
  }
};

export const rememberOwnCode = (code) => {
  if (!code) return;
  try {
    const codes = readCodes();
    if (!codes.includes(code)) window.localStorage.setItem(KEY, JSON.stringify([code, ...codes].slice(0, MAX_CODES)));
  } catch {
    // মনে রাখা না গেলেও চলে
  }
};

export const isOwnCode = (code) => typeof window !== "undefined" && readCodes().includes(code);
