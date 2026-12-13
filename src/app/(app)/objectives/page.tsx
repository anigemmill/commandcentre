import { redirect } from "next/navigation";

/* Objectives now live on the Strategy page. */
export default function ObjectivesPage() {
  redirect("/strategy");
}
