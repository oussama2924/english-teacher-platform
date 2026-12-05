import { connection } from "next/server";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function NewQuestionPage() {
  await connection();
  await requireUser();
  const supabase = await createClient();
  const [{ data: levels }, { data: years }, { data: subjects }] =
    await Promise.all([
      supabase
        .from("educational_levels")
        .select("id,name")
        .eq("active", true)
        .order("sort_order"),
      supabase
        .from("school_years")
        .select("id,name")
        .eq("active", true)
        .order("sort_order"),
      supabase
        .from("subjects")
        .select("id,name")
        .eq("active", true)
        .order("name"),
    ]);

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-3xl px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-semibold text-stone-950">Ask a question</h1>
      <p className="mt-2 text-sm text-stone-600">
        Approved questions become public after administrator moderation.
      </p>
      <form
        action="/api/submissions/questions"
        method="post"
        className="mt-7 space-y-5 border border-stone-200 bg-white p-6"
      >
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-stone-700"
          >
            Title
          </label>
          <input
            id="title"
            name="title"
            required
            className="mt-2 h-11 w-full border border-stone-300 px-3 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-stone-700"
          >
            Description
          </label>
          <textarea
            id="description"
            name="description"
            required
            rows={7}
            className="mt-2 w-full border border-stone-300 px-3 py-3 text-sm"
          />
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <select
            name="level_id"
            className="h-11 border border-stone-300 px-3 text-sm"
          >
            <option value="">No level</option>
            {levels?.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            name="school_year_id"
            className="h-11 border border-stone-300 px-3 text-sm"
          >
            <option value="">No school year</option>
            {years?.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            name="subject_id"
            className="h-11 border border-stone-300 px-3 text-sm"
          >
            <option value="">No subject</option>
            {subjects?.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="rounded-md bg-teal-700 px-5 py-3 text-sm font-semibold text-white"
        >
          Submit for approval
        </button>
      </form>
    </main>
  );
}
