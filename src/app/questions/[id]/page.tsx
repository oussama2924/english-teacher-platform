import { connection } from "next/server";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth";

export const instant = false;

export default async function QuestionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();
  const user = await getSession();
  const [{ data: question, error }, { data: answers }] = await Promise.all([
    supabase
      .from("questions")
      .select("id,title,description,status,created_at,author_id")
      .eq("id", id)
      .eq("status", "APPROVED")
      .maybeSingle(),
    supabase
      .from("answers")
      .select("id,content,status,parent_answer_id,created_at,author_id")
      .eq("question_id", id)
      .eq("status", "APPROVED")
      .order("created_at", { ascending: true }),
  ]);

  if (error || !question) notFound();

  const { data: author } = await supabase
    .from("public_profiles")
    .select("id,display_name")
    .eq("id", question.author_id)
    .maybeSingle();

  const answerIds = [
    ...new Set((answers ?? []).map((item) => item.author_id).filter(Boolean)),
  ];
  const { data: answerAuthors } = await supabase
    .from("public_profiles")
    .select("id,display_name")
    .in("id", answerIds);
  const answerAuthorNames = new Map(
    (answerAuthors ?? []).map((item) => [item.id, item.display_name]),
  );

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-3xl px-5 py-10 sm:px-8">
      <p className="text-sm font-semibold text-teal-800">Question</p>
      <h1 className="mt-3 text-3xl font-semibold text-stone-950">
        {question.title}
      </h1>
      <p className="mt-2 text-sm text-stone-500">
        Asked by {author?.display_name || "Student"}
      </p>
      <p className="mt-4 leading-7 text-stone-600">{question.description}</p>
      <section className="mt-10 border-t border-stone-200 pt-7">
        <h2 className="text-xl font-semibold text-stone-950">
          Approved answers
        </h2>
        {user && (
          <form
            action="/api/submissions/answers"
            method="post"
            className="mt-5 space-y-3 border border-stone-200 bg-white p-5"
          >
            <input type="hidden" name="question_id" value={question.id} />
            <label
              htmlFor="answer-content"
              className="block text-sm font-medium text-stone-700"
            >
              Add an answer
            </label>
            <textarea
              id="answer-content"
              name="content"
              required
              rows={5}
              className="w-full border border-stone-300 px-3 py-3 text-sm"
            />
            <button
              type="submit"
              className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Submit for approval
            </button>
          </form>
        )}
        {answers?.length ? (
          <div className="mt-4 divide-y divide-stone-200 border-y border-stone-200">
            {(answers ?? [])
              .filter((answer) => !answer.parent_answer_id)
              .map((answer) => (
                <div key={answer.id} className="py-4">
                  <p className="text-xs font-medium text-teal-800">
                    {answerAuthorNames.get(answer.author_id) || "Student"}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-stone-700">
                    {answer.content}
                  </p>
                  {user && (
                    <form
                      action="/api/submissions/answers"
                      method="post"
                      className="mt-3 flex gap-2"
                    >
                      <input
                        type="hidden"
                        name="question_id"
                        value={question.id}
                      />
                      <input
                        type="hidden"
                        name="parent_answer_id"
                        value={answer.id}
                      />
                      <input
                        name="content"
                        required
                        placeholder="Write a reply"
                        className="h-10 min-w-0 flex-1 border border-stone-300 px-3 text-sm"
                      />
                      <button
                        type="submit"
                        className="h-10 border border-teal-700 px-3 text-sm font-semibold text-teal-800"
                      >
                        Reply
                      </button>
                    </form>
                  )}
                  {(answers ?? [])
                    .filter((reply) => reply.parent_answer_id === answer.id)
                    .map((reply) => (
                      <div
                        key={reply.id}
                        className="ml-5 mt-3 border-l-2 border-stone-200 pl-4"
                      >
                        <p className="text-xs font-medium text-teal-800">
                          {answerAuthorNames.get(reply.author_id) || "Student"}
                        </p>
                        <p className="mt-1 text-sm leading-6 text-stone-700">
                          {reply.content}
                        </p>
                      </div>
                    ))}
                </div>
              ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-stone-500">
            No approved answers yet.
          </p>
        )}
      </section>
    </main>
  );
}
