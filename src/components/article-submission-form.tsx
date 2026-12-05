"use client";

import { FormEvent, useState } from "react";
import { RichTextEditor } from "@/components/rich-text-editor";
import { Toast } from "@/components/toast";
import { ImagePlus } from "lucide-react";

export function ArticleSubmissionForm({
  levels,
  years,
  subjects,
}: {
  levels: { id: string; name: string }[];
  years: { id: string; name: string }[];
  subjects: { id: string; name: string }[];
}) {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setToast(null);

    const form = new FormData(event.currentTarget);
    const html = String(form.get("content") ?? "")
      .replace(/<[^>]*>/g, "")
      .trim();
    if (!html) {
      setToast({
        message: "Write some article content before submitting.",
        tone: "error",
      });
      setLoading(false);
      return;
    }

    const response = await fetch("/api/submissions/create", {
      method: "POST",
      body: form,
    });

    if (response.redirected) {
      setToast({
        message: "Article submitted for administrator approval.",
        tone: "success",
      });
      window.location.assign(response.url);
      return;
    }

    let message = "Article could not be submitted.";
    try {
      const result = await response.json();
      message = result.error || message;
    } catch {}
    setToast({ message, tone: "error" });
    setLoading(false);
  }

  return (
    <>
      <form
        onSubmit={submit}
        encType="multipart/form-data"
        className="mt-7 space-y-5 border border-stone-200 bg-white p-6"
      >
        <input type="hidden" name="table" value="articles" />
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-stone-700"
          >
            Title
          </label>
          <input
            id="title"
            name="title"
            required
            className="mt-2 h-11 w-full border border-stone-300 px-3 text-sm"
          />
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <select
            name="level_id"
            className="h-11 border border-stone-300 px-3 text-sm"
          >
            <option value="">No level</option>
            {levels.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            name="school_year_id"
            className="h-11 border border-stone-300 px-3 text-sm"
          >
            <option value="">No school year</option>
            {years.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            name="subject_id"
            className="h-11 border border-stone-300 px-3 text-sm"
          >
            <option value="">No subject</option>
            {subjects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="article_image"
            className="block text-sm font-medium text-stone-700"
          >
            Featured image
          </label>
          <label
            htmlFor="article_image"
            className="mt-2 flex h-20 cursor-pointer items-center justify-center gap-2 border border-dashed border-stone-300 bg-stone-50 text-sm font-medium text-stone-600 hover:border-teal-700 hover:text-teal-800"
          >
            <ImagePlus size={18} /> Choose image
          </label>
          <input
            id="article_image"
            name="article_image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-stone-700">
            Content
          </label>
          <RichTextEditor name="content" required />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-teal-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit for approval"}
        </button>
      </form>
      {toast && <Toast message={toast.message} tone={toast.tone} />}
    </>
  );
}
