import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const user = await requireUser();
  const form = await request.formData();
  const table = String(form.get("table") ?? "");
  const id = String(form.get("id") ?? "");
  const articleId = String(form.get("article_id") ?? "");
  const content = String(form.get("content") ?? "").trim();

  if (!["articles", "comments"].includes(table) || !id || !content) {
    return NextResponse.json({ error: "Invalid submission" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: current, error: readError } = await supabase
    .from(table)
    .select("id,author_id,status,title,content")
    .eq("id", id)
    .eq("author_id", user.id)
    .maybeSingle();

  if (readError || !current) {
    return NextResponse.json(
      { error: "Submission not found" },
      { status: 404 },
    );
  }

  if (current.status === "APPROVED") {
    const title =
      table === "articles" ? String(form.get("title") ?? "").trim() : null;
    const payload = table === "articles" ? { title, content } : { content };
    if (table === "articles" && !title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const { error } = await supabase.from("content_revisions").insert({
      content_type: table === "articles" ? "ARTICLE" : "COMMENT",
      content_id: id,
      payload,
      status: "PENDING",
      author_id: user.id,
    });

    if (error)
      return NextResponse.json(
        { error: "Revision could not be submitted" },
        { status: 500 },
      );
  } else if (["PENDING", "REVISION_REQUESTED"].includes(current.status)) {
    const update: Record<string, string> = {
      content,
      status: "PENDING",
      feedback: "",
    };
    if (table === "articles") {
      const title = String(form.get("title") ?? "").trim();
      if (!title)
        return NextResponse.json(
          { error: "Title is required" },
          { status: 400 },
        );
      update.title = title;
    }

    const { error } = await supabase
      .from(table)
      .update(update)
      .eq("id", id)
      .eq("author_id", user.id);
    if (error)
      return NextResponse.json(
        { error: "Submission could not be updated" },
        { status: 500 },
      );
  } else {
    return NextResponse.json(
      { error: "Rejected submissions cannot be edited" },
      { status: 403 },
    );
  }

  if (table === "comments" && articleId) {
    return NextResponse.redirect(
      new URL(`/articles/${articleId}?revision=pending`, request.url),
    );
  }

  return NextResponse.redirect(new URL("/submissions?success=1", request.url));
}
