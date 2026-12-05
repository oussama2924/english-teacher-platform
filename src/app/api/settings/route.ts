import { NextResponse } from "next/server";
import { requireAdministrator } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  await requireAdministrator();
  const form = await request.formData();
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("teacher_settings")
    .update({
      name: String(form.get("name") ?? "").trim() || "English Teacher",
      contact_email: String(form.get("contact_email") ?? "").trim() || null,
      biography: String(form.get("biography") ?? "").trim(),
      professional_description: String(
        form.get("professional_description") ?? "",
      ).trim(),
    })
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
