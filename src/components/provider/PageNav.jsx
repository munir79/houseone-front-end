import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "@/components/ui/Button";
import { portalNumber } from "@/lib/portals/portalText";

// আগের / পরের পাতা — "পাতা ২ / ৫"; এক পাতা হলে কিছু দেখায় না; lang "en" — "Page 2 / 5"
const PageNav = ({ page, pages, onChange, lang }) => {
  const isEn = lang === "en";
  if (!pages || pages <= 1) return null;
  return (
    <nav aria-label={isEn ? "Pages" : "পাতা"} className="flex items-center justify-center gap-3">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label={isEn ? "Previous page" : "আগের পাতা"}>
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </Button>
      <span data-board-page className="text-sm text-muted">
        {isEn ? "Page" : "পাতা"} {portalNumber(lang, page)} / {portalNumber(lang, pages)}
      </span>
      <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label={isEn ? "Next page" : "পরের পাতা"}>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    </nav>
  );
};

export default PageNav;
