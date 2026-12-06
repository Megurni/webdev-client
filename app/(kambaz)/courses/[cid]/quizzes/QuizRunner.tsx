"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAccountContext } from "../../../account/AccountContext";
import * as client from "./client";
import { formatDate, safeRichText } from "./format";
export default function QuizRunner({ preview = false }: { preview?: boolean }) {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { loading, currentUser } = useAccountContext();
  const faculty = ["FACULTY", "ADMIN"].includes(currentUser?.role ?? "");
  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [state, setState] = useState<client.AttemptState | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [now, setNow] = useState(0);
  const [cameraReady, setCameraReady] = useState(false);
  const camera = useRef<MediaStream | null>(null);
  const video = useRef<HTMLVideoElement | null>(null);
  const active = state?.active;
  const expired = !!active && now >= active.deadline;
  useEffect(() => {
    if (loading || !currentUser || (preview && !faculty)) return;
    let alive = true;
    Promise.all([client.findQuiz(cid, qid), preview ? client.startPreview(cid, qid) : client.getAttempt(cid, qid)]).then(([q, s]) => {
      if (alive) { setQuiz(q); setState(s); setAnswers(s.active?.answers ?? {}); setNow(Date.now()); }
    }).catch(e => { if (alive) setError(client.errorMessage(e)); });
    return () => { alive = false; };
  }, [cid, qid, loading, currentUser?._id, preview, faculty]);
  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [active?._id]);
  useEffect(() => {
    if (preview || !expired || busy) return;
    let alive = true;
    client.submitAttempt(cid, qid).then(s => { if (alive) setState(s); }).catch(e => { if (alive) setError(client.errorMessage(e)); });
    return () => { alive = false; };
  }, [expired, busy, cid, qid, preview]);
  useEffect(() => () => camera.current?.getTracks().forEach(track => track.stop()), []);
  useEffect(() => {
    if (video.current && cameraReady) video.current.srcObject = camera.current;
    if (state?.last && !active) { camera.current?.getTracks().forEach(track => track.stop()); camera.current = null; }
  }, [cameraReady, active?._id]);
  const enableCamera = async () => {
    try { camera.current = await navigator.mediaDevices.getUserMedia({ video: true, audio: false }); setCameraReady(true); return true; }
    catch { setError("Camera permission is required for this quiz. Allow camera access and try again."); return false; }
  };
  const run = async (action: () => Promise<void>) => {
    setBusy(true); setError("");
    try { await action(); } catch (e) { setError(client.errorMessage(e)); } finally { setBusy(false); }
  };
  const start = () => run(async () => {
    if (quiz?.webcamRequired && !preview && !await enableCamera()) return;
    const next = preview ? await client.startPreview(cid, qid) : await client.startAttempt(cid, qid, code);
    setState(next); setAnswers(next.active?.answers ?? {}); setIndex(0); setNow(Date.now());
  });
  const saveOne = async (question: client.Question) => {
    if (!active || active.locked.includes(question._id) || answers[question._id] === undefined) return;
    if (preview) {
      setState(s => s?.active ? { ...s, active: { ...s.active, answers: { ...s.active.answers, [question._id]: answers[question._id] }, locked: s.active.lockQuestionsAfterAnswering ? [...s.active.locked, question._id] : s.active.locked } } : s);
    } else setState(await client.saveAnswer(cid, qid, question._id, answers[question._id]));
  };
  const submit = () => run(async () => {
    if (!active) return;
    if (preview) { const last = await client.gradePreview(cid, qid, answers); setState({ active: null, last, attemptsUsed: 0, attemptsAllowed: 1 }); return; }
    for (const q of active.questions) {
      if (!active.locked.includes(q._id) && answers[q._id] !== undefined && answers[q._id] !== active.answers[q._id]) await client.saveAnswer(cid, qid, q._id, answers[q._id]);
    }
    setState(await client.submitAttempt(cid, qid));
  });
  const answerText = (q: client.Result, value: string | boolean | string[] | null | undefined): string => {
    if (value == null) return "No answer";
    if (Array.isArray(value)) return value.join(" / ");
    if (typeof value === "boolean") return value ? "True" : "False";
    return q.type === "MULTIPLE_CHOICE" ? q.choices.find(c => c._id === value)?.text ?? "No answer" : value;
  };
  if (!loading && (!currentUser || (preview && !faculty) || (!preview && faculty))) return <p role="alert">{!currentUser ? "Sign in to take a quiz." : faculty ? "Use Preview to try this quiz." : "Only faculty can preview quizzes."} <Link href={`/courses/${cid}/quizzes/${qid}`}>Back to quiz</Link></p>;
  const cameraNeeded = !!quiz?.webcamRequired && !preview;
  return <section className="max-w-3xl">
    <Link href={`/courses/${cid}/quizzes/${qid}`} className="text-red-700">← Quiz Details</Link>
    <div className="my-5 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-semibold">{preview ? "Preview: " : ""}{quiz?.title ?? "Quiz"}</h1>{preview && <Link className="rounded border px-3 py-2" href={`/courses/${cid}/quizzes/${qid}/edit/questions`}>Edit Quiz</Link>}</div>
    {error && <p role="alert" className="my-4 rounded border border-red-300 p-3 text-red-700">{error} <button className="underline" onClick={() => window.location.reload()}>Reload quiz</button></p>}
    {!state && !error && <p role="status">Loading quiz…</p>}
    {state && !active && <>
      {state.last && <section aria-label="Last attempt" className="mb-6 space-y-4"><h2 className="text-xl font-semibold">{preview ? "Preview Result" : "Last Attempt"}: {state.last.score} / {state.last.points}</h2><p>Submitted {formatDate(state.last.submittedAt)}</p>
        {state.last.results.map((q, i) => <article key={q._id} className={`rounded border p-4 ${q.correct ? "border-green-400 bg-green-50" : "border-red-300 bg-red-50"}`}><h3 className="font-semibold">{q.correct ? "✓" : "✕"} {i + 1}. {q.title} — {q.earned}/{q.points} pts</h3><div className="my-3" dangerouslySetInnerHTML={{ __html: safeRichText(q.text) }} /><p>Your answer: {answerText(q, q.answer)}</p>{q.correctAnswer !== undefined && <p>Correct answer: {answerText(q, q.correctAnswer)}</p>}</article>)}
      </section>}
      <p className="mb-3">{preview ? "Preview does not consume a student attempt." : `Attempts used: ${state.attemptsUsed} / ${state.attemptsAllowed}`}</p>
      {(preview || state.attemptsUsed < state.attemptsAllowed) && <div className="space-y-3 rounded border p-4">{quiz?.requiresAccessCode && <label className="block">Access Code<input type="password" value={code} onChange={e => setCode(e.target.value)} className="mt-1 block w-full rounded border p-2" /></label>}{cameraNeeded && <p>This quiz requires your camera while taking it. Your video stays on this device and is not recorded or uploaded.</p>}<button disabled={busy} className="rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50" onClick={() => void start()}>{preview ? "Try Preview Again" : state.last ? "Take Again" : "Start Quiz"}</button></div>}
      {!preview && state.attemptsUsed >= state.attemptsAllowed && <p>No attempts remaining.</p>}
    </>}
    {active && <>
      <p className="mb-4 font-medium" role="timer">Time remaining: {Math.max(0, Math.floor((active.deadline - now) / 60000))}:{String(Math.max(0, Math.floor((active.deadline - now) / 1000) % 60)).padStart(2, "0")}</p>
      {cameraNeeded && !cameraReady && <button className="mb-4 rounded border px-4 py-2" onClick={() => void enableCamera()}>Enable Camera to Resume</button>}
      {cameraNeeded && cameraReady && <video ref={video} autoPlay muted playsInline aria-label="Local camera preview" className="mb-4 w-40 rounded" />}
      <fieldset disabled={busy || (cameraNeeded && !cameraReady)} className="space-y-5 disabled:opacity-60">
        {active.questions.map((q, i) => (!active.oneQuestionAtATime || index === i) && <article key={q._id} className="rounded border p-4"><h2 className="font-semibold">{i + 1}. {q.title} — {q.points} pts</h2><div className="my-4" dangerouslySetInnerHTML={{ __html: safeRichText(q.text) }} />
          <fieldset disabled={active.locked.includes(q._id)}><legend className="mb-2">Your answer</legend>
            {q.type === "MULTIPLE_CHOICE" && q.choices.map(c => <label key={c._id} className="my-2 flex cursor-pointer items-start gap-3 rounded border p-3"><input type="radio" name={q._id} checked={answers[q._id] === c._id} onChange={() => setAnswers(a => ({ ...a, [q._id]: c._id }))} /><span className="whitespace-pre-wrap">{c.text}</span></label>)}
            {q.type === "TRUE_FALSE" && [true, false].map(value => <label key={String(value)} className="my-2 flex cursor-pointer gap-3 rounded border p-3"><input type="radio" name={q._id} checked={answers[q._id] === value} onChange={() => setAnswers(a => ({ ...a, [q._id]: value }))} />{value ? "True" : "False"}</label>)}
            {q.type === "FILL_BLANK" && <input aria-label={`Answer to ${q.title}`} className="w-full rounded border p-3" value={String(answers[q._id] ?? "")} onChange={e => setAnswers(a => ({ ...a, [q._id]: e.target.value }))} />}
          </fieldset>
          {active.locked.includes(q._id) ? <p className="mt-3 text-sm">Answer saved and locked.</p> : <button disabled={answers[q._id] === undefined} className="mt-3 rounded border px-3 py-2 disabled:opacity-50" onClick={() => void run(() => saveOne(q))}>{active.lockQuestionsAfterAnswering ? "Save and Lock Answer" : "Save Answer"}</button>}
        </article>)}
        {active.oneQuestionAtATime && <div className="flex flex-wrap justify-between gap-3"><button disabled={index === 0} className="rounded border px-4 py-2 disabled:opacity-50" onClick={() => setIndex(i => Math.max(0, i - 1))}>Previous</button><span>Question {index + 1} of {active.questions.length}</span><button disabled={index >= active.questions.length - 1} className="rounded border px-4 py-2 disabled:opacity-50" onClick={() => void run(async () => { await saveOne(active.questions[index]); setIndex(i => i + 1); })}>Next</button></div>}
        <button className="rounded bg-red-600 px-4 py-2 text-white" onClick={() => void submit()}>{busy ? "Saving…" : "Submit Quiz"}</button>
      </fieldset>
    </>}
  </section>;
}
