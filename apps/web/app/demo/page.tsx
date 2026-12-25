"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

type DemoSession = {
  id: string;
  course: string;
  title: string;
  description: string;
  schedule: string;
  startsAt?: number;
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

const weekdayIndex: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

function getStartTime(session: DemoSession) {
  if (session.startsAt !== undefined) return session.startsAt;

  const match = session.schedule.match(
    /^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday) · (\d{1,2}):(\d{2}) (AM|PM)$/,
  );
  if (!match) return Number.MAX_SAFE_INTEGER;

  const [, weekday, rawHour, rawMinute, period] = match;
  if (!weekday || !rawHour || !rawMinute || !period) {
    return Number.MAX_SAFE_INTEGER;
  }
  const weekdayNumber = weekdayIndex[weekday];
  if (weekdayNumber === undefined) return Number.MAX_SAFE_INTEGER;
  const hour = (Number(rawHour) % 12) + (period === "PM" ? 12 : 0);
  const start = new Date();
  const daysUntil = (weekdayNumber - start.getDay() + 7) % 7;
  start.setDate(start.getDate() + daysUntil);
  start.setHours(hour, Number(rawMinute), 0, 0);
  if (start.getTime() <= Date.now()) start.setDate(start.getDate() + 7);
  return start.getTime();
}

export default function DemoPage() {
  const [sessions, setSessions] = useState(sampleSessions);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const [joined, setJoined] = useState<string[]>([]);

  const [query, setQuery] = useState("");
  const [view, setView] = useState<"all" | "campus" | "online" | "joined">(
    "all",
  );
  const [sortOrder, setSortOrder] = useState<"soonest" | "course" | "location">(
    "course",
  );
  const visibleSessions = sessions
    .filter((session) => {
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
    })
    .sort((first, second) => {
      if (sortOrder === "course")
        return first.course.localeCompare(second.course);
      if (sortOrder === "location") {
        const firstOnline = first.location === "Online";
        const secondOnline = second.location === "Online";
        return (
          Number(firstOnline) - Number(secondOnline) ||
          first.location.localeCompare(second.location)
        );
      }
      return getStartTime(first) - getStartTime(second);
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
      startsAt: date.getTime(),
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
      className="mx-auto w-full max-w-7xl space-y-8 px-4 py-6 sm:px-8 sm:py-10 lg:px-10"
    >
      <header className="space-y-5 rounded-3xl bg-[#172d27] px-5 py-7 text-[#fbf7ed] sm:px-8 sm:py-9 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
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
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
          Your study dashboard
        </h1>
        <p className="max-w-2xl text-base leading-7 text-[#e1ebdd] sm:text-lg">
          Browse sample ASU study sessions and try creating or joining one. Your
          choices reset when you reload the page.
        </p>
      </header>
      <section aria-labelledby="sessions-title" className="space-y-6">
        <div className="flex flex-col items-stretch gap-4 border-b border-[#d9e2d7] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <h2
              id="sessions-title"
              className="text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              Upcoming sessions
            </h2>
            <p
              aria-live="polite"
              className="rounded-full bg-[#e8efdf] px-3 py-1.5 text-sm font-medium text-[#254d3b]"
            >
              {joined.length} joined
            </p>
          </div>
          <button
            type="button"
            aria-expanded={creating}
            onClick={() => {
              setCreating(!creating);
              setNotice("");
            }}
            className="min-h-12 w-full shrink-0 rounded-full bg-[#24513d] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#193b2c] sm:w-auto"
          >
            {creating ? "Cancel" : "+ Create session"}
          </button>
        </div>
        {creating && (
          <form
            onSubmit={createSession}
            aria-labelledby="create-session-title"
            className="mx-auto w-full max-w-4xl space-y-5 rounded-2xl border border-[#d9e2d7] bg-white p-5 text-[#172d27] shadow-sm sm:p-7"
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
              className="min-h-12 w-full rounded-xl bg-[#24513d] px-5 font-semibold text-white hover:bg-[#193b2c] sm:w-auto"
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
        <div className="flex flex-col gap-4 rounded-2xl bg-[#f0f3ed] p-4 sm:p-5 xl:flex-row xl:items-end xl:justify-between">
          <label className="flex w-full min-w-0 flex-col gap-1.5 text-sm font-semibold xl:max-w-sm">
            Find a session
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by course, topic, or location"
              className="min-h-12 w-full rounded-xl border bg-white px-4 text-base font-normal text-[#172d27]"
            />
          </label>
          <label className="flex w-full min-w-0 flex-col gap-1.5 text-sm font-semibold xl:max-w-56">
            Sort by
            <select
              value={sortOrder}
              onChange={(event) =>
                setSortOrder(event.target.value as typeof sortOrder)
              }
              className="min-h-12 w-full rounded-xl border bg-white px-4 text-base font-normal text-[#172d27]"
            >
              <option value="soonest">Soonest</option>
              <option value="course">Course (A–Z)</option>
              <option value="location">Campus then online</option>
            </select>
          </label>
          <div
            className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap"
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
                className={`min-h-12 w-full rounded-xl border px-3 text-sm font-semibold transition-colors sm:w-auto sm:rounded-full sm:px-4 ${view === id ? "border-[#172d27] bg-[#172d27] text-white" : "bg-white text-[#172d27] hover:bg-[#e8efdf]"}`}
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
        <div className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleSessions.map(
            ({ id, course, title, description, schedule, location }) => {
              const isJoined = joined.includes(id);
              return (
                <article
                  key={id}
                  className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[#d9e2d7] bg-white p-5 text-[#172d27] shadow-sm transition-shadow hover:shadow-md sm:p-6"
                >
                  <p className="self-start rounded-full bg-[#e8efdf] px-3 py-1 text-xs font-bold text-[#254d3b]">
                    {course}
                  </p>
                  <h3 className="text-xl leading-snug font-semibold break-words">
                    {title}
                  </h3>
                  <p className="grow leading-6 break-words text-[var(--color-text-secondary)]">
                    {description || "No description added."}
                  </p>
                  <p className="text-sm leading-6 font-medium break-words">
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
