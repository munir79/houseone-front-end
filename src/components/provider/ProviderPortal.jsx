"use client";

import { createContext, useContext } from "react";

// কোন portal এর ভেতরে আছি — মিস্ত্রি না গাড়িওয়ালা; menu, ঠিকানা আর API এখান থেকে
const ProviderPortalContext = createContext(null);

export const ProviderPortalProvider = ({ portal, children }) => <ProviderPortalContext.Provider value={portal}>{children}</ProviderPortalContext.Provider>;

export const useProviderPortal = () => {
  const portal = useContext(ProviderPortalContext);
  if (!portal) throw new Error("useProviderPortal must be used inside a provider portal");
  return portal;
};
