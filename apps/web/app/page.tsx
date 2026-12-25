import Link from "next/link";

export default function Home() {
  return (
    <main
      id="main-content"
      className="min-h-screen bg-[#f6f3ea] px-5 py-7 text-[#172d27] sm:px-10"
    >
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 flex items-center justify-between">
          <span className="text-xl font-bold tracking-tight">StudyHive</span>
          <span className="text-sm font-medium text-[#435b4e]">
            ASU student showcase
          </span>
        </header>
        <section
          className="grid gap-10 rounded-3xl bg-[#172d27] px-6 py-12 text-[#fbf7ed] sm:px-12 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:py-20"
          aria-labelledby="page-title"
        >
          <div className="space-y-6">
            <h1
              id="page-title"
              className="max-w-xl text-5xl leading-[1.05] font-bold tracking-tight sm:text-6xl"
            >
              Find your study group.
            </h1>
            <p className="max-w-md text-lg text-[#e1ebdd]">
              Discover sessions by course, find a time that fits, and study with
              classmates.
            </p>
            <Link
              href="/demo"
              className="inline-flex min-h-12 items-center rounded-full bg-[#e1efb9] px-6 font-bold text-[#172d27] transition-colors hover:bg-white"
            >
              Explore Demo{" "}
              <span className="ml-3" aria-hidden="true">
                ↗
              </span>
            </Link>
          </div>
          <aside
            className="space-y-4 rounded-2xl bg-[#fbf7ed] p-6 text-[#172d27] sm:p-8"
            aria-label="Example study session"
          >
            <p className="text-sm font-semibold text-[#435b4e]">
              Sample session
            </p>
            <p className="text-2xl font-bold">Algorithms practice</p>
            <p>CSE 310 · Hayden Library</p>
            <p className="border-t pt-4 text-sm font-semibold">
              Monday · 4:00 PM
            </p>
          </aside>
        </section>
      </div>
    </main>
  );
}
