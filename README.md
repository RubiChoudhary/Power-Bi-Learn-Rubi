# Power-Bi-Learn-Rubi

Learn Rubi is a self-paced Next.js Data Analytics & Power BI platform with 144 interactive lessons across 10 subjects, visual diagrams, a hands-on Practice Zone, an Interview Prep hub (367 interview questions & 274 quick checks), and 8 real-world portfolio projects.

## Prerequisites

- **Node.js** 20+ and **npm**
- **PostgreSQL** database running locally (or a hosted PostgreSQL URL)

## Local Setup

1. **Install dependencies** (also runs `prisma generate` via `postinstall`):

   ```bash
   npm install
   ```

2. **Configure environment variables**:

   Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   Update `DATABASE_URL` in `.env` with your PostgreSQL connection string:

   ```env
   DATABASE_URL="postgresql://postgres:YOUR_LOCAL_PASSWORD@localhost:5432/learn_rubi_dev?schema=public"
   APP_URL="http://localhost:3000"
   REQUIRE_EMAIL_VERIFICATION="false"
   ```

3. **Run database migrations and seed the curriculum**:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

4. **(Optional) Bootstrap an Admin account**:

   Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_NAME` in `.env`, then run:

   ```bash
   npm run auth:bootstrap-admin
   ```

5. **Start the development server**:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Walkthrough

1. **Sign up / Sign in**: Create a learner account from the UI (with `REQUIRE_EMAIL_VERIFICATION="false"`, sign-in works immediately without an email provider), or sign in with the bootstrapped admin account.
2. **Learning Library (`/library`)**: Browse the 10 subjects, filter lessons, open any lesson to view visual diagrams, track reading progress, bookmark lessons, and take knowledge-check quizzes.
3. **Practice Zone (`/practice`)**: Try hands-on exercises across Excel, SQL, Python, Statistics, Power BI, and DAX.
4. **Interview Prep (`/interviews`)**: Practice interview questions, quick checks, and timed mock interviews.
5. **Portfolio Projects (`/projects`)**: Track project checklists and submit portfolio work.
6. **Achievements & Profile (`/achievements`, `/profile`)**: View unlocked badges, streaks, and progress stats.
7. **Admin Dashboard (`/admin`)**: (Admin account only) Manage curriculum content, users, announcements, and platform analytics.
