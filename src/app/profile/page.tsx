import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";

export const instant = false;

export default async function ProfilePage() {
  await connection();
  const user = await requireUser();
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name,display_name,email,educational_level_id,school_year_id")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-2xl px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-semibold text-stone-950">My profile</h1>
      <form
        action="/api/profile"
        method="post"
        className="mt-7 space-y-5 border border-stone-200 bg-white p-6"
      >
        <Field
          label="Full name"
          name="full_name"
          defaultValue={profile?.full_name ?? ""}
        />
        <Field
          label="Display name"
          name="display_name"
          defaultValue={profile?.display_name ?? ""}
        />
        <div>
          <label
            className="block text-sm font-medium text-stone-700"
            htmlFor="email"
          >
            Email
          </label>
          <input
            id="email"
            value={profile?.email ?? user.email ?? ""}
            readOnly
            className="mt-2 h-11 w-full border border-stone-300 bg-stone-50 px-3 text-sm text-stone-500"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-teal-700 px-5 py-3 text-sm font-semibold text-white"
        >
          Save profile
        </button>
      </form>
    </main>
  );
}

function Field({
  label,
  name,
  defaultValue,
}: {
  label: string;
  name: string;
  defaultValue: string;
}) {
  return (
    <div>
      <label
        className="block text-sm font-medium text-stone-700"
        htmlFor={name}
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        defaultValue={defaultValue}
        required
        className="mt-2 h-11 w-full border border-stone-300 px-3 text-sm"
      />
    </div>
  );
}
