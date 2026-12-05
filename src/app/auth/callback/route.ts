import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdministratorEmail } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (user?.email) {
        const admin = createAdminClient();
        await admin.from("profiles").upsert(
          {
            id: user.id,
            email: user.email,
            full_name: user.user_metadata.full_name ?? "",
            display_name: user.user_metadata.full_name ?? "Student",
            role: isAdministratorEmail(user.email)
              ? "ADMINISTRATOR"
              : "STUDENT",
          },
          { onConflict: "id" },
        );

        return NextResponse.redirect(
          `${origin}${isAdministratorEmail(user.email) ? "/dashboard" : next}`,
        );
      }
    }
  }

  return NextResponse.redirect(`${origin}/login?error=authentication_failed`);
}
