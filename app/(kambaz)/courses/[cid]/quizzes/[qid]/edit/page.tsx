"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import * as client from "../../client";
import RichText from "../../RichText";
import { dateInput } from "../../format";
const field = "mt-1 block w-full rounded border border-neutral-300 px-3 py-2";
export default function QuizEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser, loading } = useAccountContext();
  const faculty = ["FACULTY", "ADMIN"].includes(currentUser?.role ?? "");
  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  useEffect(() => {
    if (loading || !faculty) return;
    let active = true;
    client.findQuiz(cid, qid).then(row => { if (active) setQuiz(row); }).catch(e => { if (active) setError(client.errorMessage(e)); });
    return () => { active = false; };
  }, [cid, qid, faculty, loading]);
  const set = (key: keyof client.Quiz, value: string | number | boolean) => setQuiz(row => row ? { ...row, [key]: value } : row);
  const save = async (publish: boolean) => {
    if (!quiz) return;
    if (!quiz.title.trim()) { setError("Enter a quiz title."); return; }
    if (quiz.availableDate && quiz.untilDate && quiz.availableDate > quiz.untilDate) { setError("Until must be after the available date."); return; }
    setSaving(true); setError("");
    try {
      await client.updateQuiz(cid, { ...quiz, title: quiz.title.trim(), published: publish || quiz.published });
      router.push(publish ? `/courses/${cid}/quizzes` : `/courses/${cid}/quizzes/${qid}`);
    } catch (e) { setError(client.errorMessage(e)); setSaving(false); }
  };
  if (!loading && !faculty) return <p role="alert">Only faculty can edit quizzes. <Link className="text-red-700" href={`/courses/${cid}/quizzes`}>Back to quizzes</Link></p>;
  return <section className="max-w-3xl">
    <Link className="text-red-700" href={`/courses/${cid}/quizzes`}>← Quizzes</Link>
    <h1 className="my-5 text-2xl font-semibold">Edit Quiz</h1>
    {error && <p role="alert" className="mb-4 rounded border border-red-300 p-3 text-red-700">{error}</p>}
    {!quiz && !error && <p role="status">Loading quiz…</p>}
    <nav className="mb-5 flex gap-4 border-b pb-3" aria-label="Quiz editor tabs"><span className="font-bold text-red-700">Details</span><Link href={`/courses/${cid}/quizzes/${qid}/edit/questions`}>Questions</Link></nav>
    {quiz && <form onSubmit={e => { e.preventDefault(); void save(false); }}>
      <fieldset disabled={saving} className="space-y-5 disabled:opacity-60">
        <label className="block font-medium">Title<input required value={quiz.title} onChange={e => set("title", e.target.value)} className={field} /></label>
        <div><label htmlFor="quiz-description" className="mb-1 block font-medium">Description</label><RichText value={quiz.description} onChange={value => set("description", value)} /></div>
        <p>Points: <strong>{quiz.points}</strong></p>
        {([
          ["quizType", "Quiz Type", ["Graded Quiz", "Practice Quiz", "Graded Survey", "Ungraded Survey"]],
          ["assignmentGroup", "Assignment Group", ["Quizzes", "Exams", "Assignments", "Project"]],
        ] as [keyof client.Quiz, string, string[]][]).map(([key, label, options]) => <label className="block" key={key}>{label}<select className={field} value={String(quiz[key])} onChange={e => set(key, e.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</select></label>)}
        {([
          ["shuffleAnswers", "Shuffle Answers"], ["multipleAttempts", "Multiple Attempts"],
          ["showCorrectAnswers", "Show Correct Answers"], ["oneQuestionAtATime", "One Question at a Time"],
          ["webcamRequired", "Webcam Required"], ["lockQuestionsAfterAnswering", "Lock Questions After Answering"],
        ] as [keyof client.Quiz, string][]).map(([key, label]) => <label key={key} className="flex items-center gap-2"><input type="checkbox" checked={Boolean(quiz[key])} onChange={e => set(key, e.target.checked)} />{label}</label>)}
        <label className="block">Time Limit (minutes)<input className={field} type="number" required min={1} value={quiz.timeLimit} onChange={e => set("timeLimit", Number(e.target.value))} /></label>
        {quiz.multipleAttempts && <label className="block">How Many Attempts<input className={field} type="number" required min={1} step={1} value={quiz.attemptsAllowed} onChange={e => set("attemptsAllowed", Number(e.target.value))} /></label>}
        <label className="block">Access Code<input className={field} value={quiz.accessCode ?? ""} onChange={e => set("accessCode", e.target.value)} autoComplete="off" /></label>
        <div className="grid gap-4 sm:grid-cols-2">{([
          ["dueDate", "Due"], ["availableDate", "Available"], ["untilDate", "Until"],
          ...(quiz.showCorrectAnswers ? [["correctAnswersAt", "Show Correct Answers After"]] : []),
        ] as [keyof client.Quiz, string][]).map(([key, label]) => <label key={key}>{label}<input className={field} type="datetime-local" value={dateInput(String(quiz[key]))} onChange={e => set(key, e.target.value ? new Date(e.target.value).toISOString() : "")} /></label>)}</div>
        <div className="flex flex-wrap justify-end gap-3 border-t pt-4"><Link className="rounded border px-4 py-2" href={`/courses/${cid}/quizzes`}>Cancel</Link><button type="submit" className="rounded border px-4 py-2">{saving ? "Saving…" : "Save"}</button><button type="button" onClick={e => { if (e.currentTarget.form?.reportValidity()) void save(true); }} className="rounded bg-red-600 px-4 py-2 text-white">Save and Publish</button></div>
      </fieldset>
    </form>}
  </section>;
}
