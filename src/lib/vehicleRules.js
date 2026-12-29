import { toBanglaNumber } from "@/lib/toBanglaNumber";

// গাড়িওয়ালার score আর নিয়ম — ড্যাশবোর্ড (বাংলা) আর প্ল্যান ও নিয়ম পাতা (বাংলা / English) আর PDF
// নিয়ম বদলালে এখানে লেখা আর backend এর vehicle.score.js এর RULES_UPDATED_AT দুটোই বদলাতে হয়

export const SCORE_TEXT = {
  bn: {
    parts: {
      rating: "রেটিং",
      premium: "Pro সুবিধা",
      work: "কাজের প্রমাণ",
      profile: "প্রোফাইল পূরণ",
      verified: "কাগজ যাচাই",
      activity: "সক্রিয়তা ও দ্রুত দাম",
      newMember: "নতুন সদস্যের সুবিধা",
    },
    marks: (count) => `বাছা হওয়ার পরে বাতিল / না আসা (৩০ দিনে ${toBanglaNumber(count)} বার)`,
    unrated: "গ্রাহক রেটিং না দেওয়া পর্যন্ত মাঝামাঝি ধরা",
    tips: {
      firstProof: () => "কাজের ছবি দিন — Pro সুবিধা চালু হবে",
      workPhotos: (tip) => `আরও ${toBanglaNumber(tip.count)}টা কাজের ছবি দিন`,
      moreTrips: () => "আরও কাজ শেষ করুন — প্রতি ট্রিপে নম্বর বাড়ে",
      verify: () => "কাগজ যাচাই করান",
      profile: (tip) => `প্রোফাইল পূরণ করুন (${tip.missing.map((field) => ({ photo: "ছবি", about: "নিজের কথা", experience: "অভিজ্ঞতা", startingPrice: "শুরুর দাম", hours: "কাজের সময়" })[field]).join(", ")})`,
      fastBid: () => "নোটিশের ২ ঘণ্টার মধ্যে দাম দিন",
    },
    premium: {
      full: "পুরো Pro সুবিধা — খোঁজায় আপনার দূরত্বের দলে সবার আগে",
      rating_below_3_5: "রেটিং ৩.৫ এর নিচে, তাই Pro সুবিধা অর্ধেক",
      rating_below_3: "রেটিং ৩.০ এর নিচে — Pro সুবিধা নেই, খোঁজায় আগেও থাকবেন না",
      no_proof: "Pro সুবিধা পেতে অন্তত একটা কাজের ছবি দিন বা একটা ট্রিপ শেষ করুন",
      fake_report: "প্রমাণিত ভুয়া রিপোর্টের কারণে Pro সুবিধা নেই",
      not_premium: "আপনি Free package এ আছেন",
    },
    marksWarning: "৩০ দিনে ২ বার বা বেশি বাতিল — Pro হলেও খোঁজায় আগে নেই",
  },
  en: {
    parts: {
      rating: "Rating",
      premium: "Pro boost",
      work: "Work proof",
      profile: "Profile",
      verified: "Verified documents",
      activity: "Activity & fast bids",
      newMember: "New member boost",
    },
    marks: (count) => `Cancelled or no-show after being chosen (${count} in 30 days)`,
    unrated: "average until customers rate you",
    tips: {
      firstProof: () => "Add a work photo — turns on your Pro boost",
      workPhotos: (tip) => `Add ${tip.count} more work ${tip.count === 1 ? "photo" : "photos"}`,
      moreTrips: () => "Finish more trips — each one adds points",
      verify: () => "Verify your documents",
      profile: (tip) => `Complete your profile (${tip.missing.map((field) => ({ photo: "photo", about: "about", experience: "experience", startingPrice: "starting price", hours: "hours" })[field]).join(", ")})`,
      fastBid: () => "Bid within 2 hours of the notice",
    },
    premium: {
      full: "Full Pro boost — first in your distance group in search",
      rating_below_3_5: "Your Pro boost is halved because your rating is below 3.5",
      rating_below_3: "Your rating is below 3.0 — no Pro boost and no top placement",
      no_proof: "Add a work photo or finish a trip to get the Pro boost",
      fake_report: "No Pro boost — a fake report was upheld by Grihox",
      not_premium: "You are on Free",
    },
    marksWarning: "2 or more cancellations in 30 days — no top placement even on Pro",
  },
};

export const tipText = (lang, tip) => (SCORE_TEXT[lang].tips[tip.key] ?? (() => tip.key))(tip);

export const PLAN_NAMES = { bn: { free: "Free", pro: "Pro", business: "Business" }, en: { free: "Free", pro: "Pro", business: "Business" } };

// Package গুলো এক নজরে — দাম চালু হলে কী কী পাবেন
export const PLAN_TABLE = {
  bn: {
    head: ["", "Trial (৩০ দিন)", "Free", "Pro / Business"],
    rows: [
      ["কাজ পাওয়া গাড়ি", "সব", "১টা", "সীমাহীন"],
      ["নতুন অনুরোধের নোটিশ", "সাথে সাথে", "৩০ মিনিট পরে", "সাথে সাথে"],
      ["খোঁজায় Call / WhatsApp", "✓", "✗ (অনুরোধ পাঠান)", "✓"],
      ["খোঁজায় দূরত্বের দলে আগে", "✓", "✗", "✓"],
      ["বিড", "সীমাহীন", "মাসে কয়েকটা", "সীমাহীন"],
      ["✓ Pro চিহ্ন", "✓", "✗", "✓"],
      ["ম্যানেজার, চালকের link", "✓", "✗", "Business এ"],
    ],
  },
  en: {
    head: ["", "Trial (30 days)", "Free", "Pro / Business"],
    rows: [
      ["Vehicles that get work", "All", "1", "Unlimited"],
      ["New request notices", "Instant", "30 minutes later", "Instant"],
      ["Call / WhatsApp in search", "✓", "✗ (send request)", "✓"],
      ["First in your distance group", "✓", "✗", "✓"],
      ["Bids", "Unlimited", "A few a month", "Unlimited"],
      ["✓ Pro badge", "✓", "✗", "✓"],
      ["Managers, driver links", "✓", "✗", "On Business"],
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
        "Pro সুবিধা ৩০ — Pro বা Business package এ। অন্তত ১টা কাজের ছবি বা ১টা শেষ করা ট্রিপ লাগে। রেটিং ৩.৫ এর নিচে হলে ১৫, ৩.০ এর নিচে হলে ০। প্রমাণিত ভুয়া রিপোর্ট হলে ০।",
        "কাজের প্রমাণ ৮ — প্রতিটা শেষ করা ট্রিপ ১ (সর্বোচ্চ ৬টা), অন্তত ৩টা কাজের ছবি থাকলে আরও ২।",
        "প্রোফাইল পূরণ ৭ — নিজের ছবি, কাজের সময়, অভিজ্ঞতা, নিজের কথা, শুরুর দাম, কাজের ছবি।",
        "কাগজ যাচাই ৫ — যাচাই হলে পুরো ৫ (NID, ড্রাইভিং লাইসেন্স বা গাড়ির কাগজ)।",
        "সক্রিয়তা ও দ্রুত দাম ৫ — শেষ ৭ দিনে portal এ এলে ৩; নোটিশের পরে গড়ে ২ ঘণ্টার মধ্যে দাম দিলে আরও ২ (১২ ঘণ্টার মধ্যে হলে ১)।",
        "নতুন সদস্যের সুবিধা +৫ — যোগ দেওয়ার পরে প্রথম ৩০ দিন, অন্তত ১টা কাজের ছবি বা ট্রিপ থাকলে।",
        "বাতিলের কাটা — শেষ ৩০ দিনে বাছা হওয়ার পরে বাতিল বা না আসা ১ বার হলে −৫, ২ বার বা বেশি হলে −১৫। ৩০ দিন পরে নিজে থেকে মুছে যায়।",
        "Score দিনে একবার আর প্রোফাইল বদলালে নতুন করে হিসাব হয়।",
      ],
    },
    {
      key: "order",
      title: "খোঁজায় আর বিডে কে আগে",
      points: [
        "সরাসরি খোঁজা দূরত্বের দলে সাজানো — ০–৩, ৩–৭, ৭–১৫ আর ১৫ কিমির বেশি। কাছের দল সবসময় আগে।",
        "প্রতিটা দলের ভেতরে Pro আগে, তারপর বাকিরা; দুই ভাগের ভেতরে score অনুযায়ী। কাছাকাছি score এর মানুষ এক দলে, প্রতিদিন পালা বদলায়।",
        "রেটিং ৩.০ এর নিচে নামলে, ৩০ দিনে ২ বার বা বেশি বাতিল হলে, বা ভুয়া রিপোর্ট প্রমাণ হলে Pro আগে থাকার সুবিধা হারান।",
        "গ্রাহক বিড দেখেন \"সবচেয়ে ভালো মিল\" আগে — score অনুযায়ী, দাম দিয়ে নয়। সাথে \"দ্রুত দাম\", \"কাগজ যাচাই\" আর \"চাওয়া গাড়িই\" চিহ্ন।",
        "Busy থাকলে খোঁজায় সবার শেষে আর নতুন নোটিশ পান না।",
      ],
    },
    {
      key: "package",
      title: "Package আর Trial (দাম চালু হলে)",
      points: [
        "নতুন account খুললে ৩০ দিনের Trial — সব সুবিধা বিনামূল্যে। একজন একবারই Trial পান।",
        "Free: ১টা গাড়ি কাজ পায় — বাকি গাড়ি মোছে না, \"package এর বাইরে\" থাকে (খোঁজায় আসে না, অনুরোধ পায় না, বুকিংয়ে বসানো যায় না); নতুন অনুরোধের নোটিশ ৩০ মিনিট পরে; খোঁজায় দেখান কিন্তু Call / WhatsApp নেই — গ্রাহক \"অনুরোধ পাঠান\"; মাসে কয়েকটা বিড।",
        "Pro (নিজের গাড়ির মালিক, মাসে ৳২৯৯): সীমাহীন গাড়ি, নোটিশ সাথে সাথে, সীমাহীন বিড, খোঁজায় দূরত্বের দলে আগে, ✓ Pro চিহ্ন, হিসাব, রেটিং ও শেয়ার পাতা।",
        "Business (কোম্পানি, মাসে ৳৬৯৯): Pro এর সব, সাথে ম্যানেজার, চালকের link, ২০টা গ্যারেজ আর যাচাই করা কোম্পানি চিহ্ন। কোম্পানি account শুধু Business নিতে পারে।",
        "Free তে মাসে ৩টা নতুন বিড (প্রতি মাসের ১ তারিখে আবার ৩টা); আগের বিড বদলানো গোনা হয় না। হিসাব, রেটিং ও রিভিউ আর শেয়ার ও QR পাতা Free তে বন্ধ।",
        "৩, ৬ বা ১২ মাস একসাথে নিলে কম পড়ে — ১২ মাসে ২ মাস ফ্রি। টাকা bKash দিয়ে; মেয়াদ থাকতেই আবার নিলে শেষ দিনের পরে যোগ হয়।",
        "এখন launch এর সময় — সবাই Pro এর সব সুবিধা বিনামূল্যে পাচ্ছেন। দাম চালুর আগে জানানো হবে।",
      ],
    },
    {
      key: "requests",
      title: "নতুন অনুরোধ আর বিড",
      points: [
        "গ্রাহক অনুরোধ দিলেই এলাকা, গাড়ি আর গন্তব্য মেলে এমন সবাই একসাথে নোটিশ পান — দিনে কতগুলো নোটিশ, সেটা সেটিংসে নিজে ঠিক করেন।",
        "রাত ১১টা থেকে সকাল ৭টার অনুরোধের নোটিশ সকাল ৭টায় যায়।",
        "প্রতিটা অনুরোধে সর্বোচ্চ ১০টা বিড; একজন একবার। গ্রাহক বাছার আগে পর্যন্ত দাম বদলানো বা তুলে নেওয়া যায়।",
        "অন্য গাড়িওয়ালারা আপনার দাম দেখেন না। দামের সাথে ভাঙা হিসাব (গাড়ি ভাড়া, লেবার, প্যাকিং, অন্য খরচ) গ্রাহক দেখেন।",
        "নোট বা উত্তরে ফোন নম্বর বা link লেখা যাবে না — বাছা হলে দুজনেই নম্বর পান।",
        "Grihox কোনো কমিশন নেয় না — গ্রাহক টাকা সরাসরি আপনাকে দেন।",
      ],
    },
    {
      key: "cancel",
      title: "বাতিল, না আসা আর ব্লক",
      points: [
        "বাছা হওয়ার ২ ঘণ্টার মধ্যে বাতিল — হালকা দাগ।",
        "কাজের ২৪ ঘণ্টার বেশি আগে বাতিল — মাঝারি দাগ; ২৪ ঘণ্টার কম আগে — ভারী দাগ।",
        "কাজের দিনে না গেলে গ্রাহক \"গাড়ি আসেনি\" জানাতে পারেন — সবচেয়ে ভারী দাগ।",
        "৩০ দিনে ৩টা ভারী দাগ বা ২ বার \"আসেনি\" হলে ৭ দিন নতুন বিড দেওয়া যায় না।",
        "মাঝারি, ভারী আর \"আসেনি\" দাগ score থেকেও কাটে (উপরের নিয়ম)।",
        "গ্রাহক পাওয়া না গেলে কাজের দিন থেকে ২ দিনের মধ্যে \"গ্রাহক পাওয়া যায়নি\" জানান।",
      ],
    },
    {
      key: "reviews",
      title: "রেটিং, রিভিউ আর রিপোর্ট",
      points: [
        "কাজ শেষে গ্রাহক রেটিং দেন। Public প্রোফাইলে রেটিং সবসময় দেখায় আর score এ গোনা হয়।",
        "কোনো রিভিউ ভুয়া মনে হলে রেটিং ও রিভিউ পাতা থেকে জানান — Super Admin এর সিদ্ধান্ত চূড়ান্ত।",
        "৩০ দিনে ৩ জন আলাদা মানুষ রিপোর্ট করলে প্রোফাইল খোঁজা থেকে সরে যায়, যতক্ষণ না Grihox যাচাই করে।",
        "Super Admin রিপোর্ট প্রমাণ করলে Pro সুবিধা ০ আর খোঁজায় আগে থাকার সুবিধা থাকে না।",
      ],
    },
  ],
  en: [
    {
      key: "score",
      title: "How your score is calculated (out of 100)",
      points: [
        "Rating 40 — customer ratings. With few ratings we start from an average of 3.5 stars, so one 5-star rating cannot jump you to the top.",
        "Pro boost 30 — on the Pro or Business package. Needs at least one work photo or one finished trip. Rating below 3.5 gives 15, below 3.0 gives 0. A proven fake report gives 0.",
        "Work proof 8 — 1 for each finished trip (up to 6), plus 2 for at least 3 work photos.",
        "Profile 7 — your photo, hours, experience, about, starting price and work photos.",
        "Verified documents 5 — full 5 once verified (NID, driving licence or vehicle papers).",
        "Activity & fast bids 5 — 3 for visiting the portal in the last 7 days; 2 more if you bid within 2 hours of the notice on average (1 within 12 hours).",
        "New member boost +5 — first 30 days after joining, with at least one work photo or trip.",
        "Cancellation cut — cancelling or not showing up after being chosen: −5 for one in the last 30 days, −15 for two or more. It clears itself after 30 days.",
        "Your score is recalculated once a day and whenever you change your profile.",
      ],
    },
    {
      key: "order",
      title: "Who comes first in search and bids",
      points: [
        "Direct search is grouped by distance — 0–3, 3–7, 7–15 and over 15 km. Nearer groups always come first.",
        "Inside each group Pro comes first, then everyone else; inside both, by score. Similar scores share a band that rotates daily.",
        "You lose the Pro-first place if your rating drops below 3.0, you cancel 2 or more times in 30 days, or a fake report is proven.",
        "Customers see bids in \"Best match\" order — by score, not by price — with \"Fast bid\", \"Verified\" and \"Asked-for vehicle\" tags.",
        "When Busy you show last in search and get no new notices.",
      ],
    },
    {
      key: "package",
      title: "Packages and trial (when pricing starts)",
      points: [
        "New accounts get a 30-day trial with everything free. One trial per person.",
        "Free: 1 vehicle gets work — the rest are kept but \"outside the package\" (not in search, no requests, cannot be assigned); new request notices 30 minutes later; listed in search without Call / WhatsApp — customers \"send a request\"; a few bids a month.",
        "Pro (own vehicles, ৳299/month): unlimited vehicles, instant notices, unlimited bids, first in your distance group, ✓ Pro badge, insights, ratings and share pages.",
        "Business (company, ৳699/month): everything in Pro plus managers, driver links, 20 garages and a verified company badge. Company accounts can buy Business only.",
        "Free gets 3 new bids a month (back to 3 on the 1st); editing an earlier bid does not count. Insights, ratings and share pages are locked on Free.",
        "3, 6 or 12 months cost less — 12 months gives 2 months free. Pay with bKash; renewing early adds time after your current end date.",
        "Right now it is launch time — everyone gets all Pro features free. We will tell you before pricing starts.",
      ],
    },
    {
      key: "requests",
      title: "New requests and bids",
      points: [
        "When a customer posts, everyone whose area, vehicle and destination match is notified at once — you set how many notices a day in Settings.",
        "Requests from 11pm to 7am are notified at 7am.",
        "Up to 10 bids per request, one each. You can change or withdraw your bid until the customer chooses.",
        "Other vehicle owners never see your price. Customers see your breakdown (fare, labour, packing, other costs).",
        "No phone numbers or links in notes or answers — both sides get numbers once you are chosen.",
        "Grihox takes no commission — customers pay you directly.",
      ],
    },
    {
      key: "cancel",
      title: "Cancellations, no-shows and blocks",
      points: [
        "Cancelling within 2 hours of being chosen — light mark.",
        "Cancelling more than 24 hours before the job — medium mark; less than 24 hours — heavy mark.",
        "If you don't turn up, the customer can report \"vehicle didn't come\" — the heaviest mark.",
        "3 heavy marks or 2 no-shows in 30 days blocks new bids for 7 days.",
        "Medium, heavy and no-show marks also cut your score (rule above).",
        "If the customer isn't there, report \"customer not found\" within 2 days of the job day.",
      ],
    },
    {
      key: "reviews",
      title: "Ratings, reviews and reports",
      points: [
        "Customers rate you after the job. Ratings always show on your public profile and count in your score.",
        "If a review looks fake, flag it from the Ratings & Reviews page — the Super Admin decides.",
        "If 3 different people report you in 30 days, your profile leaves search until Grihox checks.",
        "If the Super Admin upholds a report, your Pro boost becomes 0 and you lose the Pro-first place.",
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
    photos: "কাজের ছবি",
    vehicles: "কাজ পাওয়া গাড়ি",
    bids: "এই মাসে বিড",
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
    photos: "Work photos",
    vehicles: "Vehicles that get work",
    bids: "Bids this month",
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
