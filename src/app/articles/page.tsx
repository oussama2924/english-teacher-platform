import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";

export const instant = false;

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{
    subject?: string;
    level?: string;
    year?: string;
    q?: string;
  }>;
}) {
  await connection();
  const { subject, level, year, q } = await searchParams;
  const supabase = await createClient();
  let query = supabase
    .from("articles")
    .select("id,title,content,published_at,author_id")
    .eq("status", "APPROVED")
    .order("published_at", { ascending: false })
    .limit(20);
  if (q) query = query.or(`title.ilike.%${q}%,content.ilike.%${q}%`);
  if (subject) query = query.eq("subject_id", subject);
  if (level) query = query.eq("level_id", level);
  if (year) query = query.eq("school_year_id", year);
  const [
    { data: articles, error },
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
    ...new Set((articles ?? []).map((item) => item.author_id).filter(Boolean)),
  ];
  const { data: authors } = await supabase
    .from("public_profiles")
    .select("id,display_name")
    .in("id", authorIds);
  const { data: leadImages } = await supabase
    .from("article_images")
    .select("article_id,storage_path,alt_text")
    .in(
      "article_id",
      (articles ?? []).map((article) => article.id),
    );
  const leadImagePaths = new Map(
    (leadImages ?? []).map((image) => [image.article_id, image]),
  );
  const admin = (await import("@/lib/supabase/admin")).createAdminClient;
  const signedLeadImages = await Promise.all(
    (articles ?? []).map(async (article) => {
      const image = leadImagePaths.get(article.id);
      if (!image) return { id: article.id, signedUrl: null };
      const { data } = await admin()
        .storage.from("article-images")
        .createSignedUrl(image.storage_path, 60 * 10);
      return {
        id: article.id,
        signedUrl: data?.signedUrl ?? null,
        altText: image.alt_text,
      };
    }),
  );
  const leadImageUrls = new Map(
    signedLeadImages.map((image) => [image.id, image]),
  );

  const authorNames = new Map(
    (authors ?? []).map((author) => [author.id, author.display_name]),
  );

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-5xl px-5 py-10 sm:px-8">
      <div className="flex items-end justify-between border-b border-stone-200 pb-6">
        <div>
          <p className="text-sm font-semibold text-teal-800">Education blog</p>
          <h1 className="mt-2 text-3xl font-semibold text-stone-950">
            Articles
          </h1>
        </div>
        <Link
          href="/articles/new"
          className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-3 text-sm font-semibold text-white"
        >
          <Plus size={17} />
          Write article
        </Link>
      </div>
      <form className="mt-5 flex flex-wrap items-center gap-2 border-y border-stone-200 py-3">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search articles"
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
          className="h-10 border border-stone-300 px-3 text-sm"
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
      {articles?.length ? (
        <div className="mt-7 grid gap-5 md:grid-cols-2">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/articles/${article.id}`}
              className="overflow-hidden border border-stone-200 bg-white hover:border-teal-700"
            >
              {leadImageUrls.get(article.id)?.signedUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={leadImageUrls.get(article.id)?.signedUrl ?? undefined}
                  alt={leadImageUrls.get(article.id)?.altText || article.title}
                  className="aspect-video w-full object-cover"
                />
              )}
              <div className="p-5">
                <h2 className="text-lg font-semibold text-stone-950">
                  {article.title}
                </h2>
                <p className="mt-2 text-xs font-medium text-teal-800">
                  By {authorNames.get(article.author_id) || "English Teacher"}
                </p>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-600">
                  {article.content.replace(/<[^>]*>/g, " ").trim()}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : error ? (
        <p
          role="alert"
          className="mt-8 border border-red-200 bg-red-50 px-5 py-5 text-sm text-red-800"
        >
          Articles could not be loaded: {error.message}
        </p>
      ) : (
        <p className="mt-8 border border-dashed border-stone-300 px-5 py-12 text-center text-sm text-stone-500">
          No approved articles yet.
        </p>
      )}
    </main>
  );
}
