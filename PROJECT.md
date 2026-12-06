# Kambaz Quizzes Final Project

Linhao Jin · CS4550 Section 01 · Fall 2026

[Teacher requirements](https://kambaz.dev/2026/fall/webdev/project/quizzes) · [Rubric](https://kambaz.dev/2026/fall/webdev/project/checklist)

## Implemented

- Student/Faculty signup, signin, profile and independent persistent sessions.
- Faculty-created courses and student enrollment, with role-specific dashboard and content permissions enforced by Express.
- Per-course quiz CRUD, unpublished default, publication toggles, three-dot menu, sorting, dates and last student score.
- Quiz details and Details/Questions editor tabs with all required settings and rich text.
- Multiple choice with dynamic choices, true/false, fill-in-the-blank with dynamic accepted answers. Question cancellation, quiz cancellation and computed totals.
- Faculty preview and grading without storing a student attempt.
- Student attempts with server-side grading, access codes, availability, deadlines, shuffling, single-question navigation, locked answers and attempt limits.
- Active attempt/answers restored after refresh; last submitted result with score, timestamps and correct/incorrect feedback. Correct-answer visibility follows quiz settings. Separate records per student.
- Public landing page with author, section, repository links and an online user/design guide at `/project-guide`.

## Local development

Use Node.js and a local MongoDB server. Start the sibling server with `DATABASE_CONNECTION_STRING=mongodb://127.0.0.1:27017/kambaz_project`, `CLIENT_URL=http://localhost:3000`, and `SESSION_SECRET` set. Run `npm ci` and `npm start` in the server. Set `NEXT_PUBLIC_HTTP_SERVER=http://localhost:4000` in this client, then run `npm ci` and `npm run dev`.

Create a Faculty account and a Student account using Sign up. No credentials are committed. The faculty creates a course; the student finds it in Dashboard → Enrollments. New accounts and course quizzes are initially empty.

## Verification

- `npx tsc --noEmit`, `npm run lint -- --quiet`, and production build.
- Server `npm run typecheck` and `npm run verify`. Integration verification creates a unique disposable local MongoDB database and cleans it afterward; it never uses the production connection string.
- Full browser flow: faculty signup → course → quiz settings → all three question types → save → preview (9/12 with a deliberate wrong answer) → publish; student signup → enroll → answer → save/reload → submit (12/12) → retake → final result (0/12) → refresh → no attempts remaining.

## Design

```mermaid
erDiagram
  USER ||--o{ COURSE : creates
  USER ||--o{ ENROLLMENT : joins
  COURSE ||--o{ ENROLLMENT : has
  COURSE ||--o{ QUIZ : contains
  QUIZ ||--o{ QUESTION : embeds
  USER ||--o{ ATTEMPT_STATE : owns
  QUIZ ||--o{ ATTEMPT_STATE : receives
```

Express refreshes the signed-in user from MongoDB before authorization. Faculty can edit their own courses. Quizzes embed questions; attempts snapshot questions and preserve the final score if faculty later edit the quiz. A unique user/quiz state and revision-based compare-and-set updates protect simultaneous tabs. A new attempt consumes a slot once; resuming it does not consume another. The server expires attempts and grades the saved answers. Student responses never contain the grading key until correct-answer visibility allows it after submission.

Project collections use `project_` prefixes, including sessions, to keep homework records isolated. Passwords use salted scrypt hashes. The deployment must use a distinct API service and frontend branch from HW6.

Dates are interpreted in the user's local timezone when entered. "Closed" uses Until, resolving the wording inconsistency in the requirements' availability paragraph. Due is displayed independently of availability. The camera setting requests local video presence only: no recording or upload, and no claim of proctoring. Save Answer/Next persists progress; unsaved typing can be lost on refresh. Only the latest submitted result is kept and shown, as required.

The optional quiz-copy and AI integration features are omitted.
