import Link from "next/link";
import { Layers } from "lucide-react";
import Card from "@/components/ui/Card";
import { formatMoney } from "@/lib/formatMoney";
import { propertyPath } from "@/lib/navigation";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { floorName } from "@/lib/unitOptions";

// প্রতিটা তলার হিসাব — উপরের তলা আগে, বিল্ডিংয়ের মতো
const floorsOf = (units) => {
  const byFloor = new Map();
  units.forEach((unit) => {
    const row = byFloor.get(unit.floor) ?? { floor: unit.floor, shops: 0, rented: 0, monthly: 0, due: 0 };
    row.shops += 1;
    if (unit.tenancy) {
      row.rented += 1;
      row.monthly += (unit.tenancy.rent ?? 0) + (unit.tenancy.market?.serviceCharge ?? 0);
    }
    row.due += unit.bill?.balance ?? 0;
    byFloor.set(unit.floor, row);
  });
  return [...byFloor.values()].sort((a, b) => b.floor - a.floor);
};

// মার্কেট তলা ধরে — কয়টা দোকান ভাড়া, কয়টা খালি, মাসে কত আসে, এই মাসে কত বাকি
const FloorBreakdown = ({ units, propertyId }) => {
  if (units.length === 0) return null;
  const floors = floorsOf(units);

  return (
    <Card flush data-floor-breakdown className="overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Layers className="h-5 w-5 text-primary" aria-hidden="true" />
          তলা ধরে
        </h2>
        <Link href={propertyPath(propertyId, "units")} className="text-sm font-semibold text-primary hover:underline">
          সব দোকান →
        </Link>
      </div>
      <ul className="divide-y divide-border">
        {floors.map((row) => {
          const percent = Math.round((row.rented / row.shops) * 100);
          return (
            <li key={row.floor} data-floor={row.floor} className="flex flex-col gap-2 px-4 py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p className="text-sm font-semibold">{floorName(row.floor)}</p>
                <p className="text-xs text-muted">
                  {toBanglaNumber(row.shops)}টি দোকান · <span className="text-success-foreground">{toBanglaNumber(row.rented)}টি ভাড়া</span> ·{" "}
                  <span className={row.shops - row.rented > 0 ? "text-warning-foreground" : ""}>{toBanglaNumber(row.shops - row.rented)}টি খালি</span>
                </p>
              </div>
              <div role="progressbar" aria-label={`${floorName(row.floor)} rented`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-2 overflow-hidden rounded-full bg-border/70">
                <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
              </div>
              <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs">
                <span className="text-muted">
                  মাসে আসে <span className="font-semibold text-foreground tabular-nums">{formatMoney(row.monthly)}</span>
                </span>
                {row.due > 0 && (
                  <span className="text-danger">
                    এই মাসে বাকি <span className="font-semibold tabular-nums">{formatMoney(row.due)}</span>
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
};

export default FloorBreakdown;
