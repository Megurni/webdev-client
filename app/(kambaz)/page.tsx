import Link from "next/link";
export default function ProjectHome() {
  return <main className="mx-auto max-w-4xl px-5 py-12 sm:px-10">
    <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-red-700">CS4550 · Section 01 · Final Project</p>
    <h1 className="mb-5 text-4xl font-bold sm:text-5xl">Kambaz Quizzes</h1>
    <p className="max-w-2xl text-lg leading-8 text-neutral-600">Create course quizzes, practice with a preview, and take assessments with saved answers and immediate scores.</p>
    <div className="my-8 flex flex-wrap gap-3"><Link className="rounded bg-red-600 px-5 py-3 text-white no-underline" href="/dashboard">Open Dashboard</Link><Link className="rounded border px-5 py-3 no-underline" href="/account/signup">Create Account</Link><Link className="rounded border px-5 py-3 no-underline" href="/account/signin">Sign In</Link></div>
    <div className="my-10 grid gap-5 sm:grid-cols-2"><section className="rounded border p-6"><h2 className="mb-3 text-xl font-semibold">For Faculty</h2><p>Create your course, write multiple choice, true/false and fill-in-the-blank questions, configure attempts and dates, then publish when ready.</p></section><section className="rounded border p-6"><h2 className="mb-3 text-xl font-semibold">For Students</h2><p>Enroll in a course from Dashboard, take published quizzes, and return to view your latest answers and score.</p></section></div>
    <footer className="border-t pt-5 text-sm text-neutral-600"><p>Built by Linhao Jin · CS4550 01</p><div className="mt-3 flex flex-wrap gap-5"><a className="text-red-700" href="https://github.com/Megurni/webdev-client/tree/codex/project-quizzes">Frontend Repository</a><a className="text-red-700" href="https://github.com/Megurni/webdev-server/tree/codex/project-quizzes">Backend Repository</a><Link href="/project-guide">User Guide & Design</Link></div></footer>
  </main>;
}
