import Link from "next/link";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";

export const instant = false;

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    level?: string;
    year?: string;
    subject?: string;
  }>;
}) {
  await connection();
  const { q, level, year, subject } = await searchParams;
  const supabase = await createClient();
  let query = supabase
    .from("courses")
    .select("id,title,description,published_at,author_id")
    .eq("published", true)
    .order("published_at", { ascending: false })
    .limit(20);
  if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
  if (level) query = query.eq("level_id", level);
  if (year) query = query.eq("school_year_id", year);
  if (subject) query = query.eq("subject_id", subject);
  const [
    { data: courses },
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
      .select("id,name,level_id")
      .eq("active", true)
      .order("sort_order"),
    supabase
      .from("subjects")
      .select("id,name")
      .eq("active", true)
      .order("name"),
  ]);
  const authorIds = [
    ...new Set((courses ?? []).map((item) => item.author_id).filter(Boolean)),
  ];
  const { data: authors } = await supabase
    .from("public_profiles")
    .select("id,display_name")
    .in("id", authorIds);
  const authorNames = new Map(
    (authors ?? []).map((author) => [author.id, author.display_name]),
  );

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-7xl px-5 py-10 sm:px-8">
      <div className="flex flex-col justify-between gap-5 border-b border-stone-200 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-teal-800">
            Learning resources
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-stone-950">
            Courses and materials
          </h1>
        </div>
        <form className="flex w-full flex-wrap items-center gap-2 border-y border-stone-200 py-3 md:max-w-xl">
          <label htmlFor="course-search" className="sr-only">
            Search courses
          </label>
          <div className="relative md:col-span-2">
            <Search
              className="absolute left-3 top-3 text-stone-400"
              size={18}
            />
            <input
              id="course-search"
              name="q"
              defaultValue={q}
              placeholder="Search courses"
              className="h-10 w-full border border-stone-300 bg-white pl-10 pr-3 text-sm"
            />
          </div>
          <select
            name="level"
            defaultValue={level}
            className="h-11 border border-stone-300 bg-white px-3 text-sm"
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
            className="h-11 border border-stone-300 bg-white px-3 text-sm"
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
            className="h-11 border border-stone-300 bg-white px-3 text-sm md:col-span-2"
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
      </div>
      {courses?.length ? (
        <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/courses/${course.id}`}
              className="border border-stone-200 bg-white p-5 hover:border-teal-700"
            >
              <h2 className="text-lg font-semibold text-stone-950">
                {course.title}
              </h2>
              <p className="mt-2 text-xs font-medium text-teal-800">
                By {authorNames.get(course.author_id) || "English Teacher"}
              </p>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-stone-600">
                {course.description}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-8 border border-dashed border-stone-300 px-5 py-12 text-center text-sm text-stone-500">
          No published courses match this view.
        </p>
      )}
    </main>
  );
}
