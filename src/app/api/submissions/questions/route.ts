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
  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();

  if (!title || !description) {
    return NextResponse.json(
      { error: "Title and description are required" },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const immediateApproval =
    isAdministratorEmail(user.email) || (await isAdministratorUser(user.id));
  const { error } = await supabase.from("questions").insert({
    title,
    description,
    level_id: String(form.get("level_id") ?? "") || null,
    school_year_id: String(form.get("school_year_id") ?? "") || null,
    subject_id: String(form.get("subject_id") ?? "") || null,
    author_id: user.id,
    status: immediateApproval ? "APPROVED" : "PENDING",
  });

  if (error)
    return NextResponse.json(
      { error: "Question could not be submitted" },
      { status: 500 },
    );
  return NextResponse.redirect(new URL("/submissions?success=1", request.url));
}
