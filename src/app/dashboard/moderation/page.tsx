import { requireAdministrator } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";

export const instant = false;

export default async function ModerationPage() {
  await connection();
  await requireAdministrator();
  const supabase = await createClient();
  const [questions, answers, articles, comments] = await Promise.all([
    supabase
      .from("questions")
      .select("id,title,description,status,created_at")
      .neq("status", "APPROVED")
      .order("created_at", { ascending: false }),
    supabase
      .from("answers")
      .select("id,content,status,created_at")
      .neq("status", "APPROVED")
      .order("created_at", { ascending: false }),
    supabase
      .from("articles")
      .select("id,title,content,status,created_at")
      .neq("status", "APPROVED")
      .order("created_at", { ascending: false }),
    supabase
      .from("comments")
      .select("id,content,status,created_at")
      .neq("status", "APPROVED")
      .order("created_at", { ascending: false }),
  ]);

  const groups = [
    [
      "Questions",
      questions.data?.map((item) => ({
        id: item.id,
        title: item.title,
        preview: item.description,
        status: item.status,
        table: "questions",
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
      })) ?? [],
    ],
  ] as const;

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-stone-50 px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-semibold text-stone-950">
          Moderation queue
        </h1>
        <div className="mt-7 space-y-8">
          {groups.map(([label, items]) => (
            <section key={label}>
              <h2 className="text-lg font-semibold text-stone-950">{label}</h2>
              {items.length ? (
                <div className="mt-3 space-y-3">
                  {items.map((item) => (
                    <article
                      key={item.id}
                      className="border border-stone-200 bg-white p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-semibold text-stone-950">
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
                        <input type="hidden" name="table" value={item.table} />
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
        </div>
      </div>
    </main>
  );
}
