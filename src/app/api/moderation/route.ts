import { NextResponse } from "next/server";
import { requireAdministrator } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

const allowedTables = new Set(["questions", "answers", "articles", "comments"]);
const allowedStatuses = new Set(["APPROVED", "REJECTED", "REVISION_REQUESTED"]);

export async function POST(request: Request) {
  await requireAdministrator();
  const formData = await request.formData();
  const table = String(formData.get("table") ?? "");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const feedback = String(formData.get("feedback") ?? "").trim() || null;

  if (!allowedTables.has(table) || !allowedStatuses.has(status) || !id) {
    return NextResponse.redirect(
      new URL("/dashboard/moderation?error=invalid", request.url),
    );
  }

  const supabase = createAdminClient();
  const update: Record<string, unknown> = { status, feedback };
  if (status === "APPROVED" && table === "articles")
    update.published_at = new Date().toISOString();
  const { error } = await supabase.from(table).update(update).eq("id", id);

  return NextResponse.redirect(
    new URL(
      error
        ? "/dashboard/moderation?error=update_failed"
        : "/dashboard/moderation?success=1",
      request.url,
    ),
  );
}
