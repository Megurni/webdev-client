"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../account/AccountContext";
import * as client from "./client";
import { availability, formatDate } from "./format";
export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const { currentUser, loading } = useAccountContext();
  const faculty = ["FACULTY", "ADMIN"].includes(currentUser?.role ?? "");
  const [quizzes, setQuizzes] = useState<client.Quiz[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [sort, setSort] = useState("title");
  const [menu, setMenu] = useState<string | null>(null);
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    let active = true;
    client.findQuizzes(cid).then(rows => { if (active) { setQuizzes(rows); setError(""); } }).catch(e => { if (active) setError(client.errorMessage(e)); }).finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, [cid, loading, currentUser?._id]);
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true); setError("");
    try { await action(); setMenu(null); } catch (e) { setError(client.errorMessage(e)); } finally { setBusy(false); }
  };
  const publish = (quiz: client.Quiz) => run(async () => {
    const saved = await client.updateQuiz(cid, { _id: quiz._id, published: !quiz.published });
    setQuizzes(rows => rows.map(row => row._id === saved._id ? saved : row));
  });
  const ordered = [...quizzes].sort((a, b) => sort === "title" ? a.title.localeCompare(b.title) : (a[sort as "dueDate" | "availableDate"] || "9999").localeCompare(b[sort as "dueDate" | "availableDate"] || "9999"));
  return <section id="wd-quizzes" className="max-w-5xl">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold">Quizzes</h1>
      {faculty && <button disabled={busy} className="rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50" onClick={() => void run(async () => { const quiz = await client.createQuiz(cid); router.push(`/courses/${cid}/quizzes/${quiz._id}/edit`); })}>+ Quiz</button>}
    </div>
    {error && <p role="alert" className="mb-4 rounded border border-red-300 p-3 text-red-700">{error}</p>}
    {!loaded && <p role="status">Loading quizzes…</p>}
    {loaded && !error && <>
      <label className="mb-4 flex items-center gap-2">Sort by <select aria-label="Sort quizzes" className="rounded border p-2" value={sort} onChange={e => setSort(e.target.value)}><option value="title">Name</option><option value="dueDate">Due date</option><option value="availableDate">Available date</option></select></label>
      {!quizzes.length && <p className="rounded border border-dashed p-6 text-neutral-600">{faculty ? "No quizzes yet. Click + Quiz to add a quiz." : "No published quizzes are available for this course."}</p>}
      <ul className="divide-y rounded border border-neutral-300">{ordered.map(quiz => <li key={quiz._id} className="flex items-start gap-3 p-4">
        {faculty ? <button disabled={busy} onClick={() => void publish(quiz)} aria-label={`${quiz.published ? "Unpublish" : "Publish"} ${quiz.title}`} className="p-2">{quiz.published ? "✅" : "🚫"}</button> : <span className="p-2">✅</span>}
        <div className="min-w-0 flex-1"><Link className="break-words font-semibold text-red-700" href={`/courses/${cid}/quizzes/${quiz._id}`}>{quiz.title}</Link><p className="mt-1 text-sm text-neutral-600">{availability(quiz)} · Due {formatDate(quiz.dueDate)} · {quiz.points} pts · {quiz.questionCount} questions{!faculty && quiz.lastScore != null && ` · Score: ${quiz.lastScore}/${quiz.points}`}</p></div>
        {faculty && <div className="relative"><button aria-label={`Options for ${quiz.title}`} aria-expanded={menu === quiz._id} disabled={busy} className="rounded border px-3 py-2" onClick={() => setMenu(menu === quiz._id ? null : quiz._id)}>⋮</button>
          {menu === quiz._id && <div className="absolute right-0 z-10 min-w-40 rounded border bg-white p-2 shadow-lg"><Link className="block rounded px-3 py-2 hover:bg-neutral-100" href={`/courses/${cid}/quizzes/${quiz._id}`}>Edit</Link><button className="block w-full px-3 py-2 text-left hover:bg-neutral-100" onClick={() => void publish(quiz)}>{quiz.published ? "Unpublish" : "Publish"}</button><label className="block px-3 py-2">Sort <select aria-label="Sort from quiz menu" value={sort} onChange={e => { setSort(e.target.value); setMenu(null); }}><option value="title">Name</option><option value="dueDate">Due date</option><option value="availableDate">Available date</option></select></label><button className="block w-full px-3 py-2 text-left text-red-700 hover:bg-neutral-100" onClick={() => void run(async () => { await client.deleteQuiz(cid, quiz._id); setQuizzes(rows => rows.filter(row => row._id !== quiz._id)); })}>Delete</button></div>}
        </div>}
      </li>)}</ul>
    </>}
  </section>;
}
