import { createClient } from "@/lib/supabase/server";

export async function getSession() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user;
}

export function isAdministratorEmail(email?: string) {
  if (!email) return false;
  const allowlist = (process.env.ADMIN_EMAIL_ALLOWLIST ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return allowlist.includes(email.toLowerCase());
}

export async function requireUser() {
  const user = await getSession();
  if (!user) throw new Error("Authentication required");
  return user;
}

export async function isAdministratorUser(userId: string) {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();
  return profile?.role === "ADMINISTRATOR";
}

export async function requireAdministrator() {
  const user = await requireUser();
  if (!isAdministratorEmail(user.email)) {
    throw new Error("Administrator access required");
  }
  return user;
}
