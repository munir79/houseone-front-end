import ComingSoonFind from "@/components/public/ComingSoonFind";

export const metadata = {
  title: "ইঞ্জিনিয়ার ও নির্মাণ · HouseOne",
  description: "বাড়ি বানাতে ডেভেলপার, ঠিকাদার, স্থপতি, ইঞ্জিনিয়ার আর interior design প্রতিষ্ঠান — শিগগির আসছে।",
  alternates: { canonical: "/find-engineer" },
};

// ইঞ্জিনিয়ার ও নির্মাণ — portal চালু হওয়ার আগে
export default function FindEngineerPage() {
  return (
    <ComingSoonFind
      kind="engineer"
      eyebrow="ইঞ্জিনিয়ার ও নির্মাণ"
      title="বাড়ি বানাতে চান? ঠিক মানুষ খুঁজুন"
      intro="শেষ করা প্রকল্প, অভিজ্ঞতা আর যাচাই করা কাগজ দেখে ডেভেলপার, ঠিকাদার, স্থপতি, ইঞ্জিনিয়ার আর interior design প্রতিষ্ঠান বেছে নিন।"
      items={["জমি আছে — ডেভেলপারের সাথে যৌথ উদ্যোগ", "নিজের টাকায় বাড়ি — ঠিকাদার", "বাড়ির নকশা ও অনুমোদন — স্থপতি", "কাঠামো, তদারকি, খরচের হিসাব — ইঞ্জিনিয়ার", "ভেতরের সাজসজ্জা — interior design", "শেষ করা প্রকল্পের ছবি ও তালিকা"]}
      providerTitle="আপনি কি ডেভেলপার, ঠিকাদার, স্থপতি বা ইঞ্জিনিয়ার?"
      providerText="এখনই নাম লেখান — চালুর দিনেই আপনার প্রোফাইল আর প্রকল্প দেখানো যাবে, প্রথম মাস বিনামূল্যে।"
    />
  );
}
