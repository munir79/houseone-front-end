import { toBanglaNumber } from "@/lib/toBanglaNumber";

// ইঞ্জিনিয়ারের score — ভাগ, টিপস আর premium এর অবস্থার নাম; dashboard (English) আর Plan & Rules (বাংলা / English)
export const SCORE_TEXT = {
  en: {
    parts: {
      rating: "Rating",
      premium: "Pro boost",
      profile: "Profile",
      work: "Work proof",
      verified: "Verified documents",
      activity: "Activity & fast response",
      newMember: "New member boost",
    },
    unrated: "average until clients rate you",
    tips: {
      firstProject: () => "Add your first project",
      moreProjects: (tip) => `Add ${tip.count} more ${tip.count === 1 ? "project" : "projects"}`,
      feedback: () => "Ask a client for verified feedback",
      verify: () => "Verify your NID and one work document",
      profile: (tip) => `Complete your profile (${tip.missing.map((field) => ({ photo: "photo", about: "about", experience: "experience", office: "office address" })[field]).join(", ")})`,
      fastResponse: () => "Respond to leads within 2 hours",
    },
    premium: {
      full: "Full Pro boost — you appear first in search",
      rating_below_3_5: "Your Pro boost is reduced because your rating is below 3.5",
      rating_below_3: "Your rating is below 3.0 — no Pro boost and no top placement",
      no_project: "Add at least one project to get the Pro boost",
      fake_report: "No Pro boost — a fake report was upheld by Grihox",
      not_premium: "You are on Free",
    },
  },
  bn: {
    parts: {
      rating: "রেটিং",
      premium: "Pro সুবিধা",
      profile: "প্রোফাইল পূরণ",
      work: "কাজের প্রমাণ",
      verified: "কাগজ যাচাই",
      activity: "সক্রিয়তা ও দ্রুত সাড়া",
      newMember: "নতুন সদস্যের সুবিধা",
    },
    unrated: "গ্রাহক রেটিং না দেওয়া পর্যন্ত মাঝামাঝি ধরা",
    tips: {
      firstProject: () => "প্রথম প্রকল্প যোগ করুন",
      moreProjects: (tip) => `আরও ${toBanglaNumber(tip.count)}টা প্রকল্প যোগ করুন`,
      feedback: () => "একজন গ্রাহকের যাচাই করা মতামত চান",
      verify: () => "NID আর কাজের একটা কাগজ যাচাই করান",
      profile: (tip) => `প্রোফাইল পূরণ করুন (${tip.missing.map((field) => ({ photo: "ছবি", about: "নিজের কথা", experience: "অভিজ্ঞতা", office: "অফিসের ঠিকানা" })[field]).join(", ")})`,
      fastResponse: () => "lead এ ২ ঘণ্টার মধ্যে সাড়া দিন",
    },
    premium: {
      full: "পুরো Pro সুবিধা — খোঁজায় সবার আগে দেখাচ্ছেন",
      rating_below_3_5: "রেটিং ৩.৫ এর নিচে, তাই Pro সুবিধা অর্ধেক",
      rating_below_3: "রেটিং ৩.০ এর নিচে — Pro সুবিধা নেই, খোঁজায় আগেও থাকবেন না",
      no_project: "Pro সুবিধা পেতে অন্তত একটা প্রকল্প দিন",
      fake_report: "প্রমাণিত ভুয়া রিপোর্টের কারণে Pro সুবিধা নেই",
      not_premium: "আপনি Free package এ আছেন",
    },
  },
};

export const tipText = (lang, tip) => (SCORE_TEXT[lang].tips[tip.key] ?? (() => tip.key))(tip);
