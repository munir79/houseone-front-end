// সাহায্যের পাতা (/help) — portal ধরে প্রশ্ন-উত্তর; বাড়ি, মার্কেট আর engineer English এ, গাড়ি আর মিস্ত্রি বাংলায়
// নতুন প্রশ্ন যোগ করতে শুধু এই file — topics[].items = [প্রশ্ন, উত্তর]
export const HELP_TABS = [
  { key: "house", label: "House Owner" },
  { key: "market", label: "Market Owner" },
  { key: "engineer", label: "Engineer" },
  { key: "vehicle", label: "গাড়ি" },
  { key: "mistri", label: "মিস্ত্রি" },
];

const EN = {
  lang: "en",
  eyebrow: "Help Center",
  search: "Search for help…",
  noResults: "No answers match your search. Try other words, or message us.",
  results: (count) => `${count} answer${count === 1 ? "" : "s"} found`,
  stillTitle: "Still need help?",
  stillText: "Real people answer on WhatsApp, in Bangla or English — usually within a few hours (10am–8pm).",
  whatsapp: "WhatsApp us",
  soonText: "In your dashboard, use “Need help?” to report a problem.",
};

const BN = {
  lang: "bn",
  eyebrow: "সাহায্য",
  search: "কী জানতে চান, লিখুন…",
  noResults: "এই কথায় কোনো উত্তর পাওয়া যায়নি। অন্য কথায় খুঁজুন, বা আমাদের জানান।",
  results: (count) => `${count.toLocaleString("bn-BD")}টা উত্তর পাওয়া গেছে`,
  stillTitle: "আরও সাহায্য লাগবে?",
  stillText: "WhatsApp এ সত্যিকারের মানুষ উত্তর দেন, বাংলায় — সাধারণত কয়েক ঘণ্টার মধ্যে (সকাল ১০টা – রাত ৮টা)।",
  whatsapp: "WhatsApp করুন",
  soonText: "নিজের portal এ \"সাহায্য\" থেকে সমস্যা জানাতে পারবেন।",
};

const billingEn = (place, places, units) => ({
  key: "plan",
  title: "Plan & payment",
  items: [
    ["How long is the free trial?", `80 days from the day you add your first ${place}, with every feature. During the trial you can have up to 2 ${places} and 15 ${units} in each.`],
    ["What happens when my trial ends?", `You move to Free: 1 ${place} with up to 4 ${units} keeps working. The rest stay visible but marked "Outside your plan" — no new bills or tenants there until you get Pro. Nothing is ever deleted.`],
    ["How much is Pro?", `৳299 a month for up to 5 ${places} with unlimited ${units}. 3, 6 or 12 months cost less — 12 months is ৳2,990 (2 months free). Each extra ${place} after 5 is ৳50 a month.`],
    ["How do I pay?", 'Open "My Plan" from the sidebar, choose how many months, and tap "Pay with bKash". You pay on bKash\'s own page — we never see your PIN.'],
    ["Can I choose which one stays active on Free?", `Yes. On "My Plan", use "Choose which ${place} stays active".`],
    ["Do co-owners or family members pay?", `No. Only the owner who added the ${place} pays. Co-owners and family use it free.`],
    ["Where are my receipts?", 'On "My Plan" → Payment history → Receipt. It downloads as a PDF.'],
  ],
});

// কেনা-বেচা — বাড়ির দিকে জমি/ফ্ল্যাট/বাড়ি, মার্কেটের দিকে দোকান; সীমা আলাদা
const saleEn = (sells, side) => ({
  key: "sale",
  title: "Buy & Sell",
  items: [
    ["How do I sell my property?", `Open "Buy & Sell" → "Sell" (under To-Let in the menu) and tap "New sell post". You can pick one of your ${side === "House" ? "houses or flats" : "markets or shops"} on Grihox to fill in the details, or type everything yourself. Add the price and up to 6 photos.`],
    ["How many sell posts can I make?", `On Free and the trial together: 2 sell posts in total, for life. ${side} Pro gives 40 new sell posts every month for ${sells}. Deleting a post does not give the count back; renewing an ended post is not a new post.`],
    ["Can I post that I want to buy?", "Yes. Use \"Buy\" in the same menu. \"Want to buy\" posts are always unlimited, on every plan."],
    ["Where do buyers see my post?", "On the public \"কেনা-বেচা\" page in the top menu. Your number stays hidden until someone taps Call or WhatsApp. Grihox takes no commission."],
    ["How long does a post stay live?", "60 days. We remind you 3 days before it ends, and you can renew it for free. Mark it sold once it sells."],
  ],
});

const billingBn = (unitName, priceText, extra = []) => ({
  key: "plan",
  title: "Package আর টাকা দেওয়া",
  items: [
    ["Trial কত দিনের?", "profile বানানোর দিন থেকে ৩০ দিন, সব সুবিধা ফ্রি। একজন একবারই Trial পান।"],
    ["Trial শেষ হলে কী হবে?", `Free তে চলে যাবেন — খোঁজায় থাকবেন, তবে নম্বর লুকানো থাকবে, মাসে ৩টা ${unitName}, আর হিসাব, রেটিং ও শেয়ার পাতা বন্ধ থাকবে। কোনো তথ্য মুছবে না।`],
    ["Pro কত টাকা?", priceText],
    ["কীভাবে টাকা দেব?", "\"প্ল্যান ও নিয়ম\" পাতায় কত মাস বাছুন, তারপর \"bKash এ দিন\" চাপুন। bKash এর নিজের পাতায় টাকা দেবেন — আপনার PIN আমরা কখনো দেখি না।"],
    ["রসিদ কোথায় পাব?", "\"প্ল্যান ও নিয়ম\" পাতার নিচে payment এর ইতিহাস → রসিদ — PDF নামবে।"],
    ...extra,
  ],
});

export const HELP_CONTENT = {
  house: {
    ...EN,
    title: "How can we help?",
    subtitle: "Answers for house owners — houses, flats, tenants, bills and your plan.",
    topics: [
      {
        key: "start",
        title: "Getting started",
        items: [
          ["How do I add my first house?", 'Open "আমার সম্পদ" and tap Add. Give the name, area, address and number of floors. You can add photos later.'],
          ["How do I add many flats at once?", 'Inside the house, open "ইউনিট" and use "Bulk Setup" — choose flats per floor and the rent once, and every flat is made for you. Use "Add Unit" for a single flat.'],
          ["I own only a flat in someone else's building. Can I use Grihox?", "Yes. Add it as \"my flat in another building\" — you manage just your flats, the same way."],
        ],
      },
      {
        key: "tenants",
        title: "Units & tenants",
        items: [
          ["How do I add a tenant?", 'Open the flat and tap to add a tenant. Write the move-in date, rent and advance. You can add family members too.'],
          ["Can a tenant fill in their own details?", "Yes. Share the tenant online form link — they fill in their details and documents, you check and accept."],
          ["What happens when a tenant leaves?", "Give notice or end the tenancy from the tenant's page. Their history, bills and payments stay saved."],
        ],
      },
      {
        key: "bills",
        title: "Bills & rent",
        items: [
          ["How do I make this month's bills?", 'Open "বিল ও রসিদ" (or Billing) and tap "Create Bills". Check each bill, add electricity or extras if needed, then create them all at once.'],
          ["How do I send a bill to the tenant?", "Open the bill and send it on WhatsApp. The tenant gets a link to see the bill."],
          ["How do I record a payment?", "Open the bill and tap Pay. A receipt is made that you can share or download as PDF."],
          ["Is unpaid rent carried forward?", "Yes. Unpaid amounts are added to the next month's bill as previous due."],
        ],
      },
      {
        key: "reports",
        title: "Expenses & reports",
        items: [
          ["Where do I add expenses?", 'Open "খরচ" in the house menu and add repairs, bills or salaries. They show in your reports.'],
          ["Can I download reports?", 'Yes. "রিপোর্ট" shows income, dues and expenses by month and year, and downloads as PDF.'],
        ],
      },
      {
        key: "access",
        title: "Co-owner & family access",
        items: [
          ["How do I add a co-owner?", 'Use "অংশীদারি" sharing to invite a co-owner and set each person\'s share — by percent or flat by flat.'],
          ["Can my family help without being owners?", 'Yes. "অ্যাক্সেস" lets you invite family with "view only" or "view and work" access to the houses you choose.'],
          ["Can I see who changed what?", 'For shared or family-access houses, "Activity" shows who did what, with names. It keeps 2 months of history.'],
        ],
      },
      saleEn("land, flats and buildings", "House"),
      billingEn("house", "houses", "flats"),
    ],
  },
  market: {
    ...EN,
    title: "How can we help?",
    subtitle: "Answers for market owners — shops, tenants, salami, contracts and your plan.",
    topics: [
      {
        key: "start",
        title: "Getting started",
        items: [
          ["How do I add my market?", 'Switch to the market side, tap Add, and give the name, address, floors, basements and blocks (A, B…).'],
          ["How do I add shops quickly?", 'Inside the market, open "দোকান" and add shops floor by floor — numbers are made for you.'],
        ],
      },
      {
        key: "shops",
        title: "Shops & tenants",
        items: [
          ["How do I rent out a shop?", "Open the shop and add the business: owner, business name, monthly rent, contract length and advance months."],
          ["Can I record salami and security money?", "Yes. Both are part of the shop contract, with instalments if paid in parts."],
          ["Can rent go up every year?", "Yes. Set a fixed increase (amount and every how many years) — you are reminded when it is due."],
          ["Is there a contract I can print?", "Yes. Each shop gets a contract with a number and a QR code anyone can scan to check it."],
        ],
      },
      {
        key: "bills",
        title: "Bills & receipts",
        items: [
          ["How do I bill shops every month?", 'Open "বিল ও রসিদ" and tap "Create Bills" — rent and service charge are filled in.'],
          ["Can I send bills on WhatsApp?", "Yes. Send each bill or receipt to the shop owner on WhatsApp."],
        ],
      },
      saleEn("shops", "Market"),
      billingEn("market", "markets", "shops"),
      {
        key: "both",
        title: "Houses and markets together",
        items: [["I have both. Is one plan enough?", "No — house and market plans are separate, each with its own trial and payment."]],
      },
    ],
  },
  engineer: {
    ...EN,
    title: "How can we help?",
    subtitle: "Answers for engineers, architects, developers and builders.",
    topics: [
      {
        key: "start",
        title: "Profile & projects",
        items: [
          ["What should my profile have?", "Your work types, the districts you work in, a clear photo or logo, and a short about. A full profile ranks higher."],
          ["How do I add a project?", 'Open Portfolio → Add project. Add up to 10 photos and a YouTube or Facebook video link, with what you did, time, team and cost (cost can be hidden).'],
          ["Can I show my best work first?", "Yes. Pick up to 3 featured projects — they show first on your profile."],
        ],
      },
      {
        key: "leads",
        title: "Leads & responses",
        items: [
          ["What is a lead?", "A client posts what they want to build. Matching engineers get notified and can respond."],
          ["How do I respond?", 'Open the lead, choose up to 3 matching projects, and write a short reply. Don\'t write a phone number or price — when the client picks you, you both get each other\'s number.'],
          ["Can I save replies?", "Yes. Saved replies let you answer in one tap — 2 on Free, 10 on Pro."],
        ],
      },
      {
        key: "trust",
        title: "Reviews & verification",
        items: [
          ["How do I get reviews?", "Send a feedback link to past clients on WhatsApp. Their review shows as verified."],
          ["How do I get the verified badge?", 'Open Verification and upload your NID and a work document — IEB or IAB membership, RAJUK enlistment or a trade licence. We check and add the ✓.'],
          ["A review is fake. What can I do?", 'Flag it from "Ratings & Reviews" and tell us why — our team checks it.'],
        ],
      },
      {
        key: "plan",
        title: "Plan & payment",
        items: [
          ["How long is the free trial?", "30 days from when you set up your profile, with every Pro feature."],
          ["What is on Free?", "Your profile stays in search with your number hidden, 1 project shown, 3 lead responses a month and 2 saved replies. Insights, Share & QR and Ratings pages are locked."],
          ["How much are Pro and Business?", "Pro is ৳399 a month for individuals. Business is ৳899 a month for firms and companies (unlimited projects, team, brochure PDF). 12 months gives 2 months free."],
          ["How do I pay?", 'Open "Plan & Rules", pick the months and tap "Pay with bKash".'],
        ],
      },
    ],
  },
  vehicle: {
    ...BN,
    title: "কী সাহায্য লাগবে?",
    subtitle: "পিকআপ ও ট্রাকের মালিকদের প্রশ্নের উত্তর — গাড়ি, অনুরোধ, বিড, বুকিং আর package।",
    topics: [
      {
        key: "start",
        title: "প্রোফাইল আর গাড়ি",
        items: [
          ["কীভাবে গাড়ি যোগ করব?", "\"প্রোফাইল ও গাড়ি\" পাতায় গাড়ির ধরন, নম্বর আর চালকের নাম দিন। কোনো গাড়ি কিছুদিন না চললে \"এখন বন্ধ\" করে রাখুন।"],
          ["কোন এলাকার অনুরোধ পাব?", "যে গ্যারেজ থেকে গাড়ি ছাড়ে আর কত কিমি পর্যন্ত যান, সেটা দিন। সেই দূরত্বের মধ্যের অনুরোধ পাবেন।"],
          ["আগের কাজের ছবি দেব কেন?", "গ্রাহক ছবি দেখে ভরসা পান — ছবি থাকলে বেশি নম্বর নেন, খোঁজায়ও আগে আসেন।"],
        ],
      },
      {
        key: "bids",
        title: "অনুরোধ আর বিড",
        items: [
          ["নতুন অনুরোধের খবর কখন পাই?", "কাছে কেউ অনুরোধ দিলেই সাথে সাথে নোটিশ আসে (Free তে ৩০ মিনিট পরে)। রাত ১১টা থেকে সকাল ৭টা নোটিশ আসে না।"],
          ["কীভাবে দাম দেব?", "অনুরোধ খুলে গাড়ি ভাড়া, লেবার, প্যাকিং আলাদা করে লিখুন — মোট নিজে যোগ হয়। গ্রাহক ভাঙা হিসাব দেখেন, অন্য গাড়িওয়ালারা আপনার দাম দেখেন না।"],
          ["দাম কি বদলানো যায়?", "হ্যাঁ, গ্রাহক বাছার আগে পর্যন্ত বদলানো বা তুলে নেওয়া যায়।"],
          ["গ্রাহক বাছলে কী হয়?", "আপনি নোটিশ পান, দুজনে দুজনের নম্বর পান। তারপর \"বুকিং\" পাতায় কোন গাড়ি আর চালক যাবে বসিয়ে দিন।"],
        ],
      },
      {
        key: "team",
        title: "কোম্পানি আর টিম",
        items: [["ম্যানেজার যোগ করা যায়?", "হ্যাঁ, কোম্পানি account এ \"টিম ও চালক\" থেকে ম্যানেজার যোগ করুন — তাঁরা অনুরোধ, বিড আর বুকিং দেখতে পারেন।"]],
      },
      {
        key: "trust",
        title: "রেটিং আর যাচাই",
        items: [
          ["✓ যাচাই চিহ্ন কীভাবে পাব?", "\"যাচাই\" পাতায় NID আর একটা কাজের কাগজ দিন — ড্রাইভিং লাইসেন্স, রেজিস্ট্রেশন, ফিটনেস বা ট্রেড লাইসেন্স। আমরা দেখে ✓ বসাই।"],
          ["বাছা হওয়ার পরে বাতিল করলে কী হয়?", "score কমে যায়, বারবার হলে কিছুদিন নতুন বিড দেওয়া যায় না। পারবেন না জানলে দাম দেবেন না।"],
        ],
      },
      billingBn("বিড", "নিজের গাড়ির মালিকের জন্য মাসে ৳২৯৯, কোম্পানির জন্য Business মাসে ৳৬৯৯। ৩, ৬ বা ১২ মাস একসাথে নিলে কম পড়ে — ১২ মাসে ২ মাস ফ্রি।", [
        ["Free তে কয়টা গাড়ি চলে?", "১টা গাড়ি কাজ পায়। বাকি গাড়ি মোছে না, \"package এর বাইরে\" থাকে — Pro নিলে আবার চালু।"],
      ]),
    ],
  },
  mistri: {
    ...BN,
    title: "কী সাহায্য লাগবে?",
    subtitle: "মিস্ত্রিদের প্রশ্নের উত্তর — প্রোফাইল, কাছের কাজ, \"আমি পারব\" আর package।",
    topics: [
      {
        key: "start",
        title: "প্রোফাইল",
        items: [
          ["কোন কাজ করি, কীভাবে দেখাব?", "\"আমার প্রোফাইল\" এ কাজের ধরন বাছুন, আর কোন এলাকায় যান (সর্বোচ্চ ৫টা এলাকা) দিন।"],
          ["কাজের ছবি দেব কেন?", "গ্রাহক ছবি দেখে ভরসা পান। প্রতিটা ছবির সাথে লেখা আর কাজের ধরন দিন — একই কাজের ছবি থাকলে গ্রাহক আলাদা চিহ্ন দেখেন।"],
          ["ভিজিট চার্জ লিখতে হবে?", "না লিখলেও চলে। লিখলে গ্রাহক আগে থেকে জানেন, ভুল বোঝাবুঝি কমে।"],
        ],
      },
      {
        key: "jobs",
        title: "কাছের কাজ আর \"আমি পারব\"",
        items: [
          ["নতুন কাজের খবর কখন পাই?", "কাছে কেউ কাজ পোস্ট করলেই নোটিশ আসে (Free তে ৩০ মিনিট পরে)। রাত ১১টা থেকে সকাল ৭টা নোটিশ আসে না।"],
          ["\"আমি পারব\" কীভাবে দেব?", "কাজ খুলে কবে আসতে পারবেন বাছুন, ছোট করে লিখুন আর নিজের ৩টা পর্যন্ত কাজের ছবি বাছুন। ফোন নম্বর বা দাম লিখবেন না।"],
          ["গ্রাহক বাছলে কী হয়?", "নোটিশ আসে, দুজনে দুজনের নম্বর পান। কাজ শেষে গ্রাহককে রেটিং দিতে বলুন।"],
          ["গ্রাহক বলছেন আমি আসিনি — কী হবে?", "\"আসেননি\" জানালে score কমে, বারবার হলে কিছুদিন নতুন কাজে সাড়া দেওয়া যায় না।"],
        ],
      },
      {
        key: "trust",
        title: "রেটিং আর যাচাই",
        items: [["✓ যাচাই চিহ্ন কীভাবে পাব?", "\"যাচাই\" পাতায় NID আর প্রশিক্ষণের সনদ, বিদ্যুতের লাইসেন্স, ট্রেড লাইসেন্স বা কাজের আইডি দিন।"]],
      },
      billingBn("কাজে \"আমি পারব\"", "মাসে ৳১৯৯। ৩ মাস ৳৫৪৭, ৬ মাস ৳১,০৪৯, ১২ মাস ৳১,৯৯০ (২ মাস ফ্রি)। মিস্ত্রির শুধু Pro, Business নেই।", [
        ["Free তে কয়টা ছবি দেখায়?", "৩টা। বাকি ছবি মোছে না, লুকানো থাকে — Pro নিলে ৮টা পর্যন্ত দেখায়।"],
      ]),
    ],
  },
};
