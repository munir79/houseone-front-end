"use client";

import { createContext, useContext } from "react";

// কোন portal এর ভেতরে আছি — মিস্ত্রি না গাড়িওয়ালা; menu, ঠিকানা আর API এখান থেকে
const ProviderPortalContext = createContext(null);

export const ProviderPortalProvider = ({ portal, children }) => <ProviderPortalContext.Provider value={portal}>{children}</ProviderPortalContext.Provider>;

// বাড়িওয়ালার পাতাতেও চলে — portal এর বাইরে null (যেমন নোটিশের পাতা দুই জায়গায়)
export const useOptionalProviderPortal = () => useContext(ProviderPortalContext);

export const useProviderPortal = () => {
  const portal = useContext(ProviderPortalContext);
  if (!portal) throw new Error("useProviderPortal must be used inside a provider portal");
  return portal;
};
