import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";

export const instant = false;

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    level?: string;
    year?: string;
    subject?: string;
    q?: string;
  }>;
}) {
  await connection();
  const { level, year, subject, q } = await searchParams;
  const supabase = await createClient();
  let query = supabase
    .from("questions")
    .select("id,title,description,created_at,author_id")
    .eq("status", "APPROVED")
    .order("created_at", { ascending: false })
    .limit(20);
  if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
  if (level) query = query.eq("level_id", level);
  if (year) query = query.eq("school_year_id", year);
  if (subject) query = query.eq("subject_id", subject);
  const [
    { data: questions },
    { data: levels },
    { data: years },
    { data: subjects },
  ] = await Promise.all([
    query,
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
  const authorIds = [
    ...new Set((questions ?? []).map((item) => item.author_id).filter(Boolean)),
  ];
  const { data: authors } = await supabase
    .from("public_profiles")
    .select("id,display_name")
    .in("id", authorIds);
  const authorNames = new Map(
    (authors ?? []).map((author) => [author.id, author.display_name]),
  );

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-5xl px-5 py-10 sm:px-8">
      <div className="flex items-end justify-between border-b border-stone-200 pb-6">
        <div>
          <p className="text-sm font-semibold text-teal-800">Community</p>
          <h1 className="mt-2 text-3xl font-semibold text-stone-950">
            Questions and answers
          </h1>
        </div>
        <Link
          href="/questions/new"
          className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-3 text-sm font-semibold text-white"
        >
          <Plus size={17} />
          Ask question
        </Link>
      </div>
      <form className="mt-5 flex flex-wrap items-center gap-2 border-y border-stone-200 py-3">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search questions"
          className="h-10 min-w-48 flex-1 border border-stone-300 px-3 text-sm"
        />
        <select
          name="level"
          defaultValue={level}
          className="h-11 border border-stone-300 px-3 text-sm"
        >
          <option value="">All levels</option>
          {levels?.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          name="year"
          defaultValue={year}
          className="h-11 border border-stone-300 px-3 text-sm"
        >
          <option value="">All years</option>
          {years?.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          name="subject"
          defaultValue={subject}
          className="h-11 border border-stone-300 px-3 text-sm"
        >
          <option value="">All subjects</option>
          {subjects?.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="h-10 rounded-md bg-teal-700 px-4 text-sm font-semibold text-white"
        >
          Apply filters
        </button>
      </form>
      {questions?.length ? (
        <div className="mt-7 divide-y divide-stone-200 border-b border-stone-200">
          {questions.map((question) => (
            <Link
              key={question.id}
              href={`/questions/${question.id}`}
              className="block py-5"
            >
              <h2 className="text-lg font-semibold text-stone-950">
                {question.title}
              </h2>
              <p className="mt-1 text-xs font-medium text-teal-800">
                By {authorNames.get(question.author_id) || "Student"}
              </p>
              <p className="mt-1 line-clamp-2 text-sm leading-6 text-stone-600">
                {question.description}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-8 border border-dashed border-stone-300 px-5 py-12 text-center text-sm text-stone-500">
          No approved questions yet.
        </p>
      )}
    </main>
  );
}
