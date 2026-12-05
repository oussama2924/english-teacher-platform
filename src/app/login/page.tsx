"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const fullName = String(form.get("fullName") ?? "").trim();
    const supabase = createClient();

    if (mode === "signup") {
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: { full_name: fullName },
        },
      });
      if (authError) setError(authError.message);
      else
        setMessage(
          "Check your email and confirm your account before signing in.",
        );
    } else {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError) {
        setError(authError.message);
      } else {
        const provision = await fetch("/api/auth/provision", {
          method: "POST",
        });
        if (!provision.ok) {
          const text = await provision.text();
          let provisionError: { code?: string; error?: string } = {};
          if (text) {
            try {
              provisionError = JSON.parse(text);
            } catch {
              provisionError = { code: String(provision.status) };
            }
          }
          setError(
            provisionError.code
              ? `Profile setup failed (${provisionError.code}).`
              : "Signed in, but the profile could not be prepared.",
          );
        } else {
          const result = await provision.json();
          window.location.assign(result.administrator ? "/dashboard" : "/");
        }
      }
    }

    setLoading(false);
  }

  return (
    <main className="grid min-h-[calc(100vh-4rem)] place-items-center px-5 py-12">
      <section className="w-full max-w-md border border-stone-200 bg-white p-7 shadow-sm">
        <h1 className="text-2xl font-semibold text-stone-950">
          {mode === "signin" ? "Sign in" : "Create account"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          Use your email address to access the learning community.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === "signup" && (
            <div>
              <label
                htmlFor="fullName"
                className="block text-sm font-medium text-stone-700"
              >
                Full name
              </label>
              <input
                id="fullName"
                name="fullName"
                required
                minLength={2}
                className="mt-2 h-11 w-full border border-stone-300 px-3 text-sm"
              />
            </div>
          )}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-stone-700"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-2 h-11 w-full border border-stone-300 px-3 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-stone-700"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete={
                mode === "signin" ? "current-password" : "new-password"
              }
              className="mt-2 h-11 w-full border border-stone-300 px-3 text-sm"
            />
          </div>
          {error && (
            <p
              role="alert"
              className="border-l-2 border-red-600 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </p>
          )}
          {message && (
            <p
              role="status"
              className="border-l-2 border-teal-700 px-3 py-2 text-sm text-teal-800"
            >
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-teal-700 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : mode === "signin"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError("");
            setMessage("");
          }}
          className="mt-5 text-sm font-semibold text-teal-800 hover:text-teal-900"
        >
          {mode === "signin"
            ? "New student? Create an account"
            : "Already have an account? Sign in"}
        </button>
      </section>
    </main>
  );
}
