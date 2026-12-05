import Link from "next/link";
import { ArrowRight, BookOpen, MessageCircle, Newspaper } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const instant = false;

export default async function HomePage() {
  await connection();
  const supabase = await createClient();
  const [
    { data: settings },
    { data: courses },
    { data: questions },
    { data: articles },
  ] = await Promise.all([
    supabase
      .from("teacher_settings")
      .select(
        "name, biography, professional_description, contact_email, photograph_url",
      )
      .maybeSingle(),
    supabase
      .from("courses")
      .select("id,title")
      .eq("published", true)
      .order("published_at", { ascending: false })
      .limit(3),
    supabase
      .from("questions")
      .select("id,title")
      .eq("status", "APPROVED")
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("articles")
      .select("id,title")
      .eq("status", "APPROVED")
      .order("published_at", { ascending: false })
      .limit(3),
  ]);

  let photographUrl: string | null = null;
  if (settings?.photograph_url) {
    const admin = createAdminClient();
    const { data } = await admin.storage
      .from("teacher-profile")
      .createSignedUrl(settings.photograph_url, 60 * 10);
    photographUrl = data?.signedUrl ?? null;
  }

  const sections = [
    {
      title: "Courses and Materials",
      description:
        "Structured lessons and downloadable resources for every school year.",
      href: "/courses",
      icon: BookOpen,
    },
    {
      title: "Questions and Answers",
      description:
        "Ask for help and learn through moderated community discussions.",
      href: "/questions",
      icon: MessageCircle,
    },
    {
      title: "Articles and Blog",
      description: "Read practical English lessons and student contributions.",
      href: "/articles",
      icon: Newspaper,
    },
  ];

  return (
    <main>
      <section className="border-b border-stone-200 bg-stone-50">
        <div className="mx-auto grid min-h-97.5 max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 md:grid-cols-[1.35fr_.65fr]">
          <div>
            <p className="text-sm font-semibold uppercase text-teal-800">
              English education for Algerian students
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-stone-950 sm:text-5xl">
              Learn English with clear lessons and guided practice.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-stone-600">
              {settings?.professional_description ||
                "A structured learning space for primary, middle, and high school English students."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/courses"
                className="rounded-md bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
              >
                Browse courses
              </Link>
              <Link
                href="/questions"
                className="rounded-md border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 hover:border-teal-700"
              >
                Ask a question
              </Link>
            </div>
          </div>
          <div className="aspect-4/5 max-h-97.5 w-full overflow-hidden border border-stone-200 bg-white">
            {photographUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photographUrl}
                alt={settings?.name || "English teacher"}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full place-items-center px-6 text-center text-sm text-stone-500">
                Teacher photograph will appear after website settings are
                configured.
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {sections.map(({ title, description, href, icon: Icon }) => (
            <Link
              key={title}
              href={href}
              className="border border-stone-200 bg-white p-6 transition-colors hover:border-teal-700"
            >
              <Icon className="text-teal-700" size={24} />
              <h2 className="mt-5 text-lg font-semibold text-stone-950">
                {title}
              </h2>
              <p className="mt-2 min-h-12 text-sm leading-6 text-stone-600">
                {description}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-teal-800">
                Explore <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
          <ContentColumn
            title="Latest courses"
            items={
              courses?.map((item) => ({
                id: item.id,
                title: item.title,
                href: `/courses/${item.id}`,
              })) ?? []
            }
          />
          <ContentColumn
            title="Latest questions"
            items={
              questions?.map((item) => ({
                id: item.id,
                title: item.title,
                href: `/questions/${item.id}`,
              })) ?? []
            }
          />
          <ContentColumn
            title="Latest articles"
            items={
              articles?.map((item) => ({
                id: item.id,
                title: item.title,
                href: `/articles/${item.id}`,
              })) ?? []
            }
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <h2 className="text-2xl font-semibold text-stone-950">
          About {settings?.name || "the teacher"}
        </h2>
        <p className="mt-3 max-w-3xl leading-7 text-stone-600">
          {settings?.biography ||
            "The teacher profile is ready to be configured from the administrator dashboard."}
        </p>
        {settings?.contact_email && (
          <a
            className="mt-5 inline-block text-sm font-semibold text-teal-800"
            href={`mailto:${settings.contact_email}`}
          >
            {settings.contact_email}
          </a>
        )}
      </section>
    </main>
  );
}

function ContentColumn({
  title,
  items,
}: {
  title: string;
  items: { id: string; title: string; href: string }[];
}) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-stone-950">{title}</h2>
      {items.length ? (
        <div className="mt-4 divide-y divide-stone-200 border-y border-stone-200">
          {items.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="block py-4 text-sm font-medium text-stone-700 hover:text-teal-800"
            >
              {item.title}
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-stone-500">No published content yet.</p>
      )}
    </div>
  );
}
