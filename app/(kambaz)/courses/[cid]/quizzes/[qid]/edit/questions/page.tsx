"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../../../account/AccountContext";
import * as client from "../../../client";
import RichText from "../../../RichText";
import { safeRichText } from "../../../format";
const field = "mt-1 block w-full rounded border border-neutral-300 p-2";
const types = { MULTIPLE_CHOICE: "Multiple choice", TRUE_FALSE: "True/False", FILL_BLANK: "Fill in the blank" };
export default function QuestionsEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser, loading } = useAccountContext();
  const faculty = ["FACULTY", "ADMIN"].includes(currentUser?.role ?? "");
  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [draft, setDraft] = useState<client.Question | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  useEffect(() => {
    if (loading || !faculty) return;
    let active = true;
    client.findQuiz(cid, qid).then(row => { if (active) setQuiz(row); }).catch(e => { if (active) setError(client.errorMessage(e)); });
    return () => { active = false; };
  }, [cid, qid, loading, faculty]);
  const startNew = () => {
    const choices = [{ _id: crypto.randomUUID(), text: "" }, { _id: crypto.randomUUID(), text: "" }];
    setDraft({ _id: crypto.randomUUID(), title: "New Question", type: "MULTIPLE_CHOICE", text: "", points: 1, choices, correctChoice: choices[0]._id, correctBoolean: true, acceptedAnswers: [""] });
    setError("");
  };
  const accept = () => {
    if (!draft || !quiz) return;
    if (!draft.title.trim() || !draft.text.replace(/<[^>]*>/g, "").trim() || draft.points < 0 || !Number.isFinite(draft.points)) { setError("Enter a title, question and nonnegative points."); return; }
    if (draft.type === "MULTIPLE_CHOICE" && (draft.choices.length < 2 || draft.choices.some(c => !c.text.trim()) || !draft.choices.some(c => c._id === draft.correctChoice))) { setError("Enter at least two choices and select the correct answer."); return; }
    if (draft.type === "FILL_BLANK" && !draft.acceptedAnswers?.some(a => a.trim())) { setError("Enter at least one accepted answer."); return; }
    const questions = quiz.questions ?? [];
    setQuiz({ ...quiz, questions: questions.some(q => q._id === draft._id) ? questions.map(q => q._id === draft._id ? draft : q) : [...questions, draft] });
    setDraft(null); setError("");
  };
  const save = async () => {
    if (!quiz) return;
    setBusy(true); setError("");
    try { await client.updateQuiz(cid, { _id: qid, questions: quiz.questions }); router.push(`/courses/${cid}/quizzes/${qid}`); }
    catch (e) { setError(client.errorMessage(e)); setBusy(false); }
  };
  if (!loading && !faculty) return <p role="alert">Only faculty can edit questions. <Link href={`/courses/${cid}/quizzes`}>Back to quizzes</Link></p>;
  return <section className="max-w-3xl">
    <Link className="text-red-700" href={`/courses/${cid}/quizzes`}>← Quizzes</Link><h1 className="my-5 text-2xl font-semibold">Quiz Questions</h1>
    <nav className="mb-5 flex gap-4 border-b pb-3" aria-label="Quiz editor tabs"><Link href={`/courses/${cid}/quizzes/${qid}/edit`}>Details</Link><span className="font-bold text-red-700">Questions</span></nav>
    {error && <p role="alert" className="mb-4 rounded border border-red-300 p-3 text-red-700">{error}</p>}
    {!quiz && !error && <p role="status">Loading questions…</p>}
    {quiz && <><p className="mb-4">Points: <strong>{(quiz.questions ?? []).reduce((sum, q) => sum + q.points, 0)}</strong></p>
      {!(quiz.questions ?? []).length && !draft && <p className="mb-4 rounded border border-dashed p-5">No questions yet. Click New Question to begin.</p>}
      <ol className="space-y-4">{(quiz.questions ?? []).map((q, i) => <li key={q._id} className="rounded border p-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">{i + 1}. {q.title} · {q.points} pts</h2><div className="flex gap-3"><button disabled={!!draft || busy} className="text-red-700 disabled:opacity-50" onClick={() => setDraft(structuredClone(q))}>Edit {q.title}</button><button disabled={!!draft || busy} className="text-red-700 disabled:opacity-50" onClick={() => setQuiz({ ...quiz, questions: quiz.questions?.filter(row => row._id !== q._id) })}>Delete {q.title}</button></div></div><p className="my-2 text-sm text-neutral-600">{types[q.type]}</p><div dangerouslySetInnerHTML={{ __html: safeRichText(q.text) }} /></li>)}</ol>
      {draft && <fieldset disabled={busy} className="my-5 space-y-4 rounded border-2 border-red-200 p-4"><legend className="px-2 font-semibold">Edit Question</legend>
        <label className="block">Question Type<select className={field} value={draft.type} onChange={e => setDraft({ ...draft, type: e.target.value as client.Question["type"], acceptedAnswers: draft.acceptedAnswers?.length ? draft.acceptedAnswers : [""], correctBoolean: draft.correctBoolean ?? true })}>{Object.entries(types).map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label>
        <label className="block">Title<input className={field} value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} /></label>
        <label className="block">Points<input type="number" min={0} className={field} value={draft.points} onChange={e => setDraft({ ...draft, points: Number(e.target.value) })} /></label>
        <div><p className="mb-1">Question</p><RichText label="Question" value={draft.text} onChange={text => setDraft({ ...draft, text })} /></div>
        {draft.type === "MULTIPLE_CHOICE" && <fieldset><legend className="font-medium">Choices — select the correct answer</legend>{draft.choices.map((c, i) => <div key={c._id} className="my-3 flex items-start gap-2"><input aria-label={`Correct choice ${i + 1}`} type="radio" name="correct-choice" className="mt-4" checked={draft.correctChoice === c._id} onChange={() => setDraft({ ...draft, correctChoice: c._id })} /><label className="flex-1">Choice {i + 1}<textarea className={field} value={c.text} onChange={e => setDraft({ ...draft, choices: draft.choices.map(row => row._id === c._id ? { ...row, text: e.target.value } : row) })} /></label><button type="button" className="mt-8 rounded border p-2" aria-label={`Remove choice ${i + 1}`} onClick={() => setDraft({ ...draft, choices: draft.choices.filter(row => row._id !== c._id), correctChoice: draft.correctChoice === c._id ? undefined : draft.correctChoice })}>Remove</button></div>)}<button type="button" className="rounded border px-3 py-2" onClick={() => setDraft({ ...draft, choices: [...draft.choices, { _id: crypto.randomUUID(), text: "" }] })}>Add Choice</button></fieldset>}
        {draft.type === "TRUE_FALSE" && <fieldset><legend>Correct Answer</legend>{[true, false].map(value => <label key={String(value)} className="mr-5 inline-flex gap-2"><input type="radio" name="correct-boolean" checked={draft.correctBoolean === value} onChange={() => setDraft({ ...draft, correctBoolean: value })} />{value ? "True" : "False"}</label>)}</fieldset>}
        {draft.type === "FILL_BLANK" && <fieldset><legend>Accepted Answers (case insensitive)</legend>{(draft.acceptedAnswers ?? [""]).map((answer, i) => <div key={i} className="my-2 flex items-end gap-2"><label className="flex-1">Answer {i + 1}<input className={field} value={answer} onChange={e => setDraft({ ...draft, acceptedAnswers: draft.acceptedAnswers?.map((a, n) => n === i ? e.target.value : a) })} /></label><button className="rounded border p-2" onClick={() => setDraft({ ...draft, acceptedAnswers: draft.acceptedAnswers?.filter((_, n) => n !== i) })}>Remove answer {i + 1}</button></div>)}<button className="rounded border px-3 py-2" onClick={() => setDraft({ ...draft, acceptedAnswers: [...(draft.acceptedAnswers ?? []), ""] })}>Add Accepted Answer</button></fieldset>}
        <div className="flex justify-end gap-3"><button className="rounded border px-3 py-2" onClick={() => { setDraft(null); setError(""); }}>Cancel Question</button><button className="rounded bg-red-600 px-3 py-2 text-white" onClick={accept}>Update Question</button></div>
      </fieldset>}
      <div className="my-5 flex flex-wrap justify-between gap-3"><button disabled={!!draft || busy} className="rounded border px-4 py-2 disabled:opacity-50" onClick={startNew}>New Question</button><div className="flex gap-3"><Link className="rounded border px-4 py-2" href={`/courses/${cid}/quizzes`}>Cancel</Link><button disabled={!!draft || busy} className="rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50" onClick={() => void save()}>{busy ? "Saving…" : "Save"}</button></div></div>
    </>}
  </section>;
}
