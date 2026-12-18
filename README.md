# Study Buddy v3 — fresh rebuild

## Latest update: randomized questions
- Each learning-game round randomly selects 5 questions from a larger question bank.
- Questions are not repeated within the same round.
- The question bank is selected using the student's saved grade: elementary (K–5), middle (6–8), or high-school (9–12) difficulty. Kindergarten is handled as the elementary band.
- Each boss topic now has a larger pool, and each battle randomly selects 10 questions without repeats.
- Starting another round or boss battle reshuffles the selection.


A clean Vite + React project intended for the existing Vercel project.

## Included in this first rebuild
- Homework planner with due-date sorting, manual priority, difficulty, estimated work time, check-off, and configurable completed-task hiding.
- Calendar view.
- Adjustable focus timer; completed sessions longer than 45 minutes award 5 coins.
- Flashcards.
- Math, trivia, spelling, and science 5-question games; perfect rounds award 10 coins.
- Topic boss challenges for Ancient Egypt, Mesopotamia, Ancient Greece, and the Roman Empire. Entry costs 5 coins; 8/10 or better earns 15 coins.
- Coin balance, theme shop, and earned-coin leagues.
- Student/teacher account form with grade selection, Supabase auth wiring, class creation, and class-code joining.

## Setup
1. Use Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for real accounts.
4. Run `npm run build` to check the production build.
5. Deploy the project root to Vercel. The Vercel build command is `npm run build`; output directory is `dist`.

## Supabase
Run `supabase-setup.sql` in the Supabase SQL Editor. The script creates/updates the classroom tables and adds `profiles.grade` if it is missing. Do not put a Supabase service-role key in Vercel client environment variables; only the publishable key belongs in the browser app.

## Important status notes
- Without Supabase environment variables, account/classroom functions are demo-only; planner progress is saved in this browser's local storage.
- Cloud class creation and joining are connected, but this initial fresh build still needs the complete teacher assignment-progress dashboard and student cloud assignment feed wired into the UI.
- The shop currently includes theme purchases; pets, accessories, and animated effects are not yet implemented.
- Boss characters are represented by friendly themed artwork/emoji; animated boss movement is not implemented yet.
- Grade-based question difficulty is active in the learning games; Kindergarten through Grade 5 use the elementary pool, Grades 6–8 use the middle-school pool, and Grades 9–12 use the high-school pool.

These are explicit remaining tasks, not features that should be assumed complete.


## Recent updates
- Fixed a malformed question-bank object that prevented Vite from parsing `src/main.jsx`; the full source now passes a JavaScript/JSX syntax parse.
- Learning Games now show a round-results screen with score out of 5, percentage, and coin reward.
- Added four premium scenic wallpapers: Mountain Sunrise (180 coins), Alpine Lake (220), Enchanted Forest (250), and Desert Dunes (200).


## Class calendar color update
- Calendar assignment dots are colored consistently by class/subject (common subjects use a matching palette; other class names receive a stable color).
- The monthly assignment list uses the same color and displays its class/subject label.
- Added a color legend and widened the responsive desktop layout.
- Fixed the missing Boss Battles subject state that caused the Boss Battles screen to crash.

## Status notes
- This update does not change your existing Supabase project or database. It uses class names already returned by the current app.
- Pet walking animations and wearable pet accessories are not included in this ZIP; they are not present in the supplied app source.
- Authentication, Supabase policies, and a full production deployment were not independently verified in this environment.


## Coin rewards update
- Fresh installations start with 100 coins; an existing saved coin balance is preserved.
- The Grade 6 account signed in as eshohet33@gcds.net earns 100 coins whenever a learning game is completed. Other students keep the standard 5-coin win reward.
- The special reward checks the authenticated account email and Grade 6 stored in the account metadata/profile. No password is stored in the app.

## Sign-out and permanent account deletion

- Signed-out visitors see only the Study Buddy sign-in/create-account screen. Planner, calendar, classes, games, timer, flashcards, leagues, and shop are hidden until sign-in.
- The Account page includes a permanent account deletion control.
- **Required one-time Supabase setup for deletion:** deploy `supabase/functions/delete-account/index.ts` as an Edge Function named `delete-account` in the same Supabase project. In the Supabase Dashboard, open **Edge Functions**, create/deploy `delete-account`, and paste the included `index.ts`. The function uses the project's server-side `SUPABASE_SERVICE_ROLE_KEY` secret; keep that key in Supabase secrets only and never add it to Vercel frontend environment variables or browser code.
- The function verifies the signed-in user's session and deletes only that user's Supabase Auth account. Ensure the `public.profiles.id` foreign key references `auth.users.id` with `ON DELETE CASCADE` so the profile is removed too. Review any other user-owned tables and their foreign-key cleanup rules before production use.
- After deletion, the same email can be used to register again, subject to the project's email-confirmation settings.
- The ZIP includes the frontend and Edge Function source. Account deletion will not work until the Edge Function is deployed in Supabase.

## Finish permanent account deletion (one-time Supabase setup)

The app is already wired to call an Edge Function named `delete-account`. To activate permanent deletion in your existing Supabase project:

### Option A — Supabase Dashboard (no VS Code required)
1. Open the Supabase project used by Study Buddy.
2. Open **Edge Functions** in the left sidebar.
3. Choose **Deploy a new function** / **Create function**, and name it exactly `delete-account`.
4. Open `supabase/functions/delete-account/index.ts` from this ZIP and copy its entire contents into the function editor.
5. Deploy the function. Keep JWT verification enabled (the function also verifies the signed-in user itself).
6. In the function's **Secrets** settings, confirm `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are available. Supabase normally supplies these project secrets to Edge Functions. If one is missing, add it in Supabase Edge Function secrets; never put the service-role key in Vercel or in frontend code.
7. Return to Study Buddy, sign in, open **Account**, and test the delete option only with a test account first.

### Option B — Supabase CLI
From the project folder, link the existing Supabase project and deploy:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy delete-account
```

The included `supabase/config.toml` keeps JWT verification enabled for this function.

### What deletion removes
The Edge Function gets the authenticated user from the request token and deletes only that user's Supabase Auth record. The included SQL schema defines `profiles.id` with `ON DELETE CASCADE`, and classroom, membership, assignment, and completion records reference profiles/classes with cascading deletes. This allows those linked records to be cleaned up as the account is deleted. If your live database has additional tables or foreign keys not in the included SQL, review their cleanup rules before using deletion on a real account.

After successful deletion, Study Buddy signs out and returns to the sign-in screen. Supabase then permits the same email to register again, subject to your project's email-confirmation and signup settings.

**Important limitation:** I cannot deploy this function into your private Supabase project from this chat because I do not have access to its dashboard or credentials. The single required action is to deploy the included function using Option A above. No service-role key should ever be shared in chat or added to Vercel.
- When account deletion succeeds, the app also clears this browser's locally saved Study Buddy assignments, flashcards, coins, themes, and preferences so a new signup starts fresh on this device. This local cleanup affects this browser only; the Edge Function deletes the authenticated Supabase account and cascaded cloud records.


## Latest visual and organization updates
- All coin-shop backgrounds now use photographic image backgrounds and are sorted from lowest to highest coin price.
- Calendar colors can be customized separately for each class; the selected colors are saved in this browser.
- The companion now has a visible plush body, arms, and feet, plus rotating encouraging messages while it walks.
- Flashcard groups remain separated by class name.

## Secure special game reward (optional additive Supabase edit)

To enable the 1,000-coin reward for the approved account, open Supabase → SQL Editor and run `supabase-special-game-reward.sql` once. This is an additive migration: it does not delete or reset existing accounts, classes, assignments, or profile data. The app starts a server-side game session and asks Supabase to finish it; Supabase checks the signed-in account email, prevents reuse of a session, and records the reward on the session. A session must be open for at least 30 seconds before it can be completed.

The app's general coin balance, purchases, and other rewards are still stored locally in the browser in this version. The special reward authorization and session record are checked/stored by Supabase, but this migration does not yet move the entire shop balance and every coin transaction into the database. No password is stored by this SQL migration.

## Class roster and appearance update

This version adds clickable class cards, class assignment views, teacher student rosters, and a remove-from-class action. It also adds Liquid Glass tint strength and Solid Bubbles background palettes (Light, Dark, Dark with green, Dark with blue). These appearance preferences are saved in the current browser.

Before using the teacher roster and remove-student controls, run `supabase-class-roster-and-removal.sql` once in the Supabase SQL Editor. This is an additive policy migration; it does not delete accounts or existing assignments. Do not paste `src/main.jsx` into the SQL Editor.


## Teacher class assignments: individual or multi-student work

The teacher Classes area now opens a class assignments page with two actions: **View Students** and **Assign Work to Selected Students**. Teachers can select one or multiple students and post an assignment only to those selected accounts. The student view is restricted by Supabase row-level security so classmates do not receive or see targeted work.

Before deploying this version, run `supabase-teacher-individual-assignments.sql` once in the Supabase SQL Editor. This is an additive migration: it adds a nullable `student_id` to assignments (null means whole-class work), updates assignment visibility and completion rules, and keeps the teacher roster/removal policy. Do not paste `src/main.jsx` or any React code into the SQL Editor.


## Welcome guide and class roster update
- After a successful sign-in, Study Buddy shows a role-specific getting-started summary for students or teachers.
- Teachers who open a class from the Classes page now land directly on that class roster. The Back button returns to the class overview, where assignment tools remain available.
- These are frontend changes; no new Supabase SQL is required for this update. Existing class roster permissions and database policies still need to be correctly installed for teacher roster data to load.

## Class discussions (new)

This update adds student-to-teacher class comments and teacher replies. Teachers can enable or disable new student comments separately for each class; existing messages remain visible. To enable the feature, run `supabase-class-discussion.sql` once in the Supabase SQL Editor. The same migration is also included at `supabase/class-discussion.sql`. Then deploy the updated project files to Vercel. The migration adds a `comments_enabled` column and a `class_comments` table with row-level security; it does not remove existing classes, students, assignments, or messages.
