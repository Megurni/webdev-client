import axios from "axios";
export type Quiz = {
  _id: string; course: string; title: string; description: string; published: boolean;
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
    if (error.response?.status === 403) return "You do not have permission to access these quizzes.";
    if (error.response?.status === 404) return "This quiz or course is unavailable.";
    return error.response?.data?.message || "Unable to save or load quizzes. Please try again.";
  }
  return "Unable to load quizzes. Please try again.";
}
