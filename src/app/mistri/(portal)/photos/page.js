"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpToLine, Images, Lock, Sparkles } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetMyMistriProfileQuery, useSaveMistriPhotosMutation } from "@/redux/features/mistri/mistriApi";

const MAX_PHOTOS = 8;
const SCORE_PHOTOS = 3;
const CAPTION_MAX = 60;
const keyOf = (photos) => photos.map(({ publicId, caption, workType }) => `${publicId}:${caption ?? ""}:${workType ?? ""}`).join("|");

// ছবি, লেখা আর কাজের ধরন — আপলোড, সরানো, প্রথমে দেখানো; Free এ সীমার বাইরের ছবি "package এর বাইরে"; বদল থাকলে তবেই সেভ
const PhotosForm = ({ saved, workTypes, photoLimit }) => {
  const [photos, setPhotos] = useState(saved);
  const [isUploading, setIsUploading] = useState(false);
  const [savePhotos, { isLoading }] = useSaveMistriPhotosMutation();
  const isChanged = keyOf(photos) !== keyOf(saved);
  const set = (publicId, patch) => setPhotos((prev) => prev.map((photo) => (photo.publicId === publicId ? { ...photo, ...patch } : photo)));
  const toFirst = (publicId) => setPhotos((prev) => [...prev.filter((photo) => photo.publicId === publicId), ...prev.filter((photo) => photo.publicId !== publicId)]);
  const locked = Math.max(0, photos.length - photoLimit);

  const handleSave = async () => {
    try {
      await savePhotos(photos.map(({ publicId, url, version, signature, format, caption, workType }) => ({ publicId, url, version, signature, format, caption: caption ?? "", workType: workType ?? null }))).unwrap();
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
        <MultiImageUpload target="mistri" photos={photos} onChange={setPhotos} onBusyChange={setIsUploading} max={MAX_PHOTOS} hasCover={false} />
      </section>

      {locked > 0 && (
        <Link href="/mistri/plan" data-photos-upgrade className="flex items-center gap-2 rounded-xl border border-warning/30 bg-warning-soft/60 px-3 py-2.5 text-sm text-warning-foreground hover:border-warning/60">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">Free package এ {toBanglaNumber(photoLimit)}টা ছবি দেখায় — {toBanglaNumber(locked)}টা ছবি package এর বাইরে, গ্রাহক দেখেন না। Pro তে ৮টা দেখাবে।</span>
        </Link>
      )}

      {photos.length > 0 && (
        <section data-photo-captions className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
          <div>
            <h2 className="text-base font-bold">ছবির লেখা, কাজ আর ক্রম</h2>
            <p className="text-sm text-muted">প্রথম ছবিটা আপনার পাতায় আগে দেখায়। কোন কাজের ছবি দিলে &quot;আমি পারব&quot; এ সেই কাজের পোস্টে ছবিটা আগে আসে।</p>
          </div>
          <ul className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
            {photos.map((photo, index) => {
              const isLocked = index >= photoLimit;
              return (
                <li key={photo.publicId} data-photo-row={index} data-locked={isLocked || undefined} className={cn("flex gap-3 rounded-xl border p-2.5", isLocked ? "border-dashed border-border bg-background/40" : index === 0 ? "border-primary/40 bg-primary-soft/40" : "border-border bg-background/50")}>
                  <span className="relative h-20 w-24 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.url.replace("/upload/", "/upload/c_fill,w_160,h_120,q_auto,f_auto/")} alt={photo.caption || `কাজের ছবি ${index + 1}`} className={cn("h-20 w-24 rounded-lg object-cover", isLocked && "opacity-50 grayscale")} />
                    {isLocked && (
                      <span data-photo-locked className="absolute inset-x-1 bottom-1 inline-flex items-center justify-center gap-0.5 rounded bg-foreground/80 px-1 py-0.5 text-[10px] font-bold text-background">
                        <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                        package এর বাইরে
                      </span>
                    )}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <input type="text" data-photo-caption={index} value={photo.caption ?? ""} maxLength={CAPTION_MAX} onChange={(e) => set(photo.publicId, { caption: e.target.value })} placeholder="যেমন: ধানমন্ডি — রান্নাঘরের পাইপ বদল" aria-label={`ছবি ${toBanglaNumber(index + 1)} এর লেখা`} className="min-h-10 w-full rounded-md border border-input bg-surface px-3 text-base md:text-sm" />
                    <select data-photo-work={index} value={photo.workType ?? ""} onChange={(e) => set(photo.publicId, { workType: e.target.value || null })} aria-label={`ছবি ${toBanglaNumber(index + 1)} কোন কাজের`} className="min-h-9 w-full rounded-md border border-input bg-surface px-2 text-sm">
                      <option value="">কোন কাজের ছবি? (ঐচ্ছিক)</option>
                      {workTypes.map(({ _id, name }) => (
                        <option key={_id} value={_id}>
                          {name}
                        </option>
                      ))}
                    </select>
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
              );
            })}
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

// কাজের ছবি — আগের কাজের ছবি, প্রতিটায় ছোট লেখা আর কোন কাজের; অন্তত ৩টায় score এ +২ (গাড়ির পাতার মতো)
const MistriPhotosPage = () => {
  const { data } = useGetMyMistriProfileQuery();
  const profile = data?.data;
  const count = profile?.photos?.length ?? 0;
  // প্রোফাইলে photos এর workType id — বাছাইয়ের জন্য string
  const saved = (profile?.photos ?? []).map((photo) => ({ ...photo, workType: photo.workType ? String(photo.workType) : null }));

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
            <p className="mt-0.5 text-sm text-sidebar-foreground/75">নিজের করা কাজের আসল ছবি দিন — কাজের আগে আর পরে হলে আরও ভালো।</p>
          </div>
        </div>
        <p data-photo-score className={cn("mt-3 flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold", count >= SCORE_PHOTOS ? "bg-sidebar-accent/20 text-sidebar-accent" : "bg-sidebar-foreground/10 text-sidebar-foreground")}>
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          {count >= SCORE_PHOTOS ? `${toBanglaNumber(count)}টা ছবি — score এ +২ পাচ্ছেন` : `অন্তত ${toBanglaNumber(SCORE_PHOTOS)}টা ছবিতে score এ +২ — এখন ${toBanglaNumber(count)}টা`}
        </p>
      </section>
      {profile ? <PhotosForm key={keyOf(saved)} saved={saved} workTypes={profile.workTypes ?? []} photoLimit={profile.photoLimit ?? MAX_PHOTOS} /> : <Skeleton className="h-64 w-full" />}
    </div>
  );
};

export default MistriPhotosPage;
