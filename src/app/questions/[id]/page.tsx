import { connection } from "next/server";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function QuestionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();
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
        {answers?.length ? (
          <div className="mt-4 divide-y divide-stone-200 border-y border-stone-200">
            {answers.map((answer) => (
              <div key={answer.id} className="py-4">
                <p className="text-xs font-medium text-teal-800">
                  {answerAuthorNames.get(answer.author_id) || "Student"}
                </p>
                <p className="mt-1 text-sm leading-6 text-stone-700">
                  {answer.content}
                </p>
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
