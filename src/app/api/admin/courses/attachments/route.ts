import { NextResponse } from "next/server";
import { requireAdministrator } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

const allowedMimeTypes = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export async function POST(request: Request) {
  await requireAdministrator();
  const form = await request.formData();
  const courseId = String(form.get("course_id") ?? "");
  const file = form.get("file");

  if (!courseId || !(file instanceof File)) {
    return NextResponse.redirect(
      new URL("/dashboard/courses?error=missing_file", request.url),
    );
  }

  if (!allowedMimeTypes.has(file.type)) {
    return NextResponse.redirect(
      new URL("/dashboard/courses?error=unsupported_file", request.url),
    );
  }

  const maxBytes =
    Math.max(1, Number(process.env.NEXT_PUBLIC_MAX_UPLOAD_MB ?? 25)) *
    1024 *
    1024;
  if (file.size > maxBytes) {
    return NextResponse.redirect(
      new URL("/dashboard/courses?error=file_too_large", request.url),
    );
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const storagePath = `${courseId}/${crypto.randomUUID()}-${safeName}`;
  const supabase = createAdminClient();
  const { error: uploadError } = await supabase.storage
    .from("course-materials")
    .upload(storagePath, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return NextResponse.redirect(
      new URL("/dashboard/courses?error=upload_failed", request.url),
    );
  }

  const { error: metadataError } = await supabase
    .from("course_attachments")
    .insert({
      course_id: courseId,
      name: file.name,
      storage_path: storagePath,
      mime_type: file.type,
      size_bytes: file.size,
    });

  if (metadataError) {
    await supabase.storage.from("course-materials").remove([storagePath]);
    return NextResponse.redirect(
      new URL("/dashboard/courses?error=metadata_failed", request.url),
    );
  }

  return NextResponse.redirect(
    new URL("/dashboard/courses?success=attachment", request.url),
  );
}
