import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdministrator } from "@/lib/auth";
import { connection } from "next/server";
import {
  ShieldCheck,
  GraduationCap,
  Newspaper,
  Users,
  Settings,
} from "lucide-react";

export const instant = false;

export default async function DashboardPage() {
  await connection();
  await requireAdministrator();
  const supabase = createAdminClient();
  const [profiles, courses, questions, answers, articles, comments] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "STUDENT"),
      supabase.from("courses").select("id", { count: "exact", head: true }),
      supabase.from("questions").select("id", { count: "exact", head: true }),
      supabase
        .from("answers")
        .select("id", { count: "exact", head: true })
        .eq("status", "PENDING"),
      supabase.from("articles").select("id", { count: "exact", head: true }),
      supabase
        .from("comments")
        .select("id", { count: "exact", head: true })
        .eq("status", "PENDING"),
    ]);
  const pendingQuestions = await supabase
    .from("questions")
    .select("id", { count: "exact", head: true })
    .eq("status", "PENDING");
  const pendingArticles = await supabase
    .from("articles")
    .select("id", { count: "exact", head: true })
    .eq("status", "PENDING");

  const cards = [
    ["Students", profiles.count ?? 0],
    ["Courses", courses.count ?? 0],
    ["Questions", questions.count ?? 0],
    ["Articles", articles.count ?? 0],
    ["Pending questions", pendingQuestions.count ?? 0],
    ["Pending answers", answers.count ?? 0],
    ["Pending articles", pendingArticles.count ?? 0],
    ["Pending comments", comments.count ?? 0],
  ] as const;

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-stone-50 px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-semibold text-stone-950">
          Administrator dashboard
        </h1>
        <nav
          className="sticky top-16 z-30 mt-6 flex flex-wrap gap-2 border-b border-stone-200 bg-stone-50 py-3"
          aria-label="Dashboard sections"
        >
          {[
            {
              label: "Moderation",
              href: "/dashboard/moderation",
              icon: ShieldCheck,
            },
            {
              label: "Courses",
              href: "/dashboard/courses",
              icon: GraduationCap,
            },
            { label: "Articles", href: "/dashboard/articles", icon: Newspaper },
            { label: "Students", href: "/dashboard/students", icon: Users },
            { label: "Settings", href: "/dashboard/settings", icon: Settings },
          ].map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="inline-flex h-10 items-center gap-2 border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-700 hover:border-teal-700"
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {cards.map(([label, count]) => (
            <div key={label} className="border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">{label}</p>
              <p className="mt-2 text-3xl font-semibold text-stone-950">
                {count}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
