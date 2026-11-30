# FAMILY — private family database

This project is built for ONE real family. No random/demo family records are preloaded. Data is stored in Supabase PostgreSQL and read/written through its API. Vercel hosts the frontend.

## Setup
1. Create a project at https://supabase.com.
2. In Supabase SQL Editor run `supabase/schema.sql`.
3. In Project Settings → API copy Project URL and the public `anon` key.
4. Put them in `config.js`. Never use the `service_role` key in frontend code.
5. In Supabase Authentication → Users create your email/password account.
6. Copy its UUID, then run SQL:
   `insert into public.profiles (id, display_name, role) values ('YOUR-UUID', 'Muhammadnofiy', 'owner');`
7. Sign in with your email/password.

## Teacher access
Create a separate Auth user for the teacher, copy the UUID, and run:
`insert into public.profiles (id, display_name, role) values ('TEACHER-UUID', 'Teacher', 'reviewer');`
Reviewer can view data; only owner can change it. Disable public signups in Supabase. Never share your own password.

## Add your family
After login use Oila a’zolari → Yangi a’zo. Carefully enter the actual details. Chat-provided personal details are intentionally not seeded automatically, so you can verify before saving them.

## Preview
Install Node.js, open this folder in terminal and run `npx serve .`; open the local URL it prints. Or use VS Code Live Server. Opening index.html directly as file:// may block JavaScript modules.

## Deploy to Vercel
Push files to a private GitHub repository. Import it at https://vercel.com/new. Choose Other; leave build command empty and set output directory to `.`. Deploy. In Supabase Authentication URL Configuration add the Vercel URL to Site URL and Redirect URLs.

## Security
- Row Level Security is enabled.
- Owner: read/write. Reviewer: read-only.
- Never expose service_role key.
- Use strong passwords and MFA if available.
- Do not store passwords, passport numbers, precise home addresses or highly sensitive data.
- Media page is a setup placeholder; configure a private Storage bucket and signed URLs before uploading documents.

## Implemented in this starter
Email/password auth, owner/reviewer roles, member create/read/update/delete, achievements and goals create/read, education and work views, dashboard counts, dark/light theme, language selector.
Planned extensions: full translation on every page, family tree editor, private file upload, PDF/Excel reports, editable family history, comprehensive audit triggers.
