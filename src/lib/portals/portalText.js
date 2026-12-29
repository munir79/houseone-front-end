import { toBanglaNumber } from "@/lib/toBanglaNumber";

// ============================================================
// সেবাদাতার portal এর সাধারণ লেখা — মিস্ত্রি আর গাড়িওয়ালা বাংলায়, ইঞ্জিনিয়ার ও নির্মাণ English এ
// (ইঞ্জিনিয়ার, আর্কিটেক্ট, ডেভেলপার — English এ কাজ করেন); portal config এ lang: "en"
// ============================================================
const TEXT = {
  bn: {
    groups: { work: "কাজ পাওয়া", show: "আমার কাজ দেখানো", trust: "সুনাম ও হিসাব", account: "অ্যাকাউন্ট" },
    goHome: "ড্যাশবোর্ডে যান",
    freeTitle: "এখন সম্পূর্ণ বিনামূল্যে",
    freeText: "দাম ঠিক হলে আগে থেকে জানানো হবে।",
    more: "আরও",
    notices: "নোটিশ",
    subscriptionText: "এখন সম্পূর্ণ বিনামূল্যে। দাম ঠিক হলে আগে থেকে জানানো হবে।",
    soon: "শিগগির",
    manager: "ম্যানেজার",
    managerOf: (name) => `${name} এর ম্যানেজার`,
    myProfile: "আমার প্রোফাইল",
    settings: "সেটিংস",
    logout: "বের হন",
    accountError: "Account আনা যায়নি",
    retry: "আবার চেষ্টা করুন",
    busy: "ব্যস্ত",
    free: "কাজ নিচ্ছি",
    busyTitle: "এখন ব্যস্ত",
    freeTitleLong: "এখন কাজ নিচ্ছি",
    busyHint: "খোঁজায় নিচে \"এখন ব্যস্ত\" লেখা দেখাবে। চাপলে আবার কাজ নেবেন।",
    freeHint: "খোঁজায় উপরে দেখাচ্ছে। ব্যস্ত হলে চাপুন।",
    nowFree: "এখন কাজ নিচ্ছেন — খোঁজায় উপরে দেখাবে",
    nowBusy: "এখন ব্যস্ত — খোঁজায় নিচে দেখাবে",
    notChanged: "বদলানো যায়নি।",
    newCount: (label, count) => `${label}, ${toBanglaNumber(count)}টা নতুন`,
  },
  en: {
    groups: { work: "GET WORK", show: "SHOWCASE", trust: "REPUTATION & STATS", account: "ACCOUNT" },
    goHome: "Go to dashboard",
    freeTitle: "Completely free for now",
    freeText: "We will tell you well before any pricing starts.",
    more: "More",
    notices: "Notifications",
    subscriptionText: "Completely free for now. We will tell you well before any pricing starts.",
    soon: "Soon",
    manager: "Manager",
    managerOf: (name) => `Manager of ${name}`,
    myProfile: "My profile",
    settings: "Settings",
    logout: "Log out",
    accountError: "Could not load your account",
    retry: "Try again",
    busy: "Busy",
    free: "Available",
    busyTitle: "Busy right now",
    freeTitleLong: "Available for work",
    busyHint: "Search shows you lower with a \"Busy\" tag. Tap to take work again.",
    freeHint: "You are shown higher in search. Tap when you are busy.",
    nowFree: "You are available — shown higher in search",
    nowBusy: "Marked busy — shown lower in search",
    notChanged: "Could not change it.",
    newCount: (label, count) => `${label}, ${count} new`,
  },
};

export const portalText = (lang) => TEXT[lang] ?? TEXT.bn;

// এক জায়গার ছোট লেখা — t("বাংলা", "English")
export const textPicker = (lang) => (bn, en) => (lang === "en" ? en : bn);

// সংখ্যা — বাংলা portal এ ১২৩, English portal এ 123
export const portalNumber = (lang, value) => (lang === "en" ? String(value) : toBanglaNumber(value));
