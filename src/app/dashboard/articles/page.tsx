import { connection } from "next/server";
import { requireAdministrator } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RichTextEditor } from "@/components/rich-text-editor";
import { Toast } from "@/components/toast";

export const instant = false;

export default async function DashboardArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  await connection();
  await requireAdministrator();
  const params = await searchParams;
  const supabase = await createClient();
  const [
    { data: articles },
    { data: levels },
    { data: years },
    { data: subjects },
  ] = await Promise.all([
    supabase
      .from("articles")
      .select("id,title,status,published_at,updated_at")
      .order("updated_at", { ascending: false })
      .limit(50),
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

  const toastMessage = params.success
    ? "Article published successfully."
    : params.error === "invalid_image"
      ? "Choose a valid JPEG, PNG, or WebP image."
      : params.error === "image_too_large"
        ? "The article image exceeds 5 MB."
        : params.error
          ? "Article could not be saved. Check the fields and try again."
          : "";

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-stone-50 px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-semibold text-stone-950">
          Article management
        </h1>
        <form
          action="/api/admin/articles"
          method="post"
          encType="multipart/form-data"
          className="mt-7 space-y-4 border border-stone-200 bg-white p-6"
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
          <div className="grid gap-4 md:grid-cols-3">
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
          <div>
            <label
              htmlFor="article_image"
              className="block text-sm font-medium text-stone-700"
            >
              Article image
            </label>
            <label
              htmlFor="article_image"
              className="mt-2 flex h-16 cursor-pointer items-center justify-center border border-dashed border-stone-300 bg-stone-50 text-sm font-semibold text-stone-600 hover:border-teal-700 hover:text-teal-800"
            >
              Choose article image
            </label>
            <input
              id="article_image"
              name="article_image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
            />
          </div>
          <div>
            <label
              htmlFor="content"
              className="block text-sm font-medium text-stone-700"
            >
              Content
            </label>
            <RichTextEditor name="content" required />
          </div>
          <button
            type="submit"
            className="rounded-md bg-teal-700 px-5 py-3 text-sm font-semibold text-white"
          >
            Publish article
          </button>
        </form>
        <div className="mt-8 divide-y divide-stone-200 border-y border-stone-200 bg-white">
          {articles?.length ? (
            articles.map((article) => (
              <div
                key={article.id}
                className="flex items-center justify-between px-5 py-4"
              >
                <p className="font-medium text-stone-900">{article.title}</p>
                <span className="text-xs font-semibold text-stone-600">
                  {article.status}
                </span>
              </div>
            ))
          ) : (
            <p className="px-5 py-8 text-sm text-stone-500">No articles yet.</p>
          )}
        </div>
      </div>
      {toastMessage && (
        <Toast
          message={toastMessage}
          tone={params.success ? "success" : "error"}
        />
      )}
    </main>
  );
}
