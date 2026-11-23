import ComingSoonFind from "@/components/public/ComingSoonFind";

export const metadata = {
  title: "পিকআপ ও ট্রাক ভাড়া · HouseOne",
  description: "বাসা বদল বা মালামাল আনা-নেওয়ার জন্য কাছের ভ্যান, পিকআপ আর ট্রাক — শিগগির আসছে।",
  alternates: { canonical: "/find-vehicle" },
};

// পিকআপ ও ট্রাক ভাড়া — portal চালু হওয়ার আগে
export default function FindVehiclePage() {
  return (
    <ComingSoonFind
      kind="vehicle"
      eyebrow="পিকআপ ও ট্রাক ভাড়া"
      title="বাসা বদল আর মালামাল আনা-নেওয়ার গাড়ি"
      intro="কাছের ভ্যান, পিকআপ আর ট্রাকের মালিকের সাথে সরাসরি কল বা WhatsApp — কোথা থেকে কোথায়, কবে, কত বড় গাড়ি।"
      items={["ভ্যান ও রিকশা ভ্যান", "পিকআপ (১ থেকে ৩ টন)", "ছোট ও বড় ট্রাক", "কাভার্ড ভ্যান", "মালামাল তোলা-নামানোর লোক", "ঢাকার ভেতরে আর বাইরে"]}
      providerTitle="আপনার কি ভ্যান, পিকআপ বা ট্রাক আছে?"
      providerText="এখনই নাম লেখান — চালুর দিনেই আপনার প্রোফাইল তৈরি থাকবে, প্রথম মাস বিনামূল্যে।"
    />
  );
}
