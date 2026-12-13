import { redirect } from "next/navigation";

/* Workspaces were replaced by brands and areas (owner, 13 Dec 2026). Old links land on Tasks. */
export default function WorkspacePage() {
  redirect("/tasks");
}
