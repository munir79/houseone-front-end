"use client";

import { useEffect, useState } from "react";
import { AppWindow, ArrowUpDown, Bath, BrickWall, Bug, Cctv, Check, Droplets, Fence, Flame, Grid3x3, Hammer, Loader2, Paintbrush, Plus, Refrigerator, SatelliteDish, Snowflake, Sparkles, Waves, Wrench, Zap } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useCreateWorkTypeMutation, useSuggestWorkTypesQuery } from "@/redux/features/mistri/mistriApi";
import { PUBLIC_MISTRIS } from "@/utils/url";

export const MAX_WORK_TYPES = 6;
const DEBOUNCE_MS = 300;

// শুরুর তালিকার ধরনের icon — নিজে যোগ করা ধরনে সাধারণ যন্ত্র
export const WORK_ICONS = {
  Electrician: Zap,
  Plumber: Droplets,
  Gas: Flame,
  AC: Snowflake,
  Painter: Paintbrush,
  Carpenter: Hammer,
  Mason: BrickWall,
  Tiles: Grid3x3,
  "Thai glass": AppWindow,
  Lift: ArrowUpDown,
  "Water tank and pump": Waves,
  "CCTV and internet": Cctv,
  Cleaner: Sparkles,
  "Pest control": Bug,
  "Fridge and washing machine": Refrigerator,
  "Grill and welding": Fence,
  "Dish line": SatelliteDish,
  Sanitary: Bath,
};

// কী কাজ করেন — বড় বোতাম; তালিকায় না থাকলে নিজে যোগ, কাছাকাছি নাম আগে দেখায়
const WorkTypePicker = ({ selected, onChange }) => {
  const [types, setTypes] = useState([]);
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [createWorkType, { isLoading: isCreating }] = useCreateWorkTypeMutation();
  const { data: suggestions, isFetching } = useSuggestWorkTypesQuery(query, { skip: query.trim().length < 2 });

  useEffect(() => {
    fetch(`${PUBLIC_MISTRIS}/work-types`)
      .then((response) => response.json())
      .then((body) => setTypes(body.data ?? []))
      .catch(() => toast.error("কাজের তালিকা আনা যায়নি"));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  // বাছা থাকলেও তালিকায় না থাকা (নিজে বানানো) ধরন দেখাতে
  const shown = [...types, ...selected.filter(({ _id }) => !types.some((type) => type._id === _id))];
  const isPicked = (id) => selected.some(({ _id }) => _id === id);

  const toggle = (type) => {
    if (isPicked(type._id)) return onChange(selected.filter(({ _id }) => _id !== type._id));
    if (selected.length >= MAX_WORK_TYPES) return toast.error(`সর্বোচ্চ ${toBanglaNumber(MAX_WORK_TYPES)}টি কাজ বাছা যায়`);
    onChange([...selected, { _id: type._id, name: type.name, nameEn: type.nameEn }]);
  };

  const handleCreate = async () => {
    try {
      const { data } = await createWorkType({ name: text }).unwrap();
      if (!isPicked(data.workType._id)) toggle(data.workType);
      toast.success(data.isExisting ? `"${data.workType.name}" আগে থেকেই আছে — বাছা হয়েছে` : `"${data.workType.name}" যোগ হয়েছে`);
      setText("");
    } catch (err) {
      toast.error(getErrorMessage(err, "যোগ করা যায়নি।"));
    }
  };

  const matches = (suggestions?.data ?? []).filter(({ _id }) => !isPicked(_id));

  return (
    <div data-work-picker className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {shown.map((type) => {
          const picked = isPicked(type._id);
          const Icon = picked ? Check : (WORK_ICONS[type.nameEn] ?? Wrench);
          return (
            <button
              key={type._id}
              type="button"
              aria-pressed={picked}
              data-work-type={type.name}
              onClick={() => toggle(type)}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors md:min-h-10",
                picked ? "border-primary bg-primary text-primary-foreground shadow-sm" : "border-border bg-surface text-foreground hover:border-primary hover:bg-primary-soft"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", !picked && "text-muted")} aria-hidden="true" />
              {type.name}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted">
        {toBanglaNumber(selected.length)}টি বাছা হয়েছে · সর্বোচ্চ {toBanglaNumber(MAX_WORK_TYPES)}টি
      </p>

      <div className="flex flex-col gap-2 rounded-xl border border-dashed border-border p-3">
        <p className="text-sm font-medium">তালিকায় আপনার কাজ নেই?</p>
        <div className="flex gap-2">
          <Input id="newWorkType" placeholder="যেমন: সোলার প্যানেল" maxLength={40} value={text} onChange={(e) => setText(e.target.value)} className="flex-1" />
          <Button variant="outline" disabled={text.trim().length < 2 || isCreating} isLoading={isCreating} onClick={handleCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            যোগ
          </Button>
        </div>
        {query.trim().length >= 2 && (isFetching ? (
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            মিল খোঁজা হচ্ছে
          </p>
        ) : matches.length > 0 ? (
          <div data-work-suggestions className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted">এটাই কি?</span>
            {matches.map((type) => (
              <button key={type._id} type="button" onClick={() => { toggle(type); setText(""); }} className="rounded-lg bg-primary-soft px-2.5 py-1.5 text-sm font-medium text-primary hover:bg-border">
                {type.name}
              </button>
            ))}
          </div>
        ) : null)}
      </div>
    </div>
  );
};

export default WorkTypePicker;
