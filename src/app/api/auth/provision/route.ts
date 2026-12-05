import { NextResponse } from "next/server";
import { isAdministratorEmail, requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST() {
  let user;
  try {
    user = await requireUser();
  } catch {
    return NextResponse.json(
      { error: "Authentication required", code: "AUTH_REQUIRED" },
      { status: 401 },
    );
  }

  if (!user.email) {
    return NextResponse.json({ error: "Email required" }, { status: 400 });
  }

  let supabase;
  try {
    supabase = createAdminClient();
  } catch (error) {
    console.error("Admin client configuration failed", error);
    return NextResponse.json(
      { error: "Server configuration failed", code: "CONFIG" },
      { status: 500 },
    );
  }

  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      email: user.email,
      full_name: user.user_metadata.full_name ?? "",
      display_name: user.user_metadata.full_name ?? "Student",
      role: isAdministratorEmail(user.email) ? "ADMINISTRATOR" : "STUDENT",
    },
    { onConflict: "id" },
  );

  if (error) {
    console.error("Profile provisioning failed", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return NextResponse.json(
      {
        error: "Profile provisioning failed",
        code: error.code ?? "UNKNOWN",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    administrator: isAdministratorEmail(user.email),
  });
}
