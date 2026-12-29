"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import EmailCodeLogin from "@/components/booking/EmailCodeLogin";
import { Panel, Stepper } from "@/components/provider/FormParts";
import LocationSearch from "@/components/toLet/LocationSearch";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { useAuthToken } from "@/hooks/useAuthToken";
import { BOOKING_KINDS, BOOKING_SIZES, BOOKING_SLOTS, bookingDays, dayText, floorText, labelOf } from "@/lib/bookingOptions";
import { cn } from "@/lib/cn";
import { DISTRICT_OPTIONS } from "@/lib/districts";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { areaShortName } from "@/lib/mistriOptions";
import { VEHICLE_TYPES } from "@/lib/vehicleOptions";
import { useCreateBookingMutation } from "@/redux/features/booking/bookingApi";

const STEPS = ["কী আর কবে", "কোথা থেকে কোথায়", "কত মাল", "যোগাযোগ"];
const DRAFT_KEY = "grihox_booking_draft";
const PHONE = /^01[3-9]\d{8}$/;
const emptyEnd = () => ({ place: { label: "", lat: null, lng: null }, district: "", areaName: "", address: "", floor: "0", hasLift: false });
const EMPTY = { kind: "house", day: "", slot: "morning", from: emptyEnd(), to: emptyEnd(), size: "room2", vehicleType: "", labourLoad: true, labourUnload: false, packing: false, notes: "", contactName: "", contactPhone: "" };

// লেখা browser এ থাকে — login করে ফিরলেও হারায় না
const readDraft = () => {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "{}") };
  } catch {
    return EMPTY;
  }
};

// বাড়িওয়ালা বা অন্য পাতা থেকে আসা link — কোথা থেকে আর কবে আগে থেকে বসানো
// ?from_lat=&from_lng=&from_area=&from_district=&day=&kind=
const prefillFromLink = (draft) => {
  const params = new URLSearchParams(window.location.search);
  const lat = Number(params.get("from_lat"));
  const lng = Number(params.get("from_lng"));
  const area = (params.get("from_area") ?? "").slice(0, 60);
  const next = { ...draft };
  if (lat && lng) next.from = { ...draft.from, place: { label: area || "বাসা", lat, lng }, areaName: area || draft.from.areaName, district: params.get("from_district") || draft.from.district };
  if (params.get("day")) next.day = params.get("day");
  if (BOOKING_KINDS.some(({ value }) => value === params.get("kind"))) next.kind = params.get("kind");
  return next;
};

// বড় বোতামের বাছাই — একটা চাপলে বাছা
export const Choice = ({ options, value, onChange, name, columns = "grid-cols-2 sm:grid-cols-3" }) => (
  <div role="radiogroup" className={cn("grid gap-2", columns)}>
    {options.map((option) => (
      <button key={option.value} type="button" role="radio" aria-checked={value === option.value} data-choice={`${name}-${option.value}`} onClick={() => onChange(option.value)} className={cn("flex min-h-12 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-colors", value === option.value ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-border bg-surface hover:border-primary")}>
        <span>
          {option.label}
          {option.hint && <span className="block text-xs font-normal text-muted">{option.hint}</span>}
        </span>
        {value === option.value && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
      </button>
    ))}
  </div>
);

// এক দিক — জায়গা, জেলা, এলাকার নাম, পুরো ঠিকানা (শুধু বাছা গাড়িওয়ালা দেখবেন), তলা, লিফট
const EndFields = ({ prefix, value, onChange }) => {
  const handlePlace = (place) => onChange({ place, ...(place.lat ? { areaName: place.label === "আমার লোকেশন" ? value.areaName : areaShortName(place.label), ...(place.district ? { district: place.district } : {}) } : {}) });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <LocationSearch id={`${prefix}Place`} label="জায়গা" value={value.place} onChange={handlePlace} />
      </div>
      <Select id={`${prefix}District`} label="জেলা" placeholder="বাছুন" options={DISTRICT_OPTIONS} value={value.district} onChange={(e) => onChange({ district: e.target.value })} />
      <Input id={`${prefix}Area`} label="এলাকার নাম (গাড়িওয়ালারা দেখবেন)" placeholder="যেমন: মিরপুর ১০" maxLength={60} value={value.areaName} onChange={(e) => onChange({ areaName: e.target.value })} />
      <Textarea id={`${prefix}Address`} label="পুরো ঠিকানা (শুধু যাঁকে বাছবেন তিনি দেখবেন)" rows={2} maxLength={200} value={value.address} onChange={(e) => onChange({ address: e.target.value })} className="sm:col-span-2" />
      <Input id={`${prefix}Floor`} type="number" inputMode="numeric" min="0" max="60" label="কত তলা (নিচতলা = ০)" value={value.floor} onChange={(e) => onChange({ floor: e.target.value })} />
      <div className="flex items-end">
        <Checkbox id={`${prefix}Lift`} label="লিফট আছে" checked={value.hasLift} onChange={(e) => onChange({ hasLift: e.target.checked })} />
      </div>
    </div>
  );
};

// শিফটিং বুক করুন — চার ধাপ; login না থাকলে শেষে ইমেইল কোড, তারপর নিজে থেকে পাঠানো
// direct — শুধু একজন গাড়িওয়ালাকে পাঠানো ({ code, name, vehicleTypes }); গাড়ির ধরন তাঁর গাড়ি থেকেই
const BookingForm = ({ direct = null }) => {
  const router = useRouter();
  const token = useAuthToken();
  const [step, setStep] = useState(1);
  const [values, setValues] = useState(EMPTY);
  const [photos, setPhotos] = useState([]);
  // আগের লেখা ফেরত আনার আগে সেভ নয় — নইলে খালি ফর্ম আগের লেখা মুছে দেয়
  const [isRestored, setIsRestored] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [createBooking, { isLoading }] = useCreateBookingMutation();
  const days = bookingDays();

  // আগের লেখা ফিরিয়ে আনা — শুধু browser এ, তাই পাতা খোলার পরে
  useEffect(() => {
    const draft = prefillFromLink(readDraft());
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValues(days.includes(draft.day) ? draft : { ...draft, day: "" });
    setIsRestored(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isRestored) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(values));
    } catch {
      // private window — মনে রাখা ছাড়াই চলে
    }
  }, [values, isRestored]);

  const set = (patch) => setValues((prev) => ({ ...prev, ...patch }));
  const setEnd = (side) => (patch) => setValues((prev) => ({ ...prev, [side]: { ...prev[side], ...patch } }));

  const problemOf = (part) => {
    if (part === 1 && !values.day) return "কাজের তারিখ বাছুন";
    if (part === 2) {
      for (const [side, label] of [["from", "কোথা থেকে"], ["to", "কোথায়"]]) {
        const end = values[side];
        if (!end.place.lat) return `${label} — জায়গা বাছুন`;
        if (!end.district) return `${label} — জেলা বাছুন`;
        if (!end.areaName.trim()) return `${label} — এলাকার নাম লিখুন`;
      }
    }
    if (part === 4) {
      if (!values.contactName.trim()) return "আপনার নাম লিখুন";
      if (!PHONE.test(values.contactPhone.replace(/[\s-]/g, ""))) return "সঠিক মোবাইল নম্বর লিখুন";
    }
    return null;
  };

  const goTo = (next) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async () => {
    const end = (side) => {
      const { place, district, areaName, address, floor, hasLift } = values[side];
      return { district, areaName: areaName.trim(), address, floor: Number(floor || 0), hasLift, lat: place.lat, lng: place.lng };
    };
    try {
      const { data } = await createBooking({ ...values, from: end("from"), to: end("to"), photos, ...(direct ? { directTo: direct.code, ...(direct.vehicleTypes.includes(values.vehicleType) ? {} : { vehicleType: "" }) } : {}) }).unwrap();
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // private window
      }
      toast.success(direct ? `পাঠানো হয়েছে — ${direct.name} খবর পেয়েছেন` : "অনুরোধ পাঠানো হয়েছে — কাছের গাড়িওয়ালারা দাম দেবেন");
      router.push(`/booking/${data.code}`);
    } catch (err) {
      toast.error(getErrorMessage(err, "পাঠানো যায়নি। আবার চেষ্টা করুন।"));
    }
  };

  const handleNext = (event) => {
    event.preventDefault();
    const problem = problemOf(step);
    if (problem) return toast.error(problem);
    if (step < STEPS.length) return goTo(step + 1);
    if (token) submit();
  };

  return (
    <form data-booking-form data-step={step} onSubmit={handleNext} noValidate className="flex flex-col gap-4">
      {direct && (
        <p data-booking-direct className="rounded-xl bg-primary-soft px-4 py-2.5 text-sm font-semibold text-primary">
          শুধু {direct.name} এই অনুরোধ দেখবেন — অন্য কেউ নয়
        </p>
      )}
      <Stepper steps={STEPS} step={step} />

      {step === 1 && (
        <>
          <Panel title="কী বদল?">
            <Choice name="kind" options={BOOKING_KINDS} value={values.kind} onChange={(kind) => set({ kind })} />
          </Panel>
          <Panel title="কবে?" hint="আগামীকাল থেকে ৩০ দিনের মধ্যে। আজকের জরুরি কাজের জন্য 'সরাসরি খুঁজুন' ব্যবহার করুন।">
            <Select id="bookingDay" label="তারিখ" placeholder="তারিখ বাছুন" options={days.map((day) => ({ value: day, label: dayText(day) }))} value={values.day} onChange={(e) => set({ day: e.target.value })} />
            <Choice name="slot" options={BOOKING_SLOTS} value={values.slot} onChange={(slot) => set({ slot })} columns="grid-cols-3" />
          </Panel>
        </>
      )}

      {step === 2 && (
        <>
          <Panel title="কোথা থেকে তুলবেন?">
            <EndFields prefix="from" value={values.from} onChange={setEnd("from")} />
          </Panel>
          <Panel title="কোথায় নামাবেন?">
            <EndFields prefix="to" value={values.to} onChange={setEnd("to")} />
          </Panel>
        </>
      )}

      {step === 3 && (
        <Panel title="কত মাল?" hint="যত পরিষ্কার লিখবেন, দাম তত ঠিক আসবে।">
          <Choice name="size" options={BOOKING_SIZES} value={values.size} onChange={(size) => set({ size })} />
          <Select id="bookingVehicle" label="কোন গাড়ি" options={[{ value: "", label: "জানি না — গাড়িওয়ালা বলবেন" }, ...VEHICLE_TYPES.filter(({ key }) => !direct || direct.vehicleTypes.includes(key)).map(({ key, name }) => ({ value: key, label: name }))]} value={values.vehicleType} onChange={(e) => set({ vehicleType: e.target.value })} />
          <div className="flex flex-col gap-1">
            <Checkbox id="labourLoad" label="তোলার জায়গায় লেবার লাগবে" checked={values.labourLoad} onChange={(e) => set({ labourLoad: e.target.checked })} />
            <Checkbox id="labourUnload" label="নামানোর জায়গায় লেবার লাগবে" checked={values.labourUnload} onChange={(e) => set({ labourUnload: e.target.checked })} />
            <Checkbox id="packing" label="প্যাকিং আর খাট-আলমারি খোলা-লাগানো লাগবে" checked={values.packing} onChange={(e) => set({ packing: e.target.checked })} />
          </div>
          <Textarea id="bookingNotes" label="বিশেষ কিছু (ঐচ্ছিক)" rows={3} maxLength={500} placeholder="যেমন: ফ্রিজ, ২টা আলমারি, ভারী খাট" value={values.notes} onChange={(e) => set({ notes: e.target.value })} />
          {token ? (
            <>
              <p className="text-sm font-medium">মালের ছবি (ঐচ্ছিক, ৫টা পর্যন্ত)</p>
              <MultiImageUpload target="booking" photos={photos} onChange={setPhotos} onBusyChange={setIsUploading} max={5} hasCover={false} />
            </>
          ) : (
            <p className="text-xs text-muted">মালের ছবি দিতে চাইলে শেষ ধাপে ইমেইল যাচাইয়ের পরে এখানে ফিরে আসুন।</p>
          )}
        </Panel>
      )}

      {step === 4 && (
        <>
          <Panel title="আপনার যোগাযোগ" hint="নম্বর শুধু যাঁকে বাছবেন তিনি দেখবেন।">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input id="contactName" label="নাম" autoComplete="name" value={values.contactName} onChange={(e) => set({ contactName: e.target.value })} />
              <Input id="contactPhone" type="tel" inputMode="tel" label="মোবাইল" placeholder="01XXXXXXXXX" value={values.contactPhone} onChange={(e) => set({ contactPhone: e.target.value })} />
            </div>
          </Panel>
          <Panel title="এক নজরে">
            <ul data-booking-summary className="flex flex-col gap-1.5 text-sm">
              <li>
                <span className="font-semibold">{labelOf(BOOKING_KINDS, values.kind)}</span> · {values.day ? dayText(values.day) : "—"} · {labelOf(BOOKING_SLOTS, values.slot)}
              </li>
              <li>
                {values.from.areaName || "—"} ({floorText({ floor: Number(values.from.floor || 0), hasLift: values.from.hasLift })}) → {values.to.areaName || "—"} ({floorText({ floor: Number(values.to.floor || 0), hasLift: values.to.hasLift })})
              </li>
              <li>
                {labelOf(BOOKING_SIZES, values.size)}
                {values.labourLoad || values.labourUnload ? ` · লেবার: ${[values.labourLoad && "তোলা", values.labourUnload && "নামানো"].filter(Boolean).join(" ও ")}` : ""}
                {values.packing ? " · প্যাকিং" : ""}
              </li>
            </ul>
          </Panel>
          {!token && (
            <Panel title="ইমেইল যাচাই করে পাঠান" hint="বিড এলে এই ইমেইলে জানাব, আর 'আমার বুকিং' পাতায় সব দেখতে পাবেন।">
              <EmailCodeLogin name={values.contactName} phone={values.contactPhone} checkFirst={() => problemOf(4)} submitLabel="যাচাই করে অনুরোধ পাঠান" onDone={() => submit()} />
            </Panel>
          )}
        </>
      )}

      <div data-form-actions className="sticky bottom-0 z-20 -mx-4 flex gap-3 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:justify-end sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        {step > 1 && (
          <Button type="button" variant="outline" size="lg" onClick={() => goTo(step - 1)}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            পেছনে
          </Button>
        )}
        {(step < STEPS.length || token) && (
          <Button type="submit" size="lg" isLoading={isLoading} disabled={isUploading} className="flex-1 sm:flex-none">
            {step < STEPS.length ? (
              <>
                পরের ধাপ
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            ) : (
              "অনুরোধ পাঠান"
            )}
          </Button>
        )}
      </div>
    </form>
  );
};

export default BookingForm;
