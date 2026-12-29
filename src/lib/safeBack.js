// পাসওয়ার্ড ভুললে — সেবাদাতার login থেকে এলে সেখানে ফেরা; শুধু নিজের সাইটের চেনা পাতা, নইলে মূল login
export const safeBack = (value) => (typeof value === "string" && /^\/(engineer|mistri|vehicle)\/login$/.test(value) ? value : "/login");
