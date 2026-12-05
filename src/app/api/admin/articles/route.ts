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
      new URL("/dashboard/articles?error=invalid", request.url),
    );

  const supabase = createAdminClient();
  const now = new Date().toISOString();
  let articleImagePath: string | null = null;
  const articleImage = form.get("article_image");
  if (articleImage instanceof File && articleImage.size > 0) {
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(articleImage.type)
    ) {
      return NextResponse.redirect(
        new URL("/dashboard/articles?error=invalid_image", request.url),
      );
    }
    if (articleImage.size > 5 * 1024 * 1024) {
      return NextResponse.redirect(
        new URL("/dashboard/articles?error=image_too_large", request.url),
      );
    }
    articleImagePath = `article-images/${crypto.randomUUID()}-${articleImage.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const { error: imageError } = await supabase.storage
      .from("article-images")
      .upload(articleImagePath, articleImage, {
        contentType: articleImage.type,
        upsert: false,
      });
    if (imageError) {
      return NextResponse.redirect(
        new URL("/dashboard/articles?error=image_upload_failed", request.url),
      );
    }
  }

  const { data: created, error } = await supabase
    .from("articles")
    .insert({
      title,
      content,
      author_id: admin.id,
      status: "APPROVED",
      level_id: String(form.get("level_id") ?? "") || null,
      school_year_id: String(form.get("school_year_id") ?? "") || null,
      subject_id: String(form.get("subject_id") ?? "") || null,
      published_at: now,
    })
    .select("id")
    .single();

  if (!error && created && articleImagePath) {
    const { error: imageMetadataError } = await supabase
      .from("article_images")
      .insert({
        article_id: created.id,
        storage_path: articleImagePath,
        alt_text: title,
      });
    if (imageMetadataError) {
      await supabase.storage.from("article-images").remove([articleImagePath]);
    }
  } else if (error && articleImagePath) {
    await supabase.storage.from("article-images").remove([articleImagePath]);
  }

  return NextResponse.redirect(
    new URL(
      error
        ? "/dashboard/articles?error=create_failed"
        : "/dashboard/articles?success=1",
      request.url,
    ),
  );
}
