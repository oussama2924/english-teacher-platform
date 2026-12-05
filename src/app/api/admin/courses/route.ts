import { NextResponse } from "next/server";
import { requireAdministrator } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const admin = await requireAdministrator();
  const form = await request.formData();
  const title = String(form.get("title") ?? "").trim();
  const content = String(form.get("content") ?? "").trim();
  if (!title || !content)
    return NextResponse.redirect(
      new URL("/dashboard/courses?error=invalid", request.url),
    );

  const supabase = createAdminClient();
  const published = String(form.get("published") ?? "false") === "true";
  let coverImagePath: string | null = null;
  const coverImage = form.get("cover_image");
  if (coverImage instanceof File && coverImage.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(coverImage.type)) {
      return NextResponse.redirect(
        new URL("/dashboard/courses?error=invalid_image", request.url),
      );
    }
    if (coverImage.size > 5 * 1024 * 1024) {
      return NextResponse.redirect(
        new URL("/dashboard/courses?error=image_too_large", request.url),
      );
    }
    const safeName = coverImage.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    coverImagePath = `course-images/${crypto.randomUUID()}-${safeName}`;
    const { error: uploadError } = await supabase.storage
      .from("course-images")
      .upload(coverImagePath, coverImage, {
        contentType: coverImage.type,
        upsert: false,
      });
    if (uploadError) {
      return NextResponse.redirect(
        new URL("/dashboard/courses?error=image_upload_failed", request.url),
      );
    }
  }
  const levelId = String(form.get("level_id") ?? "") || null;
  const subjectId = String(form.get("subject_id") ?? "") || null;
  const { error } = await supabase.from("courses").insert({
    title,
    content,
    description: String(form.get("description") ?? "").trim(),
    level_id: levelId,
    subject_id: subjectId,
    cover_image_url: coverImagePath,
    published,
    author_id: admin.id,
    published_at: published ? new Date().toISOString() : null,
  });

  if (error && coverImagePath) {
    await supabase.storage.from("course-images").remove([coverImagePath]);
  }

  return NextResponse.redirect(
    new URL(
      error
        ? "/dashboard/courses?error=create_failed"
        : "/dashboard/courses?success=1",
      request.url,
    ),
  );
}
