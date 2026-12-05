import { NextResponse } from "next/server";
import { requireAdministrator } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  await requireAdministrator();
  const form = await request.formData();
  const supabase = createAdminClient();
  let photographUrl: string | null = null;
  const photograph = form.get("photograph");
  if (photograph instanceof File && photograph.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(photograph.type)) {
      return NextResponse.redirect(
        new URL("/dashboard/settings?error=invalid_image", request.url),
      );
    }
    if (photograph.size > 5 * 1024 * 1024) {
      return NextResponse.redirect(
        new URL("/dashboard/settings?error=image_too_large", request.url),
      );
    }
    photographUrl = `teacher-profile/${crypto.randomUUID()}-${photograph.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const { error: uploadError } = await supabase.storage
      .from("teacher-profile")
      .upload(photographUrl, photograph, {
        contentType: photograph.type,
        upsert: false,
      });
    if (uploadError) {
      return NextResponse.redirect(
        new URL("/dashboard/settings?error=upload_failed", request.url),
      );
    }
  }

  const update: Record<string, unknown> = {
    name: String(form.get("name") ?? "").trim() || "English Teacher",
    contact_email: String(form.get("contact_email") ?? "").trim() || null,
    biography: String(form.get("biography") ?? "").trim(),
    professional_description: String(
      form.get("professional_description") ?? "",
    ).trim(),
  };
  if (photographUrl) update.photograph_url = photographUrl;

  const { error } = await supabase
    .from("teacher_settings")
    .update(update)
    .eq("id", true);

  return NextResponse.redirect(
    new URL(
      error
        ? "/dashboard/settings?error=save_failed"
        : "/dashboard/settings?success=1",
      request.url,
    ),
  );
}
