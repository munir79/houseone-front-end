// ব্যবসার তথ্য — আইনি পাতা, Contact আর About এখান থেকে পড়ে; বসানো হলে শুধু এখানে বদলান
// isPlaceholder — এখনো আসল তথ্য দেওয়া হয়নি, পাতায় হলুদ দাগে দেখায়
const placeholder = (text) => ({ value: text, isPlaceholder: true });

export const COMPANY = {
  brand: "Grihox",
  legalName: placeholder("[Registered business name]"),
  address: placeholder("[Business address, Bangladesh]"),
  email: placeholder("[support email]"),
  phone: placeholder("[support phone number]"),
  country: "Bangladesh",
};

// আইনি পাতাগুলো শেষ কবে বদলানো হয়েছে
export const LEGAL_UPDATED = "28 December 2026";
