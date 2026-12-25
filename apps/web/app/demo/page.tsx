"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

type DemoSession = {
  id: string;
  course: string;
  title: string;
  description: string;
  schedule: string;
  location: string;
};

const sampleSessions: DemoSession[] = [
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
];

export default function DemoPage() {
  const [sessions, setSessions] = useState(sampleSessions);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const [joined, setJoined] = useState<string[]>([]);

  const [query, setQuery] = useState("");
  const [view, setView] = useState<"all" | "campus" | "online" | "joined">(
    "all",
  );
  const visibleSessions = sessions.filter((session) => {
    const matches = [
      session.course,
      session.title,
      session.location,
      session.description,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    const online = session.location === "Online";
    return (
      matches &&
      (view === "all" ||
        (view === "campus" && !online) ||
        (view === "online" && online) ||
        (view === "joined" && joined.includes(session.id)))
    );
  });

  function createSession(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "").trim();
    const course = read("course");
    const title = read("title");
    const date = new Date(read("schedule"));
    const location = read("location");
    if (!course || !title || !location || Number.isNaN(date.getTime())) {
      setNotice("Enter a course, topic, time, and location.");
      return;
    }
    const session = {
      id: crypto.randomUUID(),
      course,
      title,
      schedule: new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date),
      location: location.toLowerCase() === "online" ? "Online" : location,
      description: read("description"),
    };
    setSessions((current) => [session, ...current]);
    setJoined((current) => [...current, session.id]);
    setQuery("");
    setView("all");
    setNotice(`Created ${title} in the demo.`);
    setCreating(false);
  }

  return (
    <main
      id="main-content"
      className="mx-auto max-w-6xl space-y-8 px-5 py-8 sm:px-8"
    >
      <header className="space-y-4 rounded-3xl bg-[#172d27] px-6 py-9 text-[#fbf7ed] sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-4 text-sm font-semibold transition-colors hover:bg-white/10"
          >
            <span aria-hidden="true">←</span>
            Home
          </Link>
          <p className="rounded-full bg-[#e1efb9] px-3 py-1.5 text-xs font-semibold text-[#172d27]">
            Demo · Sample data
          </p>
        </div>
        <h1 className="text-4xl font-bold tracking-tight">
          Your study dashboard
        </h1>
        <p className="max-w-xl text-[#e1ebdd]">
          Browse sample ASU study sessions and try creating or joining one. Your
          choices reset when you reload the page.
        </p>
      </header>
      <section aria-labelledby="sessions-title" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="sessions-title" className="text-2xl font-semibold">
            Upcoming sessions
          </h2>
          <button
            type="button"
            aria-expanded={creating}
            onClick={() => {
              setCreating(!creating);
              setNotice("");
            }}
            className="min-h-11 rounded-full bg-[#24513d] px-5 text-sm font-semibold text-white hover:bg-[#193b2c]"
          >
            {creating ? "Cancel" : "+ Create session"}
          </button>
          <p aria-live="polite" className="text-sm">
            {joined.length} demo {joined.length === 1 ? "session" : "sessions"}{" "}
            joined
          </p>
        </div>
        {creating && (
          <form
            onSubmit={createSession}
            aria-labelledby="create-session-title"
            className="space-y-4 rounded-2xl border bg-white p-5 text-[#172d27] sm:p-6"
          >
            <h3 id="create-session-title" className="text-xl font-semibold">
              Create a demo session
            </h3>
            <p className="text-sm text-[#496358]">
              Your session is only visible in this demo and resets on refresh.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  name: "course",
                  label: "Course",
                  placeholder: "CSE 310",
                  maxLength: 24,
                },
                {
                  name: "title",
                  label: "Topic",
                  placeholder: "Graph traversal practice",
                  maxLength: 80,
                },
                {
                  name: "schedule",
                  label: "Date and time",
                  type: "datetime-local",
                },
                {
                  name: "location",
                  label: "Location",
                  placeholder: "Hayden Library or Online",
                  maxLength: 80,
                },
              ].map(({ name, label, placeholder, type, maxLength }) => (
                <label
                  key={name}
                  className="flex flex-col gap-1 text-sm font-semibold"
                >
                  {label}
                  <input
                    name={name}
                    type={type ?? "text"}
                    placeholder={placeholder}
                    maxLength={maxLength}
                    required
                    className="min-h-11 w-full rounded-xl border px-3 font-normal"
                  />
                </label>
              ))}
            </div>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Description (optional)
              <textarea
                name="description"
                rows={3}
                maxLength={240}
                className="rounded-xl border p-3 font-normal"
              />
            </label>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-[#24513d] px-5 font-semibold text-white hover:bg-[#193b2c]"
            >
              Create session
            </button>
          </form>
        )}
        {notice && (
          <p
            role="status"
            className="rounded-xl bg-[#e8efdf] p-3 text-sm text-[#172d27]"
          >
            {notice}
          </p>
        )}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <label className="flex w-full max-w-md flex-col gap-1 text-sm font-semibold">
            Find a session
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by course, topic, or location"
              className="min-h-11 rounded-xl border bg-white px-3 text-base font-normal text-[#172d27]"
            />
          </label>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter sessions"
          >
            {(
              [
                ["all", "All sessions"],
                ["campus", "On campus"],
                ["online", "Online"],
                ["joined", "My sessions"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={view === id}
                onClick={() => setView(id)}
                className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors ${view === id ? "bg-[#172d27] text-white" : "bg-white text-[#172d27] hover:bg-[#e8efdf]"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {visibleSessions.length === 0 && (
          <p
            className="rounded-2xl border bg-white p-6 text-[#496358]"
            role="status"
          >
            {view === "joined" && !query
              ? "Join a demo session to see it here."
              : "No sessions match your search."}
          </p>
        )}
        <div className="grid gap-4 md:grid-cols-3">
          {visibleSessions.map(
            ({ id, course, title, description, schedule, location }) => {
              const isJoined = joined.includes(id);
              return (
                <article
                  key={id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#d9e2d7] bg-white p-6 text-[#172d27] shadow-sm transition-shadow hover:shadow-md"
                >
                  <p className="self-start rounded-full bg-[#e8efdf] px-3 py-1 text-xs font-bold text-[#254d3b]">
                    {course}
                  </p>
                  <h3 className="text-xl font-semibold">{title}</h3>
                  <p className="grow text-[var(--color-text-secondary)]">
                    {description || "No description added."}
                  </p>
                  <p className="text-sm font-medium">
                    {schedule} · {location}
                  </p>
                  <button
                    type="button"
                    className={`min-h-11 rounded-xl border px-4 font-semibold transition-colors ${isJoined ? "bg-[#e8efdf] text-[#172d27] hover:bg-[#dbe8d0]" : "bg-[#24513d] text-white hover:bg-[#193b2c]"}`}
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
