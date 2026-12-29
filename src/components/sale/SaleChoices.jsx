import { cn } from "@/lib/cn";

// বড় বাছাই button — বিক্রি/কিনতে চাই, ধরন, কোথা থেকে
const SaleChoices = ({ name, options, value, onChange, icons, disabled, columns = "sm:grid-cols-4" }) => (
  <div role="radiogroup" className={cn("grid grid-cols-2 gap-2", columns)}>
    {options.map((option) => {
      const Icon = icons?.[option.value];
      const isOn = value === option.value;
      return (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={isOn}
          data-sale-choice={`${name}:${option.value}`}
          disabled={disabled && !isOn}
          onClick={() => onChange(option.value)}
          className={cn("flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors disabled:opacity-40", isOn ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface hover:bg-primary-soft")}
        >
          {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
          {option.label}
        </button>
      );
    })}
  </div>
);

export default SaleChoices;
