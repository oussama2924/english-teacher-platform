import { NextResponse } from "next/server";
import {
  isAdministratorEmail,
  isAdministratorUser,
  requireUser,
} from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const user = await requireUser();
  const form = await request.formData();
  const questionId = String(form.get("question_id") ?? "");
  const parentAnswerId = String(form.get("parent_answer_id") ?? "") || null;
  const content = String(form.get("content") ?? "").trim();

  if (!questionId || !content) {
    return NextResponse.json(
      { error: "Answer content is required" },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const immediateApproval =
    isAdministratorEmail(user.email) || (await isAdministratorUser(user.id));
  const { error } = await supabase.from("answers").insert({
    question_id: questionId,
    parent_answer_id: parentAnswerId,
    content,
    author_id: user.id,
    status: immediateApproval ? "APPROVED" : "PENDING",
  });

  if (error)
    return NextResponse.json(
      { error: "Answer could not be submitted" },
      { status: 500 },
    );
  return NextResponse.redirect(
    new URL(`/questions/${questionId}?answer=pending`, request.url),
  );
}
