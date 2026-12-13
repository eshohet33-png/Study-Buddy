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

## Authentication setup (required for real sign-in)

The sign-in form uses Supabase Auth; it does not store passwords in the browser. Real accounts will not work until the following configuration is completed:

1. Create a Supabase project.
2. In the Supabase SQL Editor, run the full `supabase-setup.sql` file.
3. Copy the project URL and a **publishable** key (or the legacy **anon/public** key) into your local `.env` file or the Vercel project environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`)
4. In Supabase **Authentication → URL Configuration**, set the Site URL to your deployed website and add the deployed URL plus your local development URL (for example `http://localhost:5173/**`) to the Redirect URLs list. The URL must allow the domain where the confirmation link sends the user.
5. After changing Vercel environment variables, redeploy the app. For local development, restart `npm run dev` after editing `.env`.
6. Create an account and confirm the email if email confirmation is enabled. Then sign in with the same email and password.

### Teacher access and free shop

The signup form lets someone **request** teacher access, but choosing “Teacher” does not grant teacher privileges automatically. This is deliberate: otherwise any student could select Teacher and get the teacher-only features and free shop. After verifying the person is a teacher, a site administrator can run the teacher-approval `UPDATE` example at the bottom of `supabase-setup.sql` in the Supabase SQL Editor. The approved profile receives the teacher-only navigation and free shop. Existing databases should be reviewed for any teacher profiles that were created before this role check was added.

Teacher shop ownership, selected background, and companion state are stored separately for each signed-in account, so a teacher's free items do not become owned by student accounts on the same browser. Coins and most planner data are still browser-local in this project; they are not a full cloud-synced student profile system.

Never put a Supabase **service-role** key in `.env`, Vercel client variables, or frontend code. Only the publishable/anon public key belongs in the browser app.


## Fix for classroom recursion and class assignments
If the Classes page reports `infinite recursion detected in policy for relation "classes"`, open `fix-class-recursion.sql` and run the entire file in the SQL Editor of your existing Supabase project. It replaces conflicting class and membership policies with non-recursive policies. Then redeploy this project and refresh the page.

Teachers can click a classroom in Classes to open the assignments posted to that classroom. Class assignments also appear in the Planner and Calendar. Students see assignments from the classes they joined.

## Companion customization

Open **Companion** to select your equipped study pet and purchase/equip accessories. Pets include Mochi the cat, a black cat, dog, bunny, fox, and panda. Accessories include hats, crowns, bows, and a flower crown. Students spend coins for additional pets/accessories; approved teacher accounts can get them free. Selections and owned items are saved per account in the current browser using local storage.
