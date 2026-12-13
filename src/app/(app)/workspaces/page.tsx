import { redirect } from "next/navigation";

/* One workspace per organisation, with brands as the business dimension (owner, 13 Dec 2026): tasks are filtered by brand and area instead. */
export default function WorkspacesPage() {
  redirect("/tasks");
}
