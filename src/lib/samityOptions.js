import { formatMoney } from "./formatMoney";
import { toBanglaNumber } from "./toBanglaNumber";

// পদের অনুমতি — দেখা সবার থাকে, তাই তালিকায় নেই
export const PERMISSIONS = [
  { key: "collect", label: "চাঁদা নেওয়া ও রসিদ", hint: "টাকা নেওয়া, রসিদ পাঠানো" },
  { key: "voidReceipt", label: "রসিদ বাতিল", hint: "ভুল রসিদ বাতিল করা (কারণসহ)" },
  { key: "expense", label: "খরচ লেখা", hint: "খরচ যোগ ও বাতিল" },
  { key: "bank", label: "টাকা সরানো", hint: "ব্যাংক বা bKash এ জমা, তোলা, একজনের হাত থেকে আরেকজনের হাতে" },
  { key: "shops", label: "দোকান ও সদস্য", hint: "দোকান যোগ, মালিক বা যিনি চালান বদল" },
  { key: "fees", label: "চাঁদার অঙ্ক ও বিল", hint: "মাসিক চাঁদা ঠিক করা, মাসের বিল, বিশেষ চাঁদা" },
  { key: "notice", label: "নোটিশ", hint: "নোটিশ লেখা ও পাঠানো" },
  { key: "committee", label: "কমিটি পরিচালনা", hint: "দাওয়াত, পদ বানানো, বদলানো, দেওয়া" },
  { key: "settings", label: "সমিতির সেটিং", hint: "নাম, ঠিকানা, হিসাব বন্ধের দিন" },
  { key: "closeMonth", label: "মাস বন্ধ করা", hint: "মাসের হিসাব বন্ধ ও আবার খোলা" },
  { key: "lateEntry", label: "বন্ধ মাসে লেখা", hint: "বন্ধ মাসের তারিখে রসিদ, খরচ বা টাকা সরানো (কারণসহ)" },
];

export const permissionLabel = (key) => PERMISSIONS.find((item) => item.key === key)?.label ?? key;

const MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

// "2026-11" → "নভেম্বর ২০২৬"
export const monthName = (month) => (month ? `${MONTHS[Number(month.slice(5, 7)) - 1]} ${toBanglaNumber(month.slice(0, 4))}` : "");
export const shortMonth = (month) => MONTHS[Number(month.slice(5, 7)) - 1];

// এই মাস — বাংলাদেশের সময়ে
export const thisMonth = () => new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 7);

// হিসাব শুরু থেকে এ মাস পর্যন্ত, নতুন মাস আগে
export const monthsSince = (startMonth) => {
  const list = [];
  for (let month = thisMonth(); month >= startMonth; ) {
    list.push(month);
    const [year, number] = month.split("-").map(Number);
    month = number === 1 ? `${year - 1}-12` : `${year}-${String(number - 1).padStart(2, "0")}`;
  }
  return list;
};

// মাসের কোন তারিখে — তারিখ বাছার ঘরের জন্য (YYYY-MM-DD)
export const todayInput = () => new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);

// সদস্যদের দেখার link — login ছাড়া
export const samityViewLink = (token) => `${window.location.origin}/s/${token}`;
// দোকান মালিকের নিজের পাতা আর রসিদ যাচাই
export const samityShopLink = (token) => `${window.location.origin}/s/shop/${token}`;
export const samityReceiptLink = (code) => `${window.location.origin}/s/r/${code}`;

// PDF এর জন্য বাংলা সংখ্যায় — ৳২৫,০০০ আর ২২ নভেম্বর ২০২৬
export const bnMoney = (amount) => toBanglaNumber(formatMoney(amount));
export const bnDate = (date) => new Date(date).toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });

// দোকানের পরিচয় — "G-01 · রহিম টেলার্স"; নাম না থাকলে শুধু নম্বর
export const shopLabel = (number, businessName) => (businessName ? `${number} · ${businessName}` : number);

export const floorText = (floor) => (floor === 0 ? "নিচতলা" : floor < 0 ? `বেসমেন্ট ${toBanglaNumber(-floor)}` : `${toBanglaNumber(floor)} তলা`);

export const BILL_STATUS = {
  Paid: { label: "দিয়েছেন", variant: "success" },
  Partial: { label: "কিছু বাকি", variant: "warning" },
  Unpaid: { label: "বাকি", variant: "danger" },
};

// বিলের নাম — মাসিক, পুরনো বাকি, বিশেষ চাঁদা
export const billTitle = (bill) => (bill.kind === "Opening" || bill.billKind === "Opening" ? "পুরনো বাকি" : bill.kind === "Special" || bill.billKind === "Special" ? bill.levyName : `${monthName(bill.billMonth ?? bill.month)} মাসের চাঁদা`);

// ============================================================
// টাকার জায়গা — "h:<user>" কারও হাতের নগদ, "a:<account>" ব্যাংক বা মোবাইল ব্যাংকিং
// ============================================================
export const ACCOUNT_KINDS = [
  { value: "Bank", label: "ব্যাংক" },
  { value: "Mobile", label: "মোবাইল ব্যাংকিং (bKash, Nagad)" },
];

export const accountKindLabel = (kind) => (kind === "Mobile" ? "মোবাইল ব্যাংকিং" : "ব্যাংক");

export const handKey = (userId) => `h:${userId}`;
export const accountKey = (accountId) => `a:${accountId}`;

// বাছার তালিকা — কমিটির এখনকার মানুষের হাত, তারপর খোলা account
export const placeOptions = (samity, { hands = true, accounts = true } = {}) => [
  ...(hands ? samity.members.filter(({ status, user }) => status === "Active" && user).map(({ user, name }) => ({ value: handKey(user), label: `${name} এর হাতে` })) : []),
  ...(accounts ? samity.accounts.filter(({ isArchived }) => !isArchived).map(({ _id, name }) => ({ value: accountKey(_id), label: name })) : []),
];

export const placeLabel = (place) => (place.type === "Hand" ? `${place.name || "—"} এর হাতে` : place.name);

// টাকা সরানোর ধরন — দুই দিকের জায়গা দেখে
export const transferKind = ({ from, to }) => (from.account && to.account ? "account বদল" : from.account ? "তোলা" : to.account ? "জমা" : "হাত বদল");

// খরচের খাত — শুরুতে এগুলো, পরে যা লেখা হয় সেগুলোও যোগ হয়
export const DEFAULT_EXPENSE_CATEGORIES = ["দারোয়ানের বেতন", "পরিষ্কার", "বিদ্যুৎ বিল", "পানি", "লিফট", "মেরামত", "অফিস খরচ"];
