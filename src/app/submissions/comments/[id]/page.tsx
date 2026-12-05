import { notFound } from "next/navigation";
import { connection } from "next/server";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function EditCommentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const user = await requireUser();
  const { id } = await params;
  const supabase = await createClient();
  const { data: comment } = await supabase
    .from("comments")
    .select("id,article_id,content,status")
    .eq("id", id)
    .eq("author_id", user.id)
    .neq("status", "REJECTED")
    .maybeSingle();

  if (!comment) notFound();

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-2xl px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-semibold text-stone-950">Edit comment</h1>
      {comment.status === "APPROVED" && (
        <p className="mt-3 border-l-2 border-amber-500 px-3 py-2 text-sm text-amber-800">
          The current comment remains public until an administrator approves
          this revision.
        </p>
      )}
      <form
        action="/api/submissions"
        method="post"
        className="mt-7 space-y-5 border border-stone-200 bg-white p-6"
      >
        <input type="hidden" name="table" value="comments" />
        <input type="hidden" name="id" value={comment.id} />
        <input type="hidden" name="article_id" value={comment.article_id} />
        <div>
          <label
            htmlFor="content"
            className="block text-sm font-medium text-stone-700"
          >
            Comment
          </label>
          <textarea
            id="content"
            name="content"
            defaultValue={comment.content}
            required
            rows={6}
            className="mt-2 w-full border border-stone-300 px-3 py-3 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-teal-700 px-5 py-3 text-sm font-semibold text-white"
        >
          Submit revision
        </button>
      </form>
    </main>
  );
}
