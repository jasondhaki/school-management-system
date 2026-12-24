# School Management System

A web app for running a school's daily work, from admissions to fees, with an AI copilot that answers questions from the school's own data.

## Features

- **People:** student, teacher and staff profiles in one directory
- **Admissions:** an enrolment form and application review
- **Academics:** subjects and a gradebook
- **Attendance and discipline** records
- **Timetables** for classes and teachers
- **Finance:** invoices, payments and fee tracking
- **Communication:** announcements and messages
- **Analytics** for students, teachers and parents
- **AI copilot:** ask about students, attendance, fees and more in plain English. It can only read, and only from an approved list of tables.

## Tech stack

| Part | Tool |
| --- | --- |
| Framework | Next.js 16, React 19, TypeScript |
| Interface | Tailwind CSS 4, shadcn/ui, Recharts |
| Database and sign-in | Supabase |
| AI copilot | Vercel AI SDK, Gemini |

## Getting started

You need Node.js 20.9 or newer, a Supabase project and a Gemini API key.

```bash
git clone https://github.com/jasondhaki/school-management-system.git
cd school-management-system
npm install
```

1. In the Supabase SQL editor, run `supabase/schema.sql`, then `module1_update.sql` to `module8_update.sql` in order, then `auth_update.sql`.
2. Create a user in Supabase Auth and add their ID to the `admin_users` table. Only admins can use the app.
3. Add these to `.env.local`:

| Variable | Needed for |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Database and sign-in |
| `SUPABASE_SERVICE_ROLE_KEY` | Server actions. Keep it secret. |
| `GOOGLE_GENERATIVE_AI_API_KEY` | AI copilot |

4. Start the app:

```bash
npm run dev
```

To add demo data (70 students and 30 staff):

```bash
node --env-file=.env.local scripts/seed-people.mjs
```

Each run adds a new set, so run it only once.

## Project structure

```
src/app/          Pages, the copilot route, sign-in and enrolment form
src/components/   Interface components
src/lib/          Server actions, Supabase clients and shared options
scripts/          Demo data
supabase/         Database setup files
```
