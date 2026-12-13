import { redirect } from "next/navigation";

/* The Team page folded into Tasks, which now opens with a card per person (owner's screenshots, 13 Dec 2026). */
export default function TeamPage() {
  redirect("/tasks");
}
