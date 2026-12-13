import { redirect } from "next/navigation";

/* Findable reports now live on Discoverability (layout matched to the earlier prototype, 13 Dec 2026). */
export default function FindablePage() {
  redirect("/discoverability?tab=reports");
}
