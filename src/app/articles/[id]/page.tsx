import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { getSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const instant = false;

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();
  const user = await getSession();
  const [{ data: article, error }, { data: comments }] = await Promise.all([
    supabase
      .from("articles")
      .select("id,title,content,published_at,status,author_id")
      .eq("id", id)
      .eq("status", "APPROVED")
      .maybeSingle(),
    supabase
      .from("comments")
      .select("id,content,created_at,author_id")
      .eq("article_id", id)
      .eq("status", "APPROVED")
      .order("created_at", { ascending: true }),
  ]);

  if (error || !article) notFound();

  const { data: author } = await supabase
    .from("public_profiles")
    .select("id,display_name")
    .eq("id", article.author_id)
    .maybeSingle();

  const commentIds = [
    ...new Set((comments ?? []).map((item) => item.author_id).filter(Boolean)),
  ];
  const { data: commentAuthors } = await supabase
    .from("public_profiles")
    .select("id,display_name")
    .in("id", commentIds);
  const commentAuthorNames = new Map(
    (commentAuthors ?? []).map((item) => [item.id, item.display_name]),
  );

  const { data: images } = await supabase
    .from("article_images")
    .select("id,storage_path,alt_text")
    .eq("article_id", id);
  const admin = createAdminClient();
  const signedImages = await Promise.all(
    (images ?? []).map(async (image) => {
      const { data } = await admin.storage
        .from("article-images")
        .createSignedUrl(image.storage_path, 60 * 10);
      return { ...image, signedUrl: data?.signedUrl ?? null };
    }),
  );

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-3xl px-5 py-10 sm:px-8">
      <article>
        <p className="text-sm font-semibold text-teal-800">Article</p>
        <p className="mt-2 text-sm text-stone-500">
          By {author?.display_name || "English Teacher"}
        </p>
        <div className="mt-3 flex items-start justify-between gap-4">
          <h1 className="text-4xl font-semibold leading-tight text-stone-950">
            {article.title}
          </h1>
          {user?.id === article.author_id && (
            <Link
              href={`/submissions/articles/${article.id}`}
              className="grid size-10 shrink-0 place-items-center border border-stone-300 text-stone-600 hover:border-teal-700 hover:text-teal-800"
              aria-label="Edit article"
              title="Edit article"
            >
              <Pencil size={18} />
            </Link>
          )}
        </div>
        {signedImages[0]?.signedUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={signedImages[0].signedUrl}
            alt={signedImages[0].alt_text || article.title}
            className="mt-6 aspect-16/7 w-full object-cover border border-stone-200"
          />
        )}
        <div
          className="mt-8 max-w-none text-stone-700 [&_h2]:mt-7 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_ol]:ml-5 [&_ol]:list-decimal [&_p]:mt-3 [&_p]:leading-7"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />
      </article>

      <section className="mt-12 border-t border-stone-200 pt-7">
        <h2 className="text-xl font-semibold text-stone-950">Comments</h2>
        {user ? (
          <form
            action="/api/submissions/comments"
            method="post"
            className="mt-5 space-y-3 border border-stone-200 bg-white p-5"
          >
            <input type="hidden" name="article_id" value={article.id} />
            <label
              htmlFor="comment-content"
              className="block text-sm font-medium text-stone-700"
            >
              Add a comment
            </label>
            <textarea
              id="comment-content"
              name="content"
              required
              rows={4}
              className="w-full border border-stone-300 px-3 py-3 text-sm"
            />
            <button
              type="submit"
              className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Submit for approval
            </button>
          </form>
        ) : (
          <p className="mt-4 text-sm text-stone-600">
            Sign in to submit a comment.
          </p>
        )}
        {comments?.length ? (
          <div className="mt-4 divide-y divide-stone-200 border-y border-stone-200">
            {comments.map((comment) => (
              <div
                key={comment.id}
                className="flex items-start justify-between gap-4 py-4"
              >
                <div>
                  <p className="text-xs font-medium text-teal-800">
                    {commentAuthorNames.get(comment.author_id) || "Student"}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-stone-700">
                    {comment.content}
                  </p>
                </div>
                {user?.id === comment.author_id && (
                  <Link
                    href={`/submissions/comments/${comment.id}`}
                    className="grid size-9 shrink-0 place-items-center border border-stone-300 text-stone-600 hover:border-teal-700 hover:text-teal-800"
                    aria-label="Edit comment"
                    title="Edit comment"
                  >
                    <Pencil size={16} />
                  </Link>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-stone-500">
            No approved comments yet.
          </p>
        )}
      </section>
    </main>
  );
}
