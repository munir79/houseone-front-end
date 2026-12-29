"use client";

import BrochureBuilder from "@/components/engineer/Brochure";
import ProLock from "@/components/billing/ProLock";
import SharePage from "@/components/provider/pages/SharePage";

// ইঞ্জিনিয়ারের Share & QR — link, QR, আর Company brochure (PDF)
const EngineerSharePage = () => (
  <ProLock feature="Share & QR" description="Get your profile link, a printable QR code for your visiting card, and a company brochure PDF.">
    <SharePage>
      <BrochureBuilder />
    </SharePage>
  </ProLock>
);

export default EngineerSharePage;
