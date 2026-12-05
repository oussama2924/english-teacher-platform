import { connection } from "next/server";
import { requireAdministrator } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const instant = false;

export default async function StudentsPage() {
  await connection();
  await requireAdministrator();
  const supabase = createAdminClient();
  const { data: students } = await supabase
    .from("profiles")
    .select("id,full_name,display_name,email,disabled,created_at")
    .eq("role", "STUDENT")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-stone-50 px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-semibold text-stone-950">Students</h1>
        <div className="mt-7 divide-y divide-stone-200 border-y border-stone-200 bg-white">
          {students?.length ? (
            students.map((student) => (
              <div
                key={student.id}
                className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-stone-900">
                    {student.display_name || student.full_name}
                  </p>
                  <p className="text-sm text-stone-500">{student.email}</p>
                </div>
                <span className="text-xs font-semibold text-stone-600">
                  {student.disabled ? "Disabled" : "Active"}
                </span>
              </div>
            ))
          ) : (
            <p className="px-5 py-8 text-sm text-stone-500">
              No registered students yet.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
