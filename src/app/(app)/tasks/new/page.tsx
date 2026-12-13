import { NewTaskForm } from "@/components/new-task-form";
import { InfoNote, PageHeader, TextLink } from "@/components/ui";
import { currentBrand } from "@/lib/demo/brand";
import { MAX_ADDED_TASKS } from "@/lib/demo/data";

export const metadata = { title: "New task · Te Puia Group" };

export default async function NewTaskPage() {
  const brand = await currentBrand();
  return (
    <>
      <p className="mb-2 text-sm"><TextLink href="/tasks">← All tasks</TextLink></p>
      <PageHeader title="New task" description="Add a task to the team's list. It appears on Overview, Tasks and the brand's pages." />
      <div className="max-w-2xl">
        <InfoNote className="mb-6">
          In this demo, tasks you add are kept in this browser only (up to {MAX_ADDED_TASKS}), not in a database. Colleagues won&apos;t see them.
          &ldquo;Reset demo data&rdquo; removes them.
        </InfoNote>
        <div className="rounded-xl border border-line bg-surface p-5">
          <NewTaskForm brand={brand} />
        </div>
      </div>
    </>
  );
}
