import { cx } from "@/components/ui";
import type { BrandView } from "@/lib/demo/data";

/* The colour that identifies a brand. Decorative: always shown next to the brand's name. */
const DOT: Record<BrandView, string> = {
  all: "bg-dot-group",
  "te-puia": "bg-dot-te-puia",
  waimangu: "bg-dot-waimangu",
  ahua: "bg-dot-ahua",
  nzmaci: "bg-dot-nzmaci",
};
export function BrandDot({ brand, className }: { brand: BrandView; className?: string }) {
  return <span aria-hidden="true" className={cx("inline-block size-2 shrink-0 rounded-full", DOT[brand], className)} />;
}
