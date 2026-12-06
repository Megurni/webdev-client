# Kambaz Quizzes — implementation progress

Project option: [Kambaz Quizzes](https://kambaz.dev/2026/fall/webdev/project/quizzes).
Selected after comparing Quizzes, Pazza, and Open-Ended Web Application: Quizzes reuses the existing account, enrollment, course, and MongoDB infrastructure and does not require a third-party API.

Development branch in both repositories: `codex/project-quizzes`, based on the submitted `ch6` commits. This branch has not been deployed or submitted as the final project. The submitted HW6 branch and deployments remain unchanged.

## Implemented first milestone

- Course-specific quiz list, initially empty, with the required + Quiz action.
- Creation of an unpublished "Unnamed Quiz" followed by navigation to its editor.
- Context menu with Edit, Delete, Publish/Unpublish, and sorting by name/due/available date.
- Publication icon toggle; availability, due date, points, and question count summaries.
- Quiz details screen with the required settings and an Edit link for faculty.
- Details form with title, basic rich-text description formatting, quiz type, assignment group, all boolean settings, time limit, attempts, access code, and dates.
- Save returns to details; Save and Publish returns to the list; Cancel discards edits.
- Persistent MongoDB quizzes through Express routes and a centralized HTTP client.
- Server-side session, course-membership, and faculty/admin checks on quiz endpoints. Unpublished quizzes and access codes are hidden from students.

Points and question count are currently zero because questions are not implemented yet. These totals cannot be supplied by a client. The availability label uses the until date for "Closed"; the requirements' wording also says "Available" between available and until dates.

## Remaining required milestones

- Questions tab, question persistence and editing for multiple choice, true/false, and fill-in-the-blank; computed points/count.
- Faculty preview, student start/take/submit workflow, server-side grading, answer feedback and last-attempt results.
- Attempt limits, timing, access-code verification, answer shuffling, date restrictions, one-question navigation and locking during quiz taking; correct-answer visibility rules.
- Complete project role/enrollment review across the existing account and course APIs, including role selection at signup and faculty-created-course visibility. The new quiz endpoints enforce permissions, but inherited HW6 APIs still need this project-wide review.
- Team/course/repository landing information, design and user document, project README, final deployments and submission.

## Verification of this milestone

- Client TypeScript and ESLint (quiet mode): passed.
- Client production `npm run build`: passed, including all three quiz routes.
- Server `npm run typecheck`: passed.
- Server `npx tsx scripts/verify-quizzes.ts`: passed against a unique local disposable MongoDB database. Covers defaults, session and role checks, course isolation, invalid fields, publication privacy, access-code privacy, CRUD and persistence across process restart. The database is removed afterward.
- Browser against a separate local database: empty list → create → edit title/description/attempts → save → reload → publish → unpublish → cancel unsaved edit. Passed; temporary database and preview servers were cleaned up.

To develop locally, run the sibling server with a dedicated `DATABASE_CONNECTION_STRING` and configure this client's `NEXT_PUBLIC_HTTP_SERVER` to that local server. Do not point local Project verification at the submitted HW6 Atlas database.
