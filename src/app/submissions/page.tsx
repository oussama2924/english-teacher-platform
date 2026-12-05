import Link from "next/link";
import { Pencil } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";

export const instant = false;

export default async function SubmissionsPage() {
  await connection();
  const user = await requireUser();
  const supabase = await createClient();
  const [questions, answers, articles, comments] = await Promise.all([
    supabase
      .from("questions")
      .select("id,title,status,feedback")
      .eq("author_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("answers")
      .select("id,content,status,feedback")
      .eq("author_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("articles")
      .select("id,title,status,feedback")
      .eq("author_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("comments")
      .select("id,content,status,feedback")
      .eq("author_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const groups = [
    [
      "Questions",
      questions.data?.map((item) => ({
        id: item.id,
        title: item.title,
        status: item.status,
        feedback: item.feedback,
      })) ?? [],
    ],
    [
      "Answers",
      answers.data?.map((item) => ({
        id: item.id,
        title: item.content,
        status: item.status,
        feedback: item.feedback,
      })) ?? [],
    ],
    [
      "Articles",
      articles.data?.map((item) => ({
        id: item.id,
        title: item.title,
        status: item.status,
        feedback: item.feedback,
      })) ?? [],
    ],
    [
      "Comments",
      comments.data?.map((item) => ({
        id: item.id,
        title: item.content,
        status: item.status,
        feedback: item.feedback,
      })) ?? [],
    ],
  ] as const;

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-5xl px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-semibold text-stone-950">My submissions</h1>
      <div className="mt-7 space-y-8">
        {groups.map(([label, items]) => (
          <section key={label}>
            <h2 className="text-lg font-semibold text-stone-950">{label}</h2>
            {items.length ? (
              <div className="mt-3 divide-y divide-stone-200 border-y border-stone-200">
                {items.map((item) => (
                  <div key={item.id} className="py-4">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm font-medium text-stone-800">
                        {item.title}
                      </p>
                      <div className="flex items-center gap-2">
                        <Status status={item.status} />
                        {item.status !== "REJECTED" &&
                          (label === "Articles" || label === "Comments") && (
                            <Link
                              href={`/submissions/${label === "Articles" ? "articles" : "comments"}/${item.id}`}
                              className="grid size-9 place-items-center border border-stone-300 text-stone-600 hover:border-teal-700 hover:text-teal-800"
                              aria-label={`Edit ${label === "Articles" ? "article" : "comment"}`}
                              title="Edit"
                            >
                              <Pencil size={16} />
                            </Link>
                          )}
                      </div>
                    </div>
                    {item.feedback && (
                      <p className="mt-2 text-sm text-red-700">
                        {item.feedback}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-stone-500">No submissions.</p>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}

function Status({ status }: { status: string }) {
  const classes =
    status === "APPROVED"
      ? "bg-teal-100 text-teal-800"
      : status === "REJECTED"
        ? "bg-red-100 text-red-800"
        : status === "REVISION_REQUESTED"
          ? "bg-amber-100 text-amber-800"
          : "bg-stone-100 text-stone-700";
  return (
    <span
      className={`shrink-0 rounded px-2 py-1 text-xs font-semibold ${classes}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}
