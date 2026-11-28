# BARACA Client Feedback Portal

A responsive two-step anonymous post-treatment feedback website with a protected admin dashboard.

## Included
- `index.html` — client-facing feedback form (all 8 questions from the supplied BARACA form)
- `admin.html` — administrator login, dashboard, response detail view, search, CSV export
- `styles.css` — responsive premium navy/teal design
- `app.js` — form logic and submission
- `admin.js` — authentication and dashboard logic
- `config.js` — Supabase project URL and public anon key (you must fill these in)
- `supabase-setup.sql` — database tables and Row Level Security policies

## Setup (one time)

1. Create a Supabase project at https://supabase.com/.
2. In Supabase, open **SQL Editor**, create a new query, paste all of `supabase-setup.sql`, and run it.
3. In Supabase **Project Settings → API**, copy the Project URL and the `anon` / publishable public key.
4. Open `config.js` and replace:
   - `PASTE_SUPABASE_PROJECT_URL_HERE`
   - `PASTE_SUPABASE_ANON_PUBLIC_KEY_HERE`
   Do not use the `service_role` key in browser code.
5. In Supabase **Authentication → Users**, create an admin user with an email and a strong password. Disable public sign-ups if the project setting allows it.
6. Copy that user's UUID from the Users page. In SQL Editor run:
   `insert into public.admin_users (user_id) values ('YOUR-ADMIN-USER-UUID');`
7. Test locally by opening `index.html` using a local static server, or deploy the whole folder to Vercel.
8. On Vercel, import the GitHub repository containing these files. The project is static: set Framework Preset to **Other**, Build Command blank, Output Directory `.` (or leave the default if it detects static files). Deploy.
9. Test a sample submission, then sign in at `/admin.html` and confirm the response appears.

## Important privacy/security notes
- The client form intentionally does not request name, registration number, phone, or email.
- Public visitors can insert feedback only. They cannot select or read stored submissions.
- Only UUIDs listed in `admin_users` can read feedback through the dashboard.
- Never expose a Supabase `service_role` key in frontend code or GitHub.
- This form may contain sensitive treatment-related information. BARACA should approve the privacy notice, retention period, access list, and applicable legal/compliance requirements before collecting real client responses. Restrict admin accounts to designated staff and use a strong unique password.
- The form does not include CAPTCHA or abuse throttling. For a high-traffic public launch, add server-side rate limiting / CAPTCHA before production use.
- Back up the Supabase database according to the organisation's policy.

## Notes about the source form
The supplied document contains English and Bengali text, but parts of the Bengali text are stored in a legacy font encoding and do not extract cleanly. The website uses the readable English wording and concise Bengali labels/headings where appropriate. Please have BARACA review the Bengali wording before public launch.
