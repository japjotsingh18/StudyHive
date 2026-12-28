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

type MatchPreferences = {
  course: string;
  topic: string;
  format: "any" | "campus" | "online";
  time: "any" | "afternoons" | "evenings" | "weekends";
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

function matchesPreferredTime(
  session: DemoSession,
  preference: MatchPreferences["time"],
) {
  if (preference === "any") return true;
  const startsAt =
    session.startsAt !== undefined ? new Date(session.startsAt) : undefined;
  const schedule = session.schedule.toLowerCase();
  const day = startsAt?.getDay();
  const hour = startsAt?.getHours();
  if (preference === "weekends") {
    return day !== undefined
      ? day === 0 || day === 6
      : /saturday|sunday/.test(schedule);
  }
  const afternoon =
    hour !== undefined
      ? hour >= 12 && hour < 18
      : /1:|2:|3:|4:|5:/.test(schedule);
  const evening =
    hour !== undefined ? hour >= 18 : /6:|7:|8:|9:/.test(schedule);
  return preference === "afternoons" ? afternoon : evening;
}

export default function DemoPage() {
  const [sessions, setSessions] = useState(sampleSessions);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const [joined, setJoined] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [planOpenFor, setPlanOpenFor] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [view, setView] = useState<"all" | "campus" | "online" | "joined">(
    "all",
  );
  const [sortOrder, setSortOrder] = useState<"soonest" | "course" | "location">(
    "course",
  );
  const [matchPreferences, setMatchPreferences] =
    useState<MatchPreferences | null>(null);
  const [matchOpen, setMatchOpen] = useState(false);
  const [matchDraft, setMatchDraft] = useState({ course: "", title: "" });

  const matchingSessions = matchPreferences
    ? sessions
        .filter((session) => {
          const online = session.location === "Online";
          return (
            (!matchPreferences.course ||
              session.course.toLowerCase() ===
                matchPreferences.course.toLowerCase()) &&
            (matchPreferences.format === "any" ||
              (matchPreferences.format === "online" && online) ||
              (matchPreferences.format === "campus" && !online)) &&
            matchesPreferredTime(session, matchPreferences.time)
          );
        })
        .map((session) => {
          const topic = matchPreferences.topic.toLowerCase();
          const searchable =
            `${session.title} ${session.description}`.toLowerCase();
          const topicWords = topic
            .split(/\s+/)
            .filter((word) => word.length > 2);
          const topicScore = topicWords.filter((word) =>
            searchable.includes(word),
          ).length;
          return { session, score: topicScore };
        })
        .sort((first, second) => second.score - first.score)
        .map(({ session }) => session)
    : [];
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
          (view === "joined" &&
            (joined.includes(session.id) || saved.includes(session.id))))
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
    setMatchDraft({ course: "", title: "" });
  }

  function findStudyMatch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setMatchPreferences({
      course: String(form.get("match-course") ?? ""),
      topic: String(form.get("match-topic") ?? "").trim(),
      format: String(
        form.get("match-format") ?? "any",
      ) as MatchPreferences["format"],
      time: String(form.get("match-time") ?? "any") as MatchPreferences["time"],
    });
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
                    defaultValue={
                      name === "course"
                        ? matchDraft.course
                        : name === "title"
                          ? matchDraft.title
                          : undefined
                    }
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
        <section className="overflow-hidden rounded-3xl border border-[#d9e2d7] bg-white shadow-sm">
          <button
            type="button"
            aria-expanded={matchOpen}
            aria-controls="study-match-panel"
            onClick={() => setMatchOpen((open) => !open)}
            className="flex min-h-24 w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-[#f4f7f1] sm:px-7"
          >
            <span className="min-w-0">
              <span className="mb-1 block text-xs font-bold tracking-[0.16em] text-[#286b58] uppercase">
                Try this feature
              </span>
              <span className="block text-xl font-bold tracking-tight text-[#172d27] sm:text-2xl">
                Find my study match
              </span>
              <span className="mt-1 block text-sm text-[#496358]">
                Tell us what you’re studying and see a group that fits.
              </span>
            </span>
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#e8efdf] text-xl font-medium text-[#24513d]"
            >
              {matchOpen ? "−" : "+"}
            </span>
          </button>
          {matchOpen && (
            <div
              id="study-match-panel"
              className="space-y-5 bg-[#172d27] p-5 text-[#fbf7ed] sm:p-7"
            >
              <p className="max-w-2xl leading-7 text-[#e1ebdd]">
                Choose a course, topic, and preferences. We’ll suggest a sample
                study group that fits.
              </p>
              <form
                onSubmit={findStudyMatch}
                className="grid gap-3 sm:grid-cols-2"
              >
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Course
                  <select
                    name="match-course"
                    className="min-h-12 rounded-xl border border-white/20 bg-white px-3 text-[#172d27]"
                  >
                    <option value="">Any course</option>
                    <option>CSE 310</option>
                    <option>CSE 412</option>
                    <option>CSE 475</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Study format
                  <select
                    name="match-format"
                    className="min-h-12 rounded-xl border border-white/20 bg-white px-3 text-[#172d27]"
                  >
                    <option value="any">Either</option>
                    <option value="campus">On campus</option>
                    <option value="online">Online</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  What are you working on?
                  <input
                    name="match-topic"
                    placeholder="e.g. graph traversal"
                    required
                    maxLength={80}
                    className="min-h-12 rounded-xl border border-white/20 bg-white px-3 text-[#172d27] placeholder:text-[#64746b]"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Best time
                  <select
                    name="match-time"
                    className="min-h-12 rounded-xl border border-white/20 bg-white px-3 text-[#172d27]"
                  >
                    <option value="any">Any time</option>
                    <option value="afternoons">Afternoons</option>
                    <option value="evenings">Evenings</option>
                    <option value="weekends">Weekends</option>
                  </select>
                </label>
                <button
                  type="submit"
                  className="min-h-12 rounded-xl bg-[#d7edaa] px-5 font-bold text-[#172d27] transition-colors hover:bg-[#c5df8e] sm:col-span-2"
                >
                  Find my match
                </button>
              </form>
            </div>
          )}
        </section>
        {matchOpen && matchPreferences && (
          <section
            aria-live="polite"
            aria-labelledby="match-results-title"
            className="space-y-4 rounded-2xl bg-[#e8efdf] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#496358]">
                  Your recommendations
                </p>
                <h3
                  id="match-results-title"
                  className="text-xl font-bold text-[#172d27]"
                >
                  {matchingSessions.length
                    ? "A group to get you started"
                    : "Start a group around your topic"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMatchPreferences(null)}
                className="min-h-10 rounded-full border border-[#9eae9d] px-4 text-sm font-semibold text-[#172d27] hover:bg-white"
              >
                Change preferences
              </button>
            </div>
            {matchingSessions.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {matchingSessions.slice(0, 2).map((session) => {
                  const isJoined = joined.includes(session.id);
                  const isSaved = saved.includes(session.id);
                  return (
                    <article
                      key={session.id}
                      className="flex flex-col gap-3 rounded-xl border border-[#d9e2d7] bg-white p-4 text-[#172d27]"
                    >
                      <p className="text-xs font-bold text-[#286b58]">
                        {session.course} ·{" "}
                        {session.location === "Online" ? "Online" : "On campus"}
                      </p>
                      <h4 className="text-lg font-bold">{session.title}</h4>
                      <p className="text-sm text-[#496358]">
                        {session.schedule} · {session.location}
                      </p>
                      <button
                        type="button"
                        aria-pressed={isSaved}
                        onClick={() =>
                          setSaved((current) =>
                            current.includes(session.id)
                              ? current.filter((id) => id !== session.id)
                              : [...current, session.id],
                          )
                        }
                        className="min-h-10 rounded-xl border border-[#b8c8b5] px-4 text-sm font-semibold text-[#24513d] hover:bg-[#f4f7f1]"
                      >
                        {isSaved
                          ? "Saved to My sessions ✓"
                          : "Save to My sessions"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setJoined((current) =>
                            current.includes(session.id)
                              ? current
                              : [...current, session.id],
                          )
                        }
                        className="mt-auto min-h-11 rounded-xl bg-[#24513d] px-4 font-semibold text-white hover:bg-[#193b2c]"
                      >
                        {isJoined
                          ? "Joined — see you there"
                          : "Join this group"}
                      </button>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm leading-6 text-[#496358]">
                No sample group matches every preference yet. Create one around
                your course and topic to get the conversation started.
              </p>
            )}
            {!matchingSessions.length && (
              <button
                type="button"
                onClick={() => {
                  setMatchDraft({
                    course: matchPreferences.course,
                    title: matchPreferences.topic,
                  });
                  setCreating(true);
                  setNotice("");
                }}
                className="min-h-11 rounded-xl bg-[#24513d] px-4 font-semibold text-white hover:bg-[#193b2c]"
              >
                Create a session for this topic
              </button>
            )}
          </section>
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
              ? "Save or join a demo session to see it here."
              : "No sessions match your search."}
          </p>
        )}
        <div className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleSessions.map(
            ({ id, course, title, description, schedule, location }) => {
              const isJoined = joined.includes(id);
              const isSaved = saved.includes(id);
              const planIsOpen = planOpenFor === id;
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
                    aria-pressed={isSaved}
                    onClick={() =>
                      setSaved((current) =>
                        current.includes(id)
                          ? current.filter((entry) => entry !== id)
                          : [...current, id],
                      )
                    }
                    className="min-h-11 rounded-xl border border-[#b8c8b5] px-4 font-semibold text-[#24513d] transition-colors hover:bg-[#f4f7f1]"
                  >
                    {isSaved ? "Saved to My sessions ✓" : "Save to My sessions"}
                  </button>
                  <button
                    type="button"
                    aria-expanded={planIsOpen}
                    onClick={() => setPlanOpenFor(planIsOpen ? null : id)}
                    className="min-h-11 rounded-xl border border-[#b8c8b5] px-4 font-semibold text-[#24513d] transition-colors hover:bg-[#f4f7f1]"
                  >
                    {planIsOpen ? "Hide study plan" : "Build a study plan"}
                  </button>
                  {planIsOpen && (
                    <section
                      aria-label={`Study plan for ${title}`}
                      className="space-y-3 rounded-xl bg-[#f0f3ed] p-4 text-sm text-[#172d27]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-bold">Your 40-minute plan</h4>
                        <span className="text-xs font-medium text-[#496358]">
                          Based on {title}
                        </span>
                      </div>
                      <ol className="space-y-2">
                        <li className="flex gap-2">
                          <span className="font-bold text-[#286b58]">
                            5 min
                          </span>
                          <span>
                            Set a goal: what do you want to understand about{" "}
                            {title.toLowerCase()}?
                          </span>
                        </li>
                        <li className="flex gap-2">
                          <span className="font-bold text-[#286b58]">
                            15 min
                          </span>
                          <span>
                            {description ||
                              `Review the key ideas for ${title.toLowerCase()}.`}
                          </span>
                        </li>
                        <li className="flex gap-2">
                          <span className="font-bold text-[#286b58]">
                            15 min
                          </span>
                          <span>
                            Work through a practice problem together and explain
                            each step aloud.
                          </span>
                        </li>
                        <li className="flex gap-2">
                          <span className="font-bold text-[#286b58]">
                            5 min
                          </span>
                          <span>
                            Write down one takeaway and the next question to
                            tackle.
                          </span>
                        </li>
                      </ol>
                    </section>
                  )}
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
