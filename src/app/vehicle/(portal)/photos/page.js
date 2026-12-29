"use client";

import { useState } from "react";
import { ArrowUpToLine, Images, Sparkles } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetMyVehicleProfileQuery, useSaveVehiclePhotosMutation } from "@/redux/features/vehicle/vehicleApi";

const MAX_PHOTOS = 8;
const SCORE_PHOTOS = 3;
const CAPTION_MAX = 60;
const keyOf = (photos) => photos.map(({ publicId, caption }) => `${publicId}:${caption ?? ""}`).join("|");

// ছবি আর লেখা — আপলোড, সরানো, লেখা, প্রথমে দেখানো; বদল থাকলে তবেই সেভ
const PhotosForm = ({ saved }) => {
  const [photos, setPhotos] = useState(saved);
  const [isUploading, setIsUploading] = useState(false);
  const [savePhotos, { isLoading }] = useSaveVehiclePhotosMutation();
  const isChanged = keyOf(photos) !== keyOf(saved);
  const setCaption = (publicId, caption) => setPhotos((prev) => prev.map((photo) => (photo.publicId === publicId ? { ...photo, caption } : photo)));
  const toFirst = (publicId) => setPhotos((prev) => [...prev.filter((photo) => photo.publicId === publicId), ...prev.filter((photo) => photo.publicId !== publicId)]);

  const handleSave = async () => {
    try {
      await savePhotos(photos.map(({ publicId, url, version, signature, format, caption }) => ({ publicId, url, version, signature, format, caption: caption ?? "" }))).unwrap();
      toast.success("কাজের ছবি সেভ হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "সেভ হয়নি। আবার চেষ্টা করুন।"));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <section data-work-photos className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold">ছবি যোগ করুন</h2>
          <span data-photo-count className="text-sm text-muted tabular-nums">
            {toBanglaNumber(photos.length)}/{toBanglaNumber(MAX_PHOTOS)}
          </span>
        </div>
        <MultiImageUpload target="vehicle" photos={photos} onChange={setPhotos} onBusyChange={setIsUploading} max={MAX_PHOTOS} hasCover={false} />
      </section>

      {photos.length > 0 && (
        <section data-photo-captions className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
          <div>
            <h2 className="text-base font-bold">ছবির লেখা আর ক্রম</h2>
            <p className="text-sm text-muted">প্রথম ছবিটা আপনার পাতায় আগে দেখায়। লেখা ঐচ্ছিক — কোথা থেকে কোথায়, কত বড় কাজ।</p>
          </div>
          <ul className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
            {photos.map((photo, index) => (
              <li key={photo.publicId} data-photo-row={index} className={cn("flex gap-3 rounded-xl border p-2.5", index === 0 ? "border-primary/40 bg-primary-soft/40" : "border-border bg-background/50")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url.replace("/upload/", "/upload/c_fill,w_160,h_120,q_auto,f_auto/")} alt={photo.caption || `কাজের ছবি ${index + 1}`} className="h-20 w-24 shrink-0 rounded-lg object-cover" />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <input
                    type="text"
                    data-photo-caption={index}
                    value={photo.caption ?? ""}
                    maxLength={CAPTION_MAX}
                    onChange={(e) => setCaption(photo.publicId, e.target.value)}
                    placeholder="যেমন: ধানমন্ডি → উত্তরা, ২ রুম"
                    aria-label={`ছবি ${toBanglaNumber(index + 1)} এর লেখা`}
                    className="min-h-10 w-full rounded-md border border-input bg-surface px-3 text-base md:text-sm"
                  />
                  <div className="flex items-center justify-between gap-2">
                    {index === 0 ? (
                      <span className="text-xs font-semibold text-primary">প্রথমে দেখায়</span>
                    ) : (
                      <button type="button" data-photo-first={index} onClick={() => toFirst(photo.publicId)} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                        <ArrowUpToLine className="h-3.5 w-3.5" aria-hidden="true" />
                        প্রথমে দেখান
                      </button>
                    )}
                    <span className="text-[11px] text-muted tabular-nums">
                      {toBanglaNumber((photo.caption ?? "").length)}/{toBanglaNumber(CAPTION_MAX)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div data-form-actions className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 -mx-4 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:flex sm:justify-end sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none md:bottom-0">
        <Button data-photos-save onClick={handleSave} isLoading={isLoading} disabled={isUploading || !isChanged} className="w-full sm:w-fit">
          সেভ করুন
        </Button>
      </div>
    </div>
  );
};

// কাজের ছবি — আগের শিফটিংয়ের ছবি, প্রতিটায় ছোট লেখা; অন্তত ৩টায় score এ +২
const VehiclePhotosPage = () => {
  const { data } = useGetMyVehicleProfileQuery();
  const profile = data?.data;
  const count = profile?.photos?.length ?? 0;

  return (
    <div className="@container flex flex-col gap-4">
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
        <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sidebar-accent/20 text-sidebar-accent">
            <Images className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">কাজের ছবি</h1>
            <p className="mt-0.5 text-sm text-sidebar-foreground/75">আগের শিফটিং, গাড়িতে মাল তোলা, প্যাকিং — নিজের কাজের আসল ছবি দিন।</p>
          </div>
        </div>
        <p data-photo-score className={cn("mt-3 flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold", count >= SCORE_PHOTOS ? "bg-sidebar-accent/20 text-sidebar-accent" : "bg-sidebar-foreground/10 text-sidebar-foreground")}>
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          {count >= SCORE_PHOTOS ? `${toBanglaNumber(count)}টা ছবি — score এ +২ পাচ্ছেন` : `অন্তত ${toBanglaNumber(SCORE_PHOTOS)}টা ছবিতে score এ +২ — এখন ${toBanglaNumber(count)}টা`}
        </p>
      </section>
      {profile ? <PhotosForm key={keyOf(profile.photos)} saved={profile.photos} /> : <Skeleton className="h-64 w-full" />}
    </div>
  );
};

export default VehiclePhotosPage;
