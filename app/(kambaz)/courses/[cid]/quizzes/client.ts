import axios from "axios";
export type Question = {
  _id: string; type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_BLANK"; title: string; text: string; points: number;
  choices: { _id: string; text: string }[]; correctChoice?: string; correctBoolean?: boolean; acceptedAnswers?: string[];
};
export type Result = Question & { answer: string | boolean | null; correct: boolean; earned: number; correctAnswer?: string | boolean | string[] };
export type LastAttempt = { _id: string; startedAt?: string; submittedAt: string; score: number; points: number; results: Result[] };
export type ActiveAttempt = { _id: string; startedAt: string; deadline: number; questions: Question[]; answers: Record<string, string | boolean>; locked: string[]; oneQuestionAtATime: boolean; lockQuestionsAfterAnswering: boolean };
export type AttemptState = { active: ActiveAttempt | null; last: LastAttempt | null; attemptsUsed: number; attemptsAllowed: number };
export type Quiz = {
  _id: string; questions?: Question[]; lastScore?: number | null; requiresAccessCode?: boolean; course: string; title: string; description: string; published: boolean;
  quizType: string; assignmentGroup: string; shuffleAnswers: boolean; timeLimit: number;
  multipleAttempts: boolean; attemptsAllowed: number; showCorrectAnswers: boolean;
  correctAnswersAt: string; accessCode?: string; oneQuestionAtATime: boolean;
  webcamRequired: boolean; lockQuestionsAfterAnswering: boolean;
  dueDate: string; availableDate: string; untilDate: string; points: number; questionCount: number;
};
const http = axios.create({ baseURL: process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000", withCredentials: true });
const path = (cid: string) => `/api/courses/${encodeURIComponent(cid)}/quizzes`;
export const findQuizzes = async (cid: string): Promise<Quiz[]> => (await http.get(path(cid))).data;
export const findQuiz = async (cid: string, id: string): Promise<Quiz> => (await http.get(`${path(cid)}/${encodeURIComponent(id)}`)).data;
export const createQuiz = async (cid: string): Promise<Quiz> => (await http.post(path(cid), { title: "Unnamed Quiz" })).data;
export const updateQuiz = async (cid: string, quiz: Partial<Quiz> & { _id: string }): Promise<Quiz> => (await http.put(`${path(cid)}/${encodeURIComponent(quiz._id)}`, quiz)).data;
export const deleteQuiz = async (cid: string, id: string) => http.delete(`${path(cid)}/${encodeURIComponent(id)}`);
export function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) return "Sign in to view course quizzes.";
    if (error.response?.data?.message) return String(error.response.data.message);
    if (error.response?.status === 403) return "You do not have permission to access these quizzes.";
    if (error.response?.status === 404) return "This quiz or course is unavailable.";
    return error.response?.data?.message || "Unable to save or load quizzes. Please try again.";
  }
  return "Unable to load quizzes. Please try again.";
}

const quizPath = (cid: string, qid: string) => `${path(cid)}/${encodeURIComponent(qid)}`;
export const getAttempt = async (cid: string, qid: string): Promise<AttemptState> => (await http.get(`${quizPath(cid, qid)}/attempt`)).data;
export const startAttempt = async (cid: string, qid: string, accessCode: string): Promise<AttemptState> => (await http.post(`${quizPath(cid, qid)}/attempt`, { accessCode })).data;
export const saveAnswer = async (cid: string, qid: string, questionId: string, answer: string | boolean): Promise<AttemptState> => (await http.put(`${quizPath(cid, qid)}/attempt/answers`, { questionId, answer })).data;
export const submitAttempt = async (cid: string, qid: string): Promise<AttemptState> => (await http.post(`${quizPath(cid, qid)}/attempt/submit`)).data;
export const startPreview = async (cid: string, qid: string): Promise<AttemptState> => (await http.post(`${quizPath(cid, qid)}/preview`)).data;
export const gradePreview = async (cid: string, qid: string, answers: Record<string, string | boolean>): Promise<LastAttempt> => (await http.post(`${quizPath(cid, qid)}/preview/grade`, { answers })).data;
