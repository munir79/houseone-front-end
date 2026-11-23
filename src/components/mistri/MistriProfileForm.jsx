"use client";

import { useState } from "react";
import { toast } from "sonner";
import WorkTypePicker from "@/components/mistri/WorkTypePicker";
import LocationSearch, { MY_LOCATION } from "@/components/toLet/LocationSearch";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import FormSection from "@/components/ui/FormSection";
import Input from "@/components/ui/Input";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { RADIUS_OPTIONS, WEEK_DAYS, toInputTime } from "@/lib/mistriOptions";
import { useLazyReversePlaceQuery } from "@/redux/features/location/locationApi";
import { useSaveMistriProfileMutation } from "@/redux/features/mistri/mistriApi";

const MAX_PHOTOS = 8;

const initialOf = (profile, account) => ({
  name: profile?.name ?? account?.name ?? "",
  phone: profile?.phone ?? account?.phone ?? "",
  whatsapp: profile?.whatsapp ?? "",
  place: profile ? { label: profile.areaName, lat: profile.location.coordinates[1], lng: profile.location.coordinates[0] } : { label: "", lat: null, lng: null },
  areaName: profile?.areaName ?? "",
  district: profile?.district ?? "",
  radiusKm: String(profile?.radiusKm ?? 5),
  allDay: profile?.hours?.allDay ?? false,
  from: toInputTime(profile?.hours?.from),
  to: toInputTime(profile?.hours?.to),
  offDays: profile?.hours?.offDays ?? [],
  experienceYears: profile?.experienceYears ?? "",
  about: profile?.about ?? "",
  visitCharge: profile?.visitCharge ?? "",
  teamSize: profile?.teamSize ?? "",
});

// মিস্ত্রির প্রোফাইল — setup এ শুধু আবশ্যিক ঘর (২ মিনিটে), পরে পুরো ফর্ম
const MistriProfileForm = ({ profile, account, isSetup = false, onSaved }) => {
  const [values, setValues] = useState(() => initialOf(profile, account));
  const [workTypes, setWorkTypes] = useState(profile?.workTypes ?? []);
  const [photo, setPhoto] = useState(profile?.photo ? [profile.photo] : []);
  const [photos, setPhotos] = useState(profile?.photos ?? []);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [reversePlace, { isFetching: isLocating }] = useLazyReversePlaceQuery();
  const [saveProfile, { isLoading }] = useSaveMistriProfileMutation();

  const change = (field) => (e) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors(({ [field]: removed, ...rest }) => rest);
  };

  // জায়গা বাছলে এলাকার নাম নিজে বসে; GPS হলে কাছের জায়গার নাম আনা
  const handlePlace = async (place) => {
    setValues((prev) => ({ ...prev, place, ...(place.lat && place.label !== MY_LOCATION ? { areaName: place.label } : {}) }));
    setErrors(({ place: removed, ...rest }) => rest);
    if (place.lat && place.label === MY_LOCATION) {
      const result = await reversePlace({ lat: place.lat, lng: place.lng }).unwrap().catch(() => null);
      const name = result?.data?.label || [result?.data?.area, result?.data?.district].filter(Boolean).join(", ");
      if (name) setValues((prev) => ({ ...prev, areaName: name, district: result.data.district ?? prev.district }));
    }
  };

  const toggleDay = (day) => setValues((prev) => ({ ...prev, offDays: prev.offDays.includes(day) ? prev.offDays.filter((item) => item !== day) : [...prev.offDays, day] }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!values.name.trim()) next.name = "নাম লিখুন";
    if (!/^01[3-9]\d{8}$/.test(values.phone.replace(/[\s-]/g, ""))) next.phone = "সঠিক মোবাইল নম্বর লিখুন";
    if (values.whatsapp && !/^01[3-9]\d{8}$/.test(values.whatsapp.replace(/[\s-]/g, ""))) next.whatsapp = "সঠিক নম্বর লিখুন";
    if (workTypes.length === 0) next.workTypes = "অন্তত একটা কাজ বাছুন";
    if (!values.place.lat) next.place = "তালিকা থেকে এলাকা বাছুন, বা আমার লোকেশন চাপুন";
    if (!values.areaName.trim()) next.areaName = "এলাকার নাম লিখুন";
    if (!isSetup && !values.allDay && Boolean(values.from) !== Boolean(values.to)) next.hours = "কখন থেকে আর কখন পর্যন্ত — দুটোই দিন";
    setErrors(next);
    if (Object.keys(next).length > 0) return toast.error(Object.values(next)[0]);

    try {
      const { data } = await saveProfile({
        name: values.name,
        phone: values.phone,
        whatsapp: values.whatsapp,
        workTypes: workTypes.map(({ _id }) => _id),
        location: { lat: values.place.lat, lng: values.place.lng },
        areaName: values.areaName,
        district: values.district,
        radiusKm: Number(values.radiusKm),
        ...(isSetup
          ? {}
          : {
              photo: photo[0] ?? null,
              photos,
              hours: values.allDay ? { allDay: true, offDays: values.offDays } : { from: values.from || null, to: values.to || null, offDays: values.offDays },
              experienceYears: values.experienceYears === "" ? null : Number(values.experienceYears),
              about: values.about,
              visitCharge: values.visitCharge === "" ? null : Number(values.visitCharge),
              teamSize: values.teamSize === "" ? null : Number(values.teamSize),
            }),
      }).unwrap();
      toast.success(isSetup ? "প্রোফাইল চালু হয়েছে — এখন মানুষ আপনাকে খুঁজে পাবেন" : "প্রোফাইল সেভ হয়েছে");
      onSaved?.(data);
    } catch (err) {
      toast.error(getErrorMessage(err, "সেভ হয়নি। আবার চেষ্টা করুন।"));
    }
  };

  return (
    <form data-mistri-form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <FormSection title="আপনার তথ্য">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="mistriName" label="নাম বা দোকানের নাম" value={values.name} onChange={change("name")} error={errors.name} className="sm:col-span-2" />
          <Input id="mistriPhone" type="tel" inputMode="tel" label="মোবাইল (গ্রাহক এই নম্বরে ফোন করবেন)" placeholder="01XXXXXXXXX" value={values.phone} onChange={change("phone")} error={errors.phone} />
          <Input id="mistriWhatsapp" type="tel" inputMode="tel" label="WhatsApp (আলাদা হলে)" placeholder="না দিলে উপরের নম্বর" value={values.whatsapp} onChange={change("whatsapp")} error={errors.whatsapp} />
        </div>
      </FormSection>

      <FormSection title="কী কাজ করেন">
        <WorkTypePicker selected={workTypes} onChange={setWorkTypes} />
        {errors.workTypes && <p className="text-sm text-danger">{errors.workTypes}</p>}
      </FormSection>

      <FormSection title="কোথায় কাজ করেন">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <LocationSearch id="mistriPlace" label="আপনার এলাকা" value={values.place} onChange={handlePlace} />
            {errors.place && <p className="mt-1 text-sm text-danger">{errors.place}</p>}
          </div>
          <Input id="mistriArea" label="এলাকার নাম (গ্রাহক যা দেখবেন)" placeholder={isLocating ? "জায়গার নাম আনা হচ্ছে…" : "যেমন: মিরপুর ১০, ঢাকা"} value={values.areaName} onChange={change("areaName")} error={errors.areaName} />
          <Select id="mistriRadius" label="কত দূর পর্যন্ত যান" options={RADIUS_OPTIONS} value={values.radiusKm} onChange={change("radiusKm")} />
        </div>
      </FormSection>

      {!isSetup && (
        <>
          <FormSection title="ছবি">
            <p className="text-sm font-medium">আপনার ছবি</p>
            <MultiImageUpload target="mistri" photos={photo} onChange={setPhoto} onBusyChange={setIsUploading} max={1} hasCover={false} />
            <p className="mt-2 text-sm font-medium">কাজের ছবি — আগের করা কাজ দেখালে গ্রাহক বেশি বিশ্বাস করেন</p>
            <MultiImageUpload target="mistri" photos={photos} onChange={setPhotos} onBusyChange={setIsUploading} max={MAX_PHOTOS} hasCover={false} />
          </FormSection>

          <FormSection title="কাজের সময়">
            <Checkbox id="mistriAllDay" label="২৪ ঘণ্টা কাজ করি" checked={values.allDay} onChange={(e) => setValues((prev) => ({ ...prev, allDay: e.target.checked }))} />
            {!values.allDay && (
              <div className="grid grid-cols-2 gap-4 sm:max-w-md">
                <Input id="mistriFrom" type="time" label="কখন থেকে" value={values.from} onChange={change("from")} />
                <Input id="mistriTo" type="time" label="কখন পর্যন্ত" value={values.to} onChange={change("to")} />
              </div>
            )}
            {errors.hours && <p className="text-sm text-danger">{errors.hours}</p>}
            <p className="text-sm font-medium">কোন দিন বন্ধ</p>
            <div className="flex flex-wrap gap-2">
              {WEEK_DAYS.map((day, index) => (
                <button key={day} type="button" aria-pressed={values.offDays.includes(index)} onClick={() => toggleDay(index)} className={`min-h-11 rounded-xl border px-3 text-sm font-semibold md:min-h-9 ${values.offDays.includes(index) ? "border-danger bg-danger-soft text-danger-foreground" : "border-border bg-surface"}`}>
                  {day}
                </button>
              ))}
            </div>
          </FormSection>

          <FormSection title="অভিজ্ঞতা ও দাম">
            <div className="grid gap-4 sm:grid-cols-3">
              <Input id="mistriExperience" type="number" inputMode="numeric" min="0" max="60" label="কত বছরের অভিজ্ঞতা" value={values.experienceYears} onChange={change("experienceYears")} />
              <Input id="mistriVisit" type="number" inputMode="numeric" min="0" label="ভিজিট চার্জ (৳, ঐচ্ছিক)" placeholder="যেমন: 300" value={values.visitCharge} onChange={change("visitCharge")} />
              <Input id="mistriTeam" type="number" inputMode="numeric" min="1" max="100" label="দলে কতজন" value={values.teamSize} onChange={change("teamSize")} />
            </div>
            <Textarea id="mistriAbout" label="নিজের সম্পর্কে (২–৩ লাইন)" rows={3} maxLength={500} placeholder="যেমন: ১০ বছর ধরে বাসার পানির লাইন ও স্যানিটারির কাজ করি। ছুটির দিনেও আসি।" value={values.about} onChange={change("about")} />
          </FormSection>
        </>
      )}

      <Button type="submit" size="lg" isLoading={isLoading} disabled={isUploading} className="w-full sm:w-fit sm:self-end">
        {isSetup ? "প্রোফাইল চালু করুন" : "Save"}
      </Button>
    </form>
  );
};

export default MistriProfileForm;
