import { ObjectiveCards, TaskList } from "@/components/demo-lists";
import { PageHeader } from "@/components/ui";
import { currentBrand } from "@/lib/demo/brand";
import { demoData, viewName } from "@/lib/demo/data";

export const metadata = { title: "Search · Te Puia Group" };

/* Search across the tasks and objectives of the brand being viewed (Group = every brand). */
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);
  const brand = await currentBrand();
  const all = brand === "all";
  const d = demoData(undefined, brand);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = (...fields: (string | null)[]) => words.length > 0 && words.every((w) => fields.some((f) => f?.toLowerCase().includes(w)));
  const tasks = d.tasks.filter((t) => hit(t.title, t.area, t.owner_name, t.brand_name, t.objective_title));
  const objectives = d.objectives.filter((o) => hit(o.title, o.brand_name));
  return (
    <>
      <PageHeader title="Search" description={`Tasks and objectives in ${all ? "every brand" : viewName(brand)}.`} />
      <form action="/search" role="search" className="mb-6 flex max-w-xl gap-2">
        <label htmlFor="search-page-q" className="sr-only">Search records</label>
        <input id="search-page-q" name="q" type="search" defaultValue={q} placeholder="Search tasks and objectives" className="min-h-10 flex-1 rounded-lg border border-control bg-surface px-3 text-sm text-ink placeholder:text-muted" />
        <button type="submit" className="min-h-10 rounded-lg bg-action px-4 text-sm font-medium text-on-action hover:bg-action-hover">Search</button>
      </form>
      {q === "" ? (
        <p className="text-sm text-muted">Type a word or two, such as a brand, a person or a topic.</p>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted">
            {tasks.length + objectives.length === 0 ? `Nothing matches “${q}”.` : `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"} and ${objectives.length} ${objectives.length === 1 ? "objective" : "objectives"} match “${q}”.`}
          </p>
          {objectives.length > 0 && (
            <section aria-labelledby="r-objectives" className="mb-6">
              <h2 id="r-objectives" className="mb-3 font-medium text-ink">Objectives</h2>
              <ObjectiveCards objectives={objectives} showBrand={all} empty="" />
            </section>
          )}
          {tasks.length > 0 && (
            <section aria-labelledby="r-tasks">
              <h2 id="r-tasks" className="mb-3 font-medium text-ink">Tasks</h2>
              <TaskList tasks={tasks} today={d.today} showBrand={all} empty="" />
            </section>
          )}
        </>
      )}
    </>
  );
}
