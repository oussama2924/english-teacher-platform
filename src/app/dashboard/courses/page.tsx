import { connection } from "next/server";
import { requireAdministrator } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RichTextEditor } from "@/components/rich-text-editor";
import { Toast } from "@/components/toast";

export const instant = false;

export default async function DashboardCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  await connection();
  await requireAdministrator();
  const params = await searchParams;
  const supabase = await createClient();
  const [{ data: courses }, { data: levels }, { data: subjects }] =
    await Promise.all([
      supabase
        .from("courses")
        .select("id,title,published,updated_at")
        .order("updated_at", { ascending: false })
        .limit(50),
      supabase
        .from("educational_levels")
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
    ? "Course or attachment saved successfully."
    : params.error
      ? "The upload or course could not be saved. Check the file and required fields."
      : "";

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-stone-50 px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-semibold text-stone-950">
          Course management
        </h1>
        <form
          action="/api/admin/courses"
          method="post"
          encType="multipart/form-data"
          className="mt-7 grid gap-4 border border-stone-200 bg-white p-6 md:grid-cols-2"
        >
          <div>
            <label className="block text-sm font-medium" htmlFor="title">
              Title
            </label>
            <input
              id="title"
              name="title"
              required
              className="mt-2 h-11 w-full border border-stone-300 px-3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="level_id">
              Educational level
            </label>
            <select
              id="level_id"
              name="level_id"
              className="mt-2 h-11 w-full border border-stone-300 px-3"
            >
              {levels?.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="subject_id">
              Subject
            </label>
            <select
              id="subject_id"
              name="subject_id"
              className="mt-2 h-11 w-full border border-stone-300 px-3"
            >
              {subjects?.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="published">
              Status
            </label>
            <select
              id="published"
              name="published"
              className="mt-2 h-11 w-full border border-stone-300 px-3"
            >
              <option value="true">Published immediately</option>
              <option value="false">Draft</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="cover_image">
              Cover image
            </label>
            <label
              htmlFor="cover_image"
              className="mt-2 flex h-16 cursor-pointer items-center justify-center border border-dashed border-stone-300 bg-stone-50 text-sm font-semibold text-stone-600 hover:border-teal-700 hover:text-teal-800"
            >
              Choose cover image
            </label>
            <input
              id="cover_image"
              name="cover_image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium" htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              className="mt-2 w-full border border-stone-300 px-3 py-3"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium" htmlFor="content">
              Course content
            </label>
            <RichTextEditor name="content" required />
          </div>
          <button
            type="submit"
            className="w-fit rounded-md bg-teal-700 px-5 py-3 text-sm font-semibold text-white"
          >
            Create course
          </button>
        </form>

        <form
          action="/api/admin/courses/attachments"
          method="post"
          encType="multipart/form-data"
          className="mt-6 flex flex-wrap items-end gap-3 border border-stone-200 bg-white p-5"
        >
          <div className="min-w-52 flex-1">
            <label
              htmlFor="attachment_course"
              className="block text-sm font-medium"
            >
              Course
            </label>
            <select
              id="attachment_course"
              name="course_id"
              required
              className="mt-2 h-11 w-full border border-stone-300 px-3"
            >
              {courses?.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-52 flex-1">
            <label htmlFor="file" className="block text-sm font-medium">
              Educational file
            </label>
            <label
              htmlFor="file"
              className="mt-2 flex h-11 cursor-pointer items-center justify-center border border-dashed border-stone-300 bg-stone-50 px-3 text-sm font-semibold text-stone-600 hover:border-teal-700 hover:text-teal-800"
            >
              Choose attachment
            </label>
            <input
              id="file"
              name="file"
              type="file"
              required
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.webp"
              className="sr-only"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-md border border-teal-700 bg-teal-50 px-4 text-sm font-semibold text-teal-800 hover:bg-teal-100"
          >
            Upload file
          </button>
        </form>

        <div className="mt-8 divide-y divide-stone-200 border-y border-stone-200 bg-white">
          {courses?.length ? (
            courses.map((course) => (
              <div
                key={course.id}
                className="flex items-center justify-between px-5 py-4"
              >
                <p className="font-medium text-stone-900">{course.title}</p>
                <span className="text-xs font-semibold text-stone-600">
                  {course.published ? "Published" : "Draft"}
                </span>
              </div>
            ))
          ) : (
            <p className="px-5 py-8 text-sm text-stone-500">No courses yet.</p>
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
