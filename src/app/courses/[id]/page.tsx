import { connection } from "next/server";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const instant = false;

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();
  const { data: course, error } = await supabase
    .from("courses")
    .select(
      "id,title,description,content,cover_image_url,published_at,author_id",
    )
    .eq("id", id)
    .eq("published", true)
    .maybeSingle();

  if (error || !course) notFound();

  const { data: author } = await supabase
    .from("public_profiles")
    .select("id,display_name")
    .eq("id", course.author_id)
    .maybeSingle();

  const { data: attachments } = await supabase
    .from("course_attachments")
    .select("id,name,storage_path,mime_type,preview_pdf_path")
    .eq("course_id", id);

  const admin = createAdminClient();
  const cover = course.cover_image_url
    ? await admin.storage
        .from("course-images")
        .createSignedUrl(course.cover_image_url, 60 * 10)
    : null;
  const signedAttachments = await Promise.all(
    (attachments ?? []).map(async (attachment) => {
      const { data } = await admin.storage
        .from("course-materials")
        .createSignedUrl(attachment.storage_path, 60 * 10);

      const preview = attachment.preview_pdf_path
        ? await admin.storage
            .from("course-materials")
            .createSignedUrl(attachment.preview_pdf_path, 60 * 10)
        : null;

      return {
        ...attachment,
        downloadUrl: data?.signedUrl ?? null,
        previewUrl: preview?.data?.signedUrl ?? null,
      };
    }),
  );

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-4xl px-5 py-10 sm:px-8">
      {cover?.data?.signedUrl && (
        // Supabase private-bucket cover images are delivered through short-lived URLs.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover.data.signedUrl}
          alt=""
          className="mb-8 aspect-16/7 w-full object-cover border border-stone-200"
        />
      )}
      <p className="text-sm font-semibold text-teal-800">Published course</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight text-stone-950">
        {course.title}
      </h1>
      <p className="mt-2 text-sm text-stone-500">
        By {author?.display_name || "English Teacher"}
      </p>
      {course.description && (
        <p className="mt-4 text-lg leading-8 text-stone-600">
          {course.description}
        </p>
      )}
      <article
        className="mt-8 max-w-none text-stone-700 [&_h2]:mt-7 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_ol]:ml-5 [&_ol]:list-decimal [&_p]:mt-3 [&_p]:leading-7"
        dangerouslySetInnerHTML={{ __html: course.content }}
      />

      <section className="mt-12 border-t border-stone-200 pt-7">
        <h2 className="text-xl font-semibold text-stone-950">
          Educational files
        </h2>
        {signedAttachments.length ? (
          <div className="mt-4 divide-y divide-stone-200 border-y border-stone-200">
            {signedAttachments.map((attachment) => (
              <div
                key={attachment.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div>
                  <p className="font-medium text-stone-900">
                    {attachment.name}
                  </p>
                  <p className="text-xs text-stone-500">
                    {attachment.mime_type}
                  </p>
                </div>
                <div className="flex gap-2">
                  {attachment.previewUrl && (
                    <a
                      href={attachment.previewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-md border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700"
                    >
                      Preview
                    </a>
                  )}
                  {attachment.downloadUrl && (
                    <a
                      href={attachment.downloadUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-md bg-teal-700 px-3 py-2 text-sm font-semibold text-white"
                    >
                      Download
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-stone-500">
            No attachments are available.
          </p>
        )}
      </section>
    </main>
  );
}
