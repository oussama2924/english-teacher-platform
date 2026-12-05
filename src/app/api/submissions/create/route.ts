import { NextResponse } from "next/server";
import {
  requireUser,
  isAdministratorEmail,
  isAdministratorUser,
} from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const user = await requireUser();
  const form = await request.formData();
  const table = String(form.get("table") ?? "");
  const content = String(form.get("content") ?? "").trim();

  if (table !== "articles" || !content) {
    return NextResponse.json({ error: "Invalid article" }, { status: 400 });
  }

  const title = String(form.get("title") ?? "").trim();
  if (!title)
    return NextResponse.json({ error: "Title is required" }, { status: 400 });

  const supabase = await createClient();
  const immediateApproval =
    isAdministratorEmail(user.email) || (await isAdministratorUser(user.id));

  let articleImagePath: string | null = null;
  const articleImage = form.get("article_image");
  if (articleImage instanceof File && articleImage.size > 0) {
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(articleImage.type)
    ) {
      return NextResponse.json(
        { error: "Invalid image type" },
        { status: 400 },
      );
    }
    if (articleImage.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image exceeds 5 MB" },
        { status: 400 },
      );
    }
    articleImagePath = `${user.id}/${crypto.randomUUID()}-${articleImage.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const { error: uploadError } = await supabase.storage
      .from("article-images")
      .upload(articleImagePath, articleImage, {
        contentType: articleImage.type,
        upsert: false,
      });
    if (uploadError)
      return NextResponse.json(
        { error: "Image upload failed" },
        { status: 500 },
      );
  }

  const { data: created, error } = await supabase
    .from("articles")
    .insert({
      title,
      content,
      author_id: user.id,
      status: immediateApproval ? "APPROVED" : "PENDING",
      published_at: immediateApproval ? new Date().toISOString() : null,
      level_id: String(form.get("level_id") ?? "") || null,
      school_year_id: String(form.get("school_year_id") ?? "") || null,
      subject_id: String(form.get("subject_id") ?? "") || null,
    })
    .select("id")
    .single();

  if (!error && created && articleImagePath) {
    const { error: metadataError } = await supabase
      .from("article_images")
      .insert({
        article_id: created.id,
        storage_path: articleImagePath,
        alt_text: title,
      });
    if (metadataError) {
      await supabase.storage.from("article-images").remove([articleImagePath]);
    }
  }

  if (error) {
    if (articleImagePath) {
      await supabase.storage.from("article-images").remove([articleImagePath]);
    }
    return NextResponse.json(
      { error: "Article could not be submitted" },
      { status: 500 },
    );
  }
  return NextResponse.redirect(new URL("/submissions?success=1", request.url));
}
