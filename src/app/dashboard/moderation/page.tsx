import { requireAdministrator } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { connection } from "next/server";

export const instant = false;

export default async function ModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  await connection();
  await requireAdministrator();
  const { type = "Questions" } = await searchParams;
  const supabase = await createClient();
  const [questions, answers, articles, comments] = await Promise.all([
    supabase
      .from("questions")
      .select("id,title,description,status,created_at,author_id")
      .neq("status", "APPROVED")
      .order("created_at", { ascending: false }),
    supabase
      .from("answers")
      .select("id,content,status,created_at,author_id")
      .neq("status", "APPROVED")
      .order("created_at", { ascending: false }),
    supabase
      .from("articles")
      .select("id,title,content,status,created_at,author_id")
      .neq("status", "APPROVED")
      .order("created_at", { ascending: false }),
    supabase
      .from("comments")
      .select("id,content,status,created_at,author_id")
      .neq("status", "APPROVED")
      .order("created_at", { ascending: false }),
  ]);

  const authorIds = [
    ...new Set(
      [
        ...(questions.data ?? []).map((item) => item.author_id),
        ...(answers.data ?? []).map((item) => item.author_id),
        ...(articles.data ?? []).map((item) => item.author_id),
        ...(comments.data ?? []).map((item) => item.author_id),
      ].filter(Boolean),
    ),
  ];
  const { data: authors } = await supabase
    .from("public_profiles")
    .select("id,display_name")
    .in("id", authorIds);
  const authorNames = new Map(
    (authors ?? []).map((author) => [author.id, author.display_name]),
  );

  const groups = [
    [
      "Questions",
      questions.data?.map((item) => ({
        id: item.id,
        title: item.title,
        preview: item.description,
        status: item.status,
        table: "questions",
        authorName: authorNames.get(item.author_id) || "Student",
      })) ?? [],
    ],
    [
      "Answers",
      answers.data?.map((item) => ({
        id: item.id,
        title: "Answer",
        preview: item.content,
        status: item.status,
        table: "answers",
        authorName: authorNames.get(item.author_id) || "Student",
      })) ?? [],
    ],
    [
      "Articles",
      articles.data?.map((item) => ({
        id: item.id,
        title: item.title,
        preview: item.content,
        status: item.status,
        table: "articles",
        authorName: authorNames.get(item.author_id) || "Student",
      })) ?? [],
    ],
    [
      "Comments",
      comments.data?.map((item) => ({
        id: item.id,
        title: "Comment",
        preview: item.content,
        status: item.status,
        table: "comments",
        authorName: authorNames.get(item.author_id) || "Student",
      })) ?? [],
    ],
  ] as const;

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-stone-50 px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-semibold text-stone-950">
          Moderation queue
        </h1>
        <nav
          className="sticky top-16 z-30 mt-7 flex flex-wrap items-center gap-2 border-y border-stone-200 bg-stone-50 py-3"
          aria-label="Moderation types"
        >
          {groups.map(([label]) => (
            <Link
              key={label}
              href={`/dashboard/moderation?type=${encodeURIComponent(label)}`}
              className={`h-10 rounded-md px-4 text-sm font-semibold ${type === label ? "bg-teal-700 text-white" : "border border-stone-300 bg-white text-stone-700"}`}
            >
              <span className="grid h-full place-items-center">{label}</span>
            </Link>
          ))}
        </nav>
        <div className="mt-7 space-y-8">
          {groups
            .filter(([label]) => label === type)
            .map(([label, items]) => (
              <section key={label}>
                <h2 className="text-lg font-semibold text-stone-950">
                  {label}
                </h2>
                {items.length ? (
                  <div className="mt-3 space-y-3">
                    {items.map((item) => (
                      <article
                        key={item.id}
                        className="border border-stone-200 bg-white p-5"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-medium text-teal-800">
                              By {item.authorName}
                            </p>
                            <p className="mt-1 font-semibold text-stone-950">
                              {item.title}
                            </p>
                            <p className="mt-2 line-clamp-3 text-sm leading-6 text-stone-600">
                              {item.preview}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-amber-800">
                            {item.status}
                          </span>
                        </div>
                        <form
                          action="/api/moderation"
                          method="post"
                          className="mt-4 flex flex-wrap items-center gap-2"
                        >
                          <input
                            type="hidden"
                            name="table"
                            value={item.table}
                          />
                          <input type="hidden" name="id" value={item.id} />
                          <input
                            name="feedback"
                            aria-label="Feedback"
                            placeholder="Optional feedback"
                            className="h-10 min-w-52 flex-1 border border-stone-300 px-3 text-sm"
                          />
                          <button
                            name="status"
                            value="APPROVED"
                            className="rounded-md bg-teal-700 px-3 py-2 text-xs font-semibold text-white"
                          >
                            Approve
                          </button>
                          <button
                            name="status"
                            value="REJECTED"
                            className="rounded-md border border-red-300 px-3 py-2 text-xs font-semibold text-red-700"
                          >
                            Reject
                          </button>
                          <button
                            name="status"
                            value="REVISION_REQUESTED"
                            className="rounded-md border border-amber-300 px-3 py-2 text-xs font-semibold text-amber-800"
                          >
                            Request changes
                          </button>
                        </form>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-stone-500">
                    No pending submissions.
                  </p>
                )}
              </section>
            ))}
          {(() => {
            const labels = groups.map(([label]) => label);
            const index = Math.max(
              0,
              labels.indexOf(type as (typeof labels)[number]),
            );
            const previous =
              labels[(index - 1 + labels.length) % labels.length];
            const next = labels[(index + 1) % labels.length];
            return (
              <div className="mt-6 flex justify-between border-t border-stone-200 pt-5">
                <Link
                  href={`/dashboard/moderation?type=${encodeURIComponent(previous)}`}
                  className="inline-flex h-10 items-center gap-2 border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-700"
                >
                  <ArrowLeft size={16} />
                  {previous}
                </Link>
                <Link
                  href={`/dashboard/moderation?type=${encodeURIComponent(next)}`}
                  className="inline-flex h-10 items-center gap-2 border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-700"
                >
                  {next}
                  <ArrowRight size={16} />
                </Link>
              </div>
            );
          })()}
        </div>
      </div>
    </main>
  );
}
