"use client";

import { useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import PageHeader from "@/components/ui/PageHeader";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetMyMistriProfileQuery, useSaveMistriPhotosMutation } from "@/redux/features/mistri/mistriApi";

const MAX_PHOTOS = 8;

const PhotosForm = ({ saved }) => {
  const [photos, setPhotos] = useState(saved);
  const [isUploading, setIsUploading] = useState(false);
  const [savePhotos, { isLoading }] = useSaveMistriPhotosMutation();
  const isChanged = photos.map(({ publicId }) => publicId).join() !== saved.map(({ publicId }) => publicId).join();

  const handleSave = async () => {
    try {
      await savePhotos(photos).unwrap();
      toast.success("কাজের ছবি সেভ হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "সেভ হয়নি। আবার চেষ্টা করুন।"));
    }
  };

  return (
    <Card data-work-photos className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold">কাজের ছবি</h2>
        <span className="text-sm text-muted">
          {toBanglaNumber(photos.length)}/{toBanglaNumber(MAX_PHOTOS)}
        </span>
      </div>
      <MultiImageUpload target="mistri" photos={photos} onChange={setPhotos} onBusyChange={setIsUploading} max={MAX_PHOTOS} hasCover={false} />
      <div className="flex justify-end">
        <Button onClick={handleSave} isLoading={isLoading} disabled={isUploading || !isChanged} className="w-full sm:w-fit">
          Save
        </Button>
      </div>
    </Card>
  );
};

// আগের কাজের ছবি — আলাদা পাতা, নতুন কাজ শেষে সহজে যোগ
const MistriPhotosPage = () => {
  const { data } = useGetMyMistriProfileQuery();
  const profile = data?.data;

  return (
    <>
      <PageHeader title="কাজের ছবি" description="আগের করা কাজের পরিষ্কার ছবি দিন — কাজের আগে আর পরে হলে আরও ভালো। আপনার পাতায় গ্রাহক এগুলো দেখবেন।" />
      {profile && <PhotosForm key={profile.photos.map(({ publicId }) => publicId).join()} saved={profile.photos} />}
    </>
  );
};

export default MistriPhotosPage;
