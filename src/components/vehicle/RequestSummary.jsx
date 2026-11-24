import { MapPin } from "lucide-react";
import { BOOKING_KINDS, BOOKING_SIZES, BOOKING_SLOTS, dayText, floorText, labelOf } from "@/lib/bookingOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { typeName } from "@/lib/vehicleOptions";

// গাড়িওয়ালার চোখে একটা অনুরোধ — কোথা থেকে কোথায়, কবে, কত মাল, কী লাগবে
const RequestSummary = ({ request, showAddress = false }) => (
  <div className="flex flex-col gap-2 text-sm">
    <p className="flex items-start gap-1.5 font-semibold">
      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <span className="wrap-break-word">
        {request.from.areaName}, {request.from.district} → {request.to.areaName}, {request.to.district}
      </span>
    </p>
    <p className="text-muted">
      {labelOf(BOOKING_KINDS, request.kind)} · {dayText(request.day)} · {labelOf(BOOKING_SLOTS, request.slot)} · {labelOf(BOOKING_SIZES, request.size)}
      {request.distanceKm !== null && request.distanceKm !== undefined ? ` · ${toBanglaNumber(request.distanceKm)} কিমি দূরে` : ""}
    </p>
    <div className="flex flex-wrap gap-1.5 text-xs">
      <span className="rounded-md bg-background px-2 py-0.5">তোলা: {floorText(request.from)}</span>
      <span className="rounded-md bg-background px-2 py-0.5">নামানো: {floorText(request.to)}</span>
      <span className="rounded-md bg-primary-soft px-2 py-0.5 font-medium text-primary">{request.vehicleType ? typeName(request.vehicleType) : "গাড়ি: আপনি বলবেন"}</span>
      {request.labourLoad && <span className="rounded-md bg-background px-2 py-0.5">লেবার: তোলা</span>}
      {request.labourUnload && <span className="rounded-md bg-background px-2 py-0.5">লেবার: নামানো</span>}
      {request.packing && <span className="rounded-md bg-background px-2 py-0.5">প্যাকিং</span>}
    </div>
    {request.notes && <p className="wrap-break-word whitespace-pre-wrap">{request.notes}</p>}
    {showAddress && (
      <div className="rounded-xl bg-success-soft p-3 text-success-foreground">
        <p className="font-semibold">
          {request.contactName} · <a href={`tel:${request.contactPhone}`}>{request.contactPhone}</a>
        </p>
        {request.from.address && <p className="wrap-break-word">তোলা: {request.from.address}</p>}
        {request.to.address && <p className="wrap-break-word">নামানো: {request.to.address}</p>}
      </div>
    )}
  </div>
);

export default RequestSummary;
