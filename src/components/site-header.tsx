"use client";

import Link from "next/link";
import { BookOpen, LayoutDashboard, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
export function SiteHeader() {
  const [signedIn, setSignedIn] = useState(false);
  const [administrator, setAdministrator] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((session) => {
        if (!active) return;
        setSignedIn(Boolean(session.signedIn));
        setAdministrator(Boolean(session.administrator));
      })
      .catch(() => {
        if (active) {
          setSignedIn(false);
          setAdministrator(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold text-stone-950"
        >
          <span className="grid size-9 place-items-center rounded-md bg-teal-700 text-white">
            <BookOpen size={19} />
          </span>
          English Learning
        </Link>
        <button
          type="button"
          className="grid size-9 place-items-center border border-stone-300 text-stone-700 md:hidden"
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        <nav
          className="hidden items-center gap-7 text-sm font-medium text-stone-600 md:flex"
          aria-label="Main navigation"
        >
          <Link href="/courses" className="hover:text-teal-800">
            Courses
          </Link>
          <Link href="/questions" className="hover:text-teal-800">
            Questions
          </Link>
          <Link href="/articles" className="hover:text-teal-800">
            Articles
          </Link>
          {signedIn ? (
            <>
              {administrator && (
                <Link
                  href="/dashboard"
                  className="inline-flex h-9 items-center gap-2 rounded-md bg-teal-700 px-3 text-sm font-semibold text-white hover:bg-teal-800"
                  aria-label="Open administrator dashboard"
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>
              )}
              <Link href="/submissions" className="hover:text-teal-800">
                My Submissions
              </Link>
              <Link href="/profile" className="hover:text-teal-800">
                Profile
              </Link>
              <form action="/auth/logout" method="post">
                <button
                  type="submit"
                  className="rounded-md border border-stone-300 px-4 py-2 text-stone-700 hover:border-teal-700"
                >
                  Logout
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-teal-700 px-4 py-2 text-white hover:bg-teal-800"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
      {mobileOpen && (
        <nav
          className="border-t border-stone-200 bg-white px-5 py-3 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            <Link
              href="/courses"
              onClick={() => setMobileOpen(false)}
              className="py-2 text-sm font-medium text-stone-700"
            >
              Courses
            </Link>
            <Link
              href="/questions"
              onClick={() => setMobileOpen(false)}
              className="py-2 text-sm font-medium text-stone-700"
            >
              Questions
            </Link>
            <Link
              href="/articles"
              onClick={() => setMobileOpen(false)}
              className="py-2 text-sm font-medium text-stone-700"
            >
              Articles
            </Link>
            {signedIn && (
              <>
                {administrator && (
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="py-2 text-sm font-semibold text-teal-800"
                  >
                    Dashboard
                  </Link>
                )}
                <Link
                  href="/submissions"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-sm font-medium text-stone-700"
                >
                  My Submissions
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-sm font-medium text-stone-700"
                >
                  Profile
                </Link>
                <form action="/auth/logout" method="post">
                  <button
                    type="submit"
                    className="py-2 text-sm font-medium text-stone-700"
                  >
                    Logout
                  </button>
                </form>
              </>
            )}
            {!signedIn && (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="mt-1 rounded-md bg-teal-700 px-4 py-2 text-center text-sm font-semibold text-white"
              >
                Login
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
