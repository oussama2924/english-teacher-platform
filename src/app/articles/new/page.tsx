import { connection } from "next/server";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ArticleSubmissionForm } from "@/components/article-submission-form";

export const instant = false;

export default async function NewArticlePage() {
  await connection();
  await requireUser();
  const supabase = await createClient();
  const [{ data: levels }, { data: years }, { data: subjects }] =
    await Promise.all([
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

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-3xl px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-semibold text-stone-950">Write article</h1>
      <p className="mt-2 text-sm text-stone-600">
        Student articles remain private until an administrator approves them.
      </p>
      <ArticleSubmissionForm
        levels={(levels ?? []) as { id: string; name: string }[]}
        years={(years ?? []) as { id: string; name: string }[]}
        subjects={(subjects ?? []) as { id: string; name: string }[]}
      />
    </main>
  );
}
