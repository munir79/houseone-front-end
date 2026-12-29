import { toBanglaNumber } from "@/lib/toBanglaNumber";

// মিস্ত্রির score আর নিয়ম — ড্যাশবোর্ড (বাংলা) আর প্ল্যান ও নিয়ম পাতা (বাংলা / English) আর PDF
// নিয়ম বদলালে এখানে লেখা আর backend এর mistri.score.js এর RULES_UPDATED_AT দুটোই বদলাতে হয়

export const SCORE_TEXT = {
  bn: {
    parts: {
      rating: "রেটিং",
      premium: "Pro সুবিধা",
      work: "কাজের প্রমাণ",
      profile: "প্রোফাইল পূরণ",
      verified: "কাগজ যাচাই",
      activity: "সক্রিয়তা ও দ্রুত সাড়া",
      newMember: "নতুন সদস্যের সুবিধা",
    },
    noShows: (count) => `গ্রাহক "আসেননি" জানিয়েছেন (৩০ দিনে ${toBanglaNumber(count)} বার)`,
    unrated: "গ্রাহক রেটিং না দেওয়া পর্যন্ত মাঝামাঝি ধরা",
    tips: {
      firstProof: () => "কাজের ছবি দিন — Pro সুবিধা চালু হবে",
      workPhotos: (tip) => `আরও ${toBanglaNumber(tip.count)}টা কাজের ছবি দিন`,
      moreJobs: () => "আরও কাজ পান — প্রতিটা কাজে নম্বর বাড়ে",
      verify: () => "কাগজ যাচাই করান",
      profile: (tip) => `প্রোফাইল পূরণ করুন (${tip.missing.map((field) => ({ photo: "ছবি", about: "নিজের কথা", experience: "অভিজ্ঞতা", visitCharge: "ভিজিট চার্জ", hours: "কাজের সময়" })[field]).join(", ")})`,
      fastRespond: () => "পোস্টের ২ ঘণ্টার মধ্যে সাড়া দিন",
    },
    premium: {
      full: "পুরো Pro সুবিধা — খোঁজায় আপনার দূরত্বের দলে সবার আগে",
      rating_below_3_5: "রেটিং ৩.৫ এর নিচে, তাই Pro সুবিধা অর্ধেক",
      rating_below_3: "রেটিং ৩.০ এর নিচে — Pro সুবিধা নেই, খোঁজায় আগেও থাকবেন না",
      no_proof: "Pro সুবিধা পেতে অন্তত একটা কাজের ছবি দিন বা একটা কাজ পান",
      fake_report: "প্রমাণিত ভুয়া রিপোর্টের কারণে Pro সুবিধা নেই",
      not_premium: "আপনি Free package এ আছেন",
    },
    noShowWarning: "৩০ দিনে ২ বার বা বেশি \"আসেননি\" — Pro হলেও খোঁজায় আগে নেই",
  },
  en: {
    parts: {
      rating: "Rating",
      premium: "Pro boost",
      work: "Work proof",
      profile: "Profile",
      verified: "Verified documents",
      activity: "Activity & fast responses",
      newMember: "New member boost",
    },
    noShows: (count) => `Customers reported "didn't come" (${count} in 30 days)`,
    unrated: "average until customers rate you",
    tips: {
      firstProof: () => "Add a work photo — turns on your Pro boost",
      workPhotos: (tip) => `Add ${tip.count} more work ${tip.count === 1 ? "photo" : "photos"}`,
      moreJobs: () => "Get more jobs — each one adds points",
      verify: () => "Verify your documents",
      profile: (tip) => `Complete your profile (${tip.missing.map((field) => ({ photo: "photo", about: "about", experience: "experience", visitCharge: "visit charge", hours: "hours" })[field]).join(", ")})`,
      fastRespond: () => "Respond within 2 hours of a post",
    },
    premium: {
      full: "Full Pro boost — first in your distance group in search",
      rating_below_3_5: "Your Pro boost is halved because your rating is below 3.5",
      rating_below_3: "Your rating is below 3.0 — no Pro boost and no top placement",
      no_proof: "Add a work photo or get a job to unlock the Pro boost",
      fake_report: "No Pro boost — a fake report was upheld by Grihox",
      not_premium: "You are on Free",
    },
    noShowWarning: "2 or more \"didn't come\" reports in 30 days — no top placement even on Pro",
  },
};

export const tipText = (lang, tip) => (SCORE_TEXT[lang].tips[tip.key] ?? (() => tip.key))(tip);

export const PLAN_NAMES = { bn: { free: "Free", pro: "Pro", business: "Business" }, en: { free: "Free", pro: "Pro", business: "Business" } };

// Package গুলো এক নজরে — দাম চালু হলে কী কী পাবেন
export const PLAN_TABLE = {
  bn: {
    head: ["", "Trial (৩০ দিন)", "Free", "Pro / Business"],
    rows: [
      ["\"আমি পারব\"", "সীমাহীন", "মাসে ৩টা", "সীমাহীন"],
      ["কাজের ছবি দেখায়", "৮টা", "৩টা", "৮টা"],
      ["নতুন পোস্টের নোটিশ", "সাথে সাথে", "৩০ মিনিট পরে", "সাথে সাথে"],
      ["খোঁজায় Call / WhatsApp", "✓", "✗ (অনুরোধ পাঠান)", "✓"],
      ["খোঁজায় দূরত্বের দলে আগে", "✓", "✗", "✓"],
      ["✓ Pro চিহ্ন", "✓", "✗", "✓"],
    ],
  },
  en: {
    head: ["", "Trial (30 days)", "Free", "Pro / Business"],
    rows: [
      ["\"I can do it\" responses", "Unlimited", "3 a month", "Unlimited"],
      ["Work photos shown", "8", "3", "8"],
      ["New post notices", "Instant", "30 minutes later", "Instant"],
      ["Call / WhatsApp in search", "✓", "✗ (send request)", "✓"],
      ["First in your distance group", "✓", "✗", "✓"],
      ["✓ Pro badge", "✓", "✗", "✓"],
    ],
  },
};

export const RULES = {
  bn: [
    {
      key: "score",
      title: "আপনার score কীভাবে হিসাব হয় (১০০ এর মধ্যে)",
      points: [
        "রেটিং ৪০ — গ্রাহকের রেটিং। অল্প রেটিং হলে মাঝামাঝি (৩.৫ তারা) ধরে হিসাব, যাতে একজনের ৫ তারায় হঠাৎ উপরে ওঠা না যায়।",
        "Pro সুবিধা ৩০ — Pro বা Business package এ। অন্তত ১টা কাজের ছবি বা Grihox এ ১টা পাওয়া কাজ লাগে। রেটিং ৩.৫ এর নিচে হলে ১৫, ৩.০ এর নিচে হলে ০। প্রমাণিত ভুয়া রিপোর্ট হলে ০।",
        "কাজের প্রমাণ ৮ — Grihox এ প্রতিটা পাওয়া কাজ ১ (সর্বোচ্চ ৬টা), অন্তত ৩টা কাজের ছবি থাকলে আরও ২।",
        "প্রোফাইল পূরণ ৭ — নিজের ছবি, কাজের সময়, অভিজ্ঞতা, নিজের কথা, ভিজিট চার্জ, কাজের ছবি।",
        "কাগজ যাচাই ৫ — যাচাই হলে পুরো ৫ (NID আর কাজের একটা কাগজ)।",
        "সক্রিয়তা ও দ্রুত সাড়া ৫ — শেষ ৭ দিনে portal এ এলে ৩; পোস্টের পরে গড়ে ২ ঘণ্টার মধ্যে সাড়া দিলে আরও ২ (১২ ঘণ্টার মধ্যে হলে ১)।",
        "নতুন সদস্যের সুবিধা +৫ — যোগ দেওয়ার পরে প্রথম ৩০ দিন, অন্তত ১টা কাজের ছবি থাকলে।",
        "\"আসেননি\" কাটা — শেষ ৩০ দিনে গ্রাহক \"আসেননি\" জানালে ১ বারে −৫, ২ বার বা বেশি হলে −১৫। ৩০ দিন পরে নিজে থেকে মুছে যায়।",
        "Score দিনে একবার আর প্রোফাইল বদলালে নতুন করে হিসাব হয়।",
      ],
    },
    {
      key: "order",
      title: "খোঁজায় আর সাড়ায় কে আগে",
      points: [
        "খোঁজা দূরত্বের দলে সাজানো — কাছের দল সবসময় আগে।",
        "প্রতিটা দলের ভেতরে Pro আগে, তারপর বাকিরা; দুই ভাগের ভেতরে score অনুযায়ী। কাছাকাছি score এর মানুষ এক দলে, প্রতিদিন পালা বদলায়।",
        "রেটিং ৩.০ এর নিচে নামলে, ৩০ দিনে ২ বার বা বেশি \"আসেননি\" হলে, বা ভুয়া রিপোর্ট প্রমাণ হলে Pro আগে থাকার সুবিধা হারান।",
        "গ্রাহক সাড়াগুলো দেখেন \"সবচেয়ে ভালো মিল\" আগে — score অনুযায়ী, সাথে \"দ্রুত সাড়া\", \"কাগজ যাচাই\" আর \"কাজের ছবি দেখিয়েছেন\" চিহ্ন।",
        "Busy থাকলে খোঁজায় সবার শেষে আর নতুন নোটিশ পান না।",
      ],
    },
    {
      key: "package",
      title: "Package আর Trial (দাম চালু হলে)",
      points: [
        "নতুন account খুললে ৩০ দিনের Trial — সব সুবিধা বিনামূল্যে। একজন একবারই Trial পান।",
        "Free: মাসে ৩টা \"আমি পারব\"; ৩টা কাজের ছবি দেখায় (বাকিগুলো মোছে না, লুকানো থাকে); নতুন পোস্টের নোটিশ ৩০ মিনিট পরে; খোঁজায় দেখান কিন্তু Call / WhatsApp নেই — গ্রাহক \"অনুরোধ পাঠান\"।",
        "Pro (মাসে ৳১৯৯): সীমাহীন সাড়া, ৮টা কাজের ছবি, নোটিশ সাথে সাথে, খোঁজায় দূরত্বের দলে আগে, ✓ Pro চিহ্ন, হিসাব, রেটিং ও শেয়ার পাতা।",
        "Free তে হিসাব, রেটিং ও রিভিউ আর শেয়ার ও QR পাতা বন্ধ; \"আমি পারব\" প্রতি মাসের ১ তারিখে আবার ৩টা।",
        "৩, ৬ বা ১২ মাস একসাথে নিলে কম পড়ে — ১২ মাসে ২ মাস ফ্রি। টাকা bKash দিয়ে; মেয়াদ থাকতেই আবার নিলে শেষ দিনের পরে যোগ হয়।",
        "এখন launch এর সময় — সবাই Pro এর সব সুবিধা বিনামূল্যে পাচ্ছেন। দাম চালুর আগে জানানো হবে।",
      ],
    },
    {
      key: "posts",
      title: "কাজের পোস্ট আর সাড়া",
      points: [
        "গ্রাহক পোস্ট দিলেই কাজের ধরন আর এলাকা মেলে এমন সবাই একসাথে নোটিশ পান — Busy নন এমন।",
        "রাত ১১টা থেকে সকাল ৭টার পোস্টের নোটিশ সকাল ৭টায় যায়।",
        "প্রতিটা পোস্টে সর্বোচ্চ ৮ জন সাড়া দিতে পারেন; গ্রাহক ৩ জনের সাথে যোগাযোগ করতে পারেন।",
        "সাড়ায় দাম লিখবেন না — দাম ফোনে ঠিক হয়। নিজের কাজের ৩টা পর্যন্ত ছবি দেখাতে পারেন, ভিজিট চার্জ প্রোফাইল থেকে দেখায়।",
        "লেখায় ফোন নম্বর বা link দেওয়া যাবে না — গ্রাহক যোগাযোগ করলে দুজনেই নম্বর পান।",
        "Grihox কোনো কমিশন নেয় না — গ্রাহক টাকা সরাসরি আপনাকে দেন।",
      ],
    },
    {
      key: "noshow",
      title: "\"আসেননি\" আর ব্লক",
      points: [
        "যোগাযোগের পরে কথা দিয়েও না গেলে গ্রাহক কাজের দিন থেকে ২ দিনের মধ্যে \"আসেননি\" জানাতে পারেন।",
        "৬০ দিনে ২ বার \"আসেননি\" হলে ৭ দিন নতুন কাজে সাড়া দেওয়া যায় না।",
        "\"আসেননি\" score থেকেও কাটে (উপরের নিয়ম)।",
        "গ্রাহক মিথ্যা কাজ দিলে বা ফোনে অন্য কিছু চাইলে কাজের পাতা থেকে \"ভুয়া পোস্ট\" জানান।",
      ],
    },
    {
      key: "reviews",
      title: "রেটিং, রিভিউ আর রিপোর্ট",
      points: [
        "কাজ শেষে গ্রাহক রেটিং দেন। Public প্রোফাইলে রেটিং সবসময় দেখায় আর score এ গোনা হয়।",
        "\"আমার সাড়া\" পাতা থেকে গ্রাহককে WhatsApp এ রেটিং চাইতে পারেন।",
        "কোনো রিভিউ ভুয়া মনে হলে রেটিং ও রিভিউ পাতা থেকে জানান — Super Admin এর সিদ্ধান্ত চূড়ান্ত।",
        "৩০ দিনে ৩ জন আলাদা মানুষ রিপোর্ট করলে প্রোফাইল খোঁজা থেকে সরে যায়, যতক্ষণ না Grihox যাচাই করে।",
      ],
    },
  ],
  en: [
    {
      key: "score",
      title: "How your score is calculated (out of 100)",
      points: [
        "Rating 40 — customer ratings. With few ratings we start from an average of 3.5 stars, so one 5-star rating cannot jump you to the top.",
        "Pro boost 30 — on the Pro or Business package. Needs at least one work photo or one job won on Grihox. Rating below 3.5 gives 15, below 3.0 gives 0. A proven fake report gives 0.",
        "Work proof 8 — 1 for each job won on Grihox (up to 6), plus 2 for at least 3 work photos.",
        "Profile 7 — your photo, hours, experience, about, visit charge and work photos.",
        "Verified documents 5 — full 5 once verified (NID and one work document).",
        "Activity & fast responses 5 — 3 for visiting the portal in the last 7 days; 2 more if you respond within 2 hours of a post on average (1 within 12 hours).",
        "New member boost +5 — first 30 days after joining, with at least one work photo.",
        "\"Didn't come\" cut — −5 for one customer report in the last 30 days, −15 for two or more. It clears itself after 30 days.",
        "Your score is recalculated once a day and whenever you change your profile.",
      ],
    },
    {
      key: "order",
      title: "Who comes first in search and responses",
      points: [
        "Search is grouped by distance — nearer groups always come first.",
        "Inside each group Pro comes first, then everyone else; inside both, by score. Similar scores share a band that rotates daily.",
        "You lose the Pro-first place if your rating drops below 3.0, you get 2 or more \"didn't come\" reports in 30 days, or a fake report is proven.",
        "Customers see responses in \"Best match\" order — by score — with \"Fast response\", \"Verified\" and \"Showed work photos\" tags.",
        "When Busy you show last in search and get no new notices.",
      ],
    },
    {
      key: "package",
      title: "Packages and trial (when pricing starts)",
      points: [
        "New accounts get a 30-day trial with everything free. One trial per person.",
        "Free: 3 \"I can do it\" responses a month; 3 work photos shown (the rest are kept, just hidden); new post notices 30 minutes later; listed in search without Call / WhatsApp — customers \"send a request\".",
        "Pro (৳199/month): unlimited responses, 8 work photos, instant notices, first in your distance group, ✓ Pro badge, insights, ratings and share pages.",
        "Insights, ratings and share pages are locked on Free; \"I can do it\" goes back to 3 on the 1st of every month.",
        "3, 6 or 12 months cost less — 12 months gives 2 months free. Pay with bKash; renewing early adds time after your current end date.",
        "Right now it is launch time — everyone gets all Pro features free. We will tell you before pricing starts.",
      ],
    },
    {
      key: "posts",
      title: "Job posts and responses",
      points: [
        "When a customer posts, everyone whose work type and area match is notified at once — if not Busy.",
        "Posts from 11pm to 7am are notified at 7am.",
        "Up to 8 people can respond to a post; the customer can contact 3.",
        "No prices in responses — prices are agreed on the phone. You can show up to 3 of your work photos; your visit charge comes from your profile.",
        "No phone numbers or links in text — both sides get numbers once the customer contacts you.",
        "Grihox takes no commission — customers pay you directly.",
      ],
    },
    {
      key: "noshow",
      title: "\"Didn't come\" and blocks",
      points: [
        "If you agree but don't turn up, the customer can report \"didn't come\" within 2 days of the job day.",
        "2 \"didn't come\" reports in 60 days blocks new responses for 7 days.",
        "\"Didn't come\" also cuts your score (rule above).",
        "If a customer posts a fake job or asks for something else on the phone, report it as a \"fake post\" from the job page.",
      ],
    },
    {
      key: "reviews",
      title: "Ratings, reviews and reports",
      points: [
        "Customers rate you after the job. Ratings always show on your public profile and count in your score.",
        "You can ask customers for a rating on WhatsApp from the \"My responses\" page.",
        "If a review looks fake, flag it from the Ratings & Reviews page — the Super Admin decides.",
        "If 3 different people report you in 30 days, your profile leaves search until Grihox checks.",
      ],
    },
  ],
};

export const PAGE_TEXT = {
  bn: {
    title: "প্ল্যান ও নিয়ম",
    subtitle: "আপনার package, score আর Grihox এর সব নিয়ম এক জায়গায়।",
    download: "PDF নামান",
    yourPlan: "আপনার package",
    launch: "Launch — Pro এর সব সুবিধা বিনামূল্যে",
    launchNote: "দাম চালু হলে নতুনদের ৩০ দিনের Trial থাকবে। দাম চালুর আগে জানানো হবে।",
    responses: "এই মাসে \"আমি পারব\"",
    photos: "কাজের ছবি",
    unlimited: "সীমাহীন",
    yourScore: "আপনার score",
    proFirst: "Pro — দূরত্বের দলে সবার আগে",
    nextSteps: "score বাড়াতে",
    rules: "নিয়ম",
    updated: "শেষ বদল",
    generated: "Grihox থেকে তৈরি",
    plans: "Package গুলো",
    notice: "নিয়ম বদলালে bell এ জানানো হবে।",
    pdfError: "PDF বানানো যায়নি",
  },
  en: {
    title: "Plan & Rules",
    subtitle: "Your package, your score and every Grihox rule in one place.",
    download: "Download PDF",
    yourPlan: "Your package",
    launch: "Launch — all Pro features free",
    launchNote: "When pricing starts, new accounts get a 30-day trial. We will tell you before pricing starts.",
    responses: "\"I can do it\" this month",
    photos: "Work photos",
    unlimited: "Unlimited",
    yourScore: "Your score",
    proFirst: "Pro — first in your distance group",
    nextSteps: "To raise your score",
    rules: "Rules",
    updated: "Last updated",
    generated: "Generated by Grihox",
    plans: "Packages",
    notice: "We will notify you in the bell when the rules change.",
    pdfError: "Could not create the PDF",
  },
};
