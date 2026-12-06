"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../client";
import { formatDate, safeRichText } from "../format";
export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser, loading } = useAccountContext();
  const faculty = ["FACULTY", "ADMIN"].includes(currentUser?.role ?? "");
  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (loading) return;
    let active = true;
    client.findQuiz(cid, qid).then(row => { if (active) setQuiz(row); }).catch(e => { if (active) setError(client.errorMessage(e)); });
    return () => { active = false; };
  }, [cid, qid, loading, currentUser?._id]);
  const yes = (value: boolean) => value ? "Yes" : "No";
  return <section className="max-w-3xl">
    <Link className="text-red-700" href={`/courses/${cid}/quizzes`}>← Quizzes</Link>
    {error && <p role="alert" className="my-4 text-red-700">{error}</p>}
    {!quiz && !error && <p role="status">Loading quiz…</p>}
    {quiz && <>
      <div className="my-4 flex flex-wrap gap-3">{faculty ? <Link className="rounded border px-4 py-2" href={`/courses/${cid}/quizzes/${qid}/preview`}>Preview</Link> : <Link className="rounded bg-red-600 px-4 py-2 text-white" href={`/courses/${cid}/quizzes/${qid}/take`}>Take Quiz / View Last Result</Link>}</div>
      <div className="my-5 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-semibold">{quiz.title}</h1>{faculty && <Link className="rounded border px-4 py-2" href={`/courses/${cid}/quizzes/${qid}/edit`}>Edit</Link>}</div>
      <p className="mb-4 text-sm text-neutral-600">{quiz.published ? "✅ Published" : "🚫 Unpublished"}</p>
      <div className="mb-6 break-words [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6" dangerouslySetInnerHTML={{ __html: safeRichText(quiz.description) }} />
      <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-4 gap-y-3 rounded border p-5">
        {([
          ["Quiz Type", quiz.quizType], ["Points", quiz.points], ["Assignment Group", quiz.assignmentGroup],
          ["Shuffle Answers", yes(quiz.shuffleAnswers)], ["Time Limit", `${quiz.timeLimit} Minutes`],
          ["Multiple Attempts", yes(quiz.multipleAttempts)], ["How Many Attempts", quiz.multipleAttempts ? quiz.attemptsAllowed : 1],
          ["Show Correct Answers", quiz.showCorrectAnswers ? (quiz.correctAnswersAt ? `After ${formatDate(quiz.correctAnswersAt)}` : "Yes") : "No"],
          ...(faculty ? [["Access Code", quiz.accessCode || "None"]] : []),
          ["One Question at a Time", yes(quiz.oneQuestionAtATime)], ["Webcam Required", yes(quiz.webcamRequired)],
          ["Lock Questions After Answering", yes(quiz.lockQuestionsAfterAnswering)], ["Due", formatDate(quiz.dueDate)],
          ["Available", formatDate(quiz.availableDate)], ["Until", formatDate(quiz.untilDate)],
        ] as [string, string | number][]).map(([label, value]) => <div className="contents" key={label}><dt className="font-medium">{label}</dt><dd className="break-words">{value}</dd></div>)}
      </dl>
    </>}
  </section>;
}
