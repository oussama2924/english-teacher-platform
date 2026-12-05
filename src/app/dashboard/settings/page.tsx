import { connection } from "next/server";
import { requireAdministrator } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function SettingsPage() {
  await connection();
  await requireAdministrator();
  const supabase = await createClient();
  const { data: settings } = await supabase
    .from("teacher_settings")
    .select(
      "name,biography,professional_description,contact_email,social_links,photograph_url",
    )
    .eq("id", true)
    .maybeSingle();

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-stone-50 px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-semibold text-stone-950">
          Website settings
        </h1>
        <form
          action="/api/settings"
          method="post"
          encType="multipart/form-data"
          className="mt-7 space-y-5 border border-stone-200 bg-white p-6"
        >
          <Field
            label="Name"
            name="name"
            defaultValue={settings?.name ?? "English Teacher"}
          />
          <div>
            <label
              htmlFor="photograph"
              className="block text-sm font-medium text-stone-700"
            >
              Teacher photograph
            </label>
            <label
              htmlFor="photograph"
              className="mt-2 flex h-20 cursor-pointer items-center justify-center border border-dashed border-stone-300 bg-stone-50 text-sm font-semibold text-stone-600 hover:border-teal-700 hover:text-teal-800"
            >
              Choose photograph
            </label>
            <input
              id="photograph"
              name="photograph"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
            />
          </div>
          <Field
            label="Contact email"
            name="contact_email"
            defaultValue={settings?.contact_email ?? ""}
            type="email"
          />
          <TextArea
            label="Biography"
            name="biography"
            defaultValue={settings?.biography ?? ""}
          />
          <TextArea
            label="Professional description"
            name="professional_description"
            defaultValue={settings?.professional_description ?? ""}
          />
          <button
            className="rounded-md bg-teal-700 px-5 py-3 text-sm font-semibold text-white"
            type="submit"
          >
            Save settings
          </button>
        </form>
      </div>
    </main>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
}: {
  label: string;
  name: string;
  defaultValue: string;
  type?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-stone-700"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        className="mt-2 h-11 w-full border border-stone-300 px-3 text-sm"
      />
    </div>
  );
}

function TextArea({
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
        htmlFor={name}
        className="block text-sm font-medium text-stone-700"
      >
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        defaultValue={defaultValue}
        rows={5}
        className="mt-2 w-full border border-stone-300 px-3 py-3 text-sm"
      />
    </div>
  );
}
