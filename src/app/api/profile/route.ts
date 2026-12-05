import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const user = await requireUser();
  const formData = await request.formData();
  const fullName = String(formData.get("full_name") ?? "").trim();
  const displayName = String(formData.get("display_name") ?? "").trim();
  if (!fullName || !displayName)
    return NextResponse.redirect(
      new URL("/profile?error=invalid", request.url),
    );

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, display_name: displayName })
    .eq("id", user.id);
  return NextResponse.redirect(
    new URL(
      error ? "/profile?error=save_failed" : "/profile?success=1",
      request.url,
    ),
  );
}
