"use client";

import Link from "next/link";
import { useState } from "react";

const sessions = [
  {
    id: "algorithms",
    course: "CSE 310",
    title: "Algorithms practice",
    description: "Walk through graph traversal and compare practice solutions.",
    schedule: "Monday · 4:00 PM",
    location: "Hayden Library",
  },
  {
    id: "databases",
    course: "CSE 412",
    title: "SQL study group",
    description: "Work through joins, indexes, and query plans together.",
    schedule: "Wednesday · 2:30 PM",
    location: "Noble Library",
  },
  {
    id: "machine-learning",
    course: "CSE 475",
    title: "Machine learning review",
    description: "Review model evaluation and explain common mistakes.",
    schedule: "Thursday · 5:00 PM",
    location: "Online",
  },
] as const;

export default function DemoPage() {
  const [joined, setJoined] = useState<string[]>([]);

  return (
    <main id="main-content" className="mx-auto max-w-6xl space-y-9 px-6 py-12">
      <header className="space-y-3">
        <Link href="/" className="font-semibold underline">
          StudyHive home
        </Link>
        <p className="font-medium text-[var(--color-accent)]">
          Demo · Sample data
        </p>
        <h1 className="text-4xl font-bold tracking-tight">
          Your study dashboard
        </h1>
        <p className="text-[var(--color-text-secondary)]">
          Browse sample ASU study sessions and try joining one. Your choices
          reset when you reload the page.
        </p>
      </header>
      <section aria-labelledby="sessions-title" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="sessions-title" className="text-2xl font-semibold">
            Upcoming sessions
          </h2>
          <p aria-live="polite" className="text-sm">
            {joined.length} demo {joined.length === 1 ? "session" : "sessions"}{" "}
            joined
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {sessions.map(
            ({ id, course, title, description, schedule, location }) => {
              const isJoined = joined.includes(id);
              return (
                <article
                  key={id}
                  className="flex flex-col gap-3 rounded-xl border p-5"
                >
                  <p className="text-sm font-semibold text-[var(--color-accent)]">
                    {course}
                  </p>
                  <h3 className="text-xl font-semibold">{title}</h3>
                  <p className="grow text-[var(--color-text-secondary)]">
                    {description}
                  </p>
                  <p className="text-sm font-medium">
                    {schedule} · {location}
                  </p>
                  <button
                    type="button"
                    className="min-h-11 rounded-[var(--radius-control)] border px-4 font-semibold hover:border-[var(--color-action-primary)]"
                    aria-label={`${isJoined ? "Leave" : "Join"} ${title} demo session`}
                    onClick={() =>
                      setJoined((current) =>
                        current.includes(id)
                          ? current.filter((entry) => entry !== id)
                          : [...current, id],
                      )
                    }
                  >
                    {isJoined ? "Leave demo session" : "Join demo session"}
                  </button>
                </article>
              );
            },
          )}
        </div>
      </section>
    </main>
  );
}
