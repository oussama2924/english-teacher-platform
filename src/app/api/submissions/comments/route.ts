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
  const articleId = String(form.get("article_id") ?? "");
  const content = String(form.get("content") ?? "").trim();

  if (!articleId || !content) {
    return NextResponse.json({ error: "Comment is required" }, { status: 400 });
  }

  const supabase = await createClient();
  const immediateApproval =
    isAdministratorEmail(user.email) || (await isAdministratorUser(user.id));
  const { error } = await supabase.from("comments").insert({
    article_id: articleId,
    content,
    author_id: user.id,
    status: immediateApproval ? "APPROVED" : "PENDING",
  });

  if (error)
    return NextResponse.json(
      { error: "Comment could not be submitted" },
      { status: 500 },
    );
  return NextResponse.redirect(
    new URL(`/articles/${articleId}?comment=pending`, request.url),
  );
}
