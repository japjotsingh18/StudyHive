import Link from "next/link";

export default function Home() {
  return (
    <main
      className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-6 py-16"
      id="main-content"
    >
      <section aria-labelledby="page-title" className="space-y-5">
        <p className="text-sm font-medium text-[var(--color-accent)]">
          Study groups for ASU students
        </p>
        <h1
          className="text-4xl font-bold tracking-tight text-[var(--color-text-primary)]"
          id="page-title"
        >
          StudyHive
        </h1>
        <p className="max-w-2xl text-lg text-[var(--color-text-secondary)]">
          Find classmates studying the same courses and see how a study session
          comes together.
        </p>
        <Link
          className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] bg-[var(--color-action-primary)] px-5 py-2.5 font-semibold text-[var(--color-action-primary-text)]"
          href="/demo"
        >
          Explore Demo
        </Link>
      </section>
    </main>
  );
}
