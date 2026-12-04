# Study Buddy v3 — fresh rebuild

## Latest update: randomized questions
- Each learning-game round randomly selects 5 questions from a larger question bank.
- Questions are not repeated within the same round.
- The question bank is selected using the student's saved grade: elementary (K–5), middle (6–8), or high-school (9–12) difficulty.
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
- Grade is saved on the profile, but question difficulty scaling by grade still needs to be connected to each quiz bank.
- The timer's pause control pauses the countdown; the timer UI currently uses the same button to resume only after restarting the session. This needs a follow-up polish pass.

These are explicit remaining tasks, not features that should be assumed complete.


## Recent updates
- Learning Games now show a round-results screen with score out of 5, percentage, and coin reward.
- Added four premium scenic wallpapers: Mountain Sunrise (180 coins), Alpine Lake (220), Enchanted Forest (250), and Desert Dunes (200).
