# Srinivas Jewellery & Works • Setup

Run all commands from the folder containing package.json. For an existing Cloudinary installation, use the next section. Only an empty, new Supabase project needs first-time SQL.

## Existing installation on Windows

1. Keep the previous working folder. Extract this entire archive to a new folder and open it in PowerShell. Do not merge node_modules, .next, local records or previous source files.
2. To test against the existing connected services, privately copy just your previous .env.local into this new root. Keep the same Supabase URL, anon key, service role key, owner UUID and email, Cloudinary cloud name, key and secret. Preserve WHATSAPP and use your exact SITE_URL. Keep INDEX_SITE=no. Never share these values.
3. Your existing shop row already supports the new optional JSON fields. No SQL is required. Do not run the migration or seed again. The optional database/check-existing.sql is read-only. Back up the row before any connected changes. Avoid concurrent saves from older versions.
4. Use a fresh PowerShell process without fixture environment variables. For connected mode, skip local.ps1. Run the following commands.

```powershell
npm.cmd ci
npm.cmd run test:cloud
npm.cmd run test:model
npm.cmd run build
npm.cmd start
```

5. Open the origin matching SITE_URL exactly. Connected owner cookies require a secure context. Use HTTPS for connected owner access. If your browser refuses a secure cookie on loopback, use the disposable fixture mode below for local testing. Do not weaken cookie settings. Connected saves change actual services. This package does not deploy anything.

## Offline preview and connected data

Fixture mode is separate from your Supabase records and Cloudinary account. The seeded designs and blank rates appear on a fresh fixture run. No sign-up or cloud keys are required. The test owner signs in only with the password printed by the launcher. The contact page loads a Google map only on request. Phone and map links can leave the app.

Keep your existing Supabase project and owner settings. Keep production credentials outside source control.

## Windows PowerShell (recommended for Nani)

Install Node.js 24 with npm. Open PowerShell in the extracted project folder. Use a disposable local copy; do not upload local environment values to Vercel.

```powershell
npm.cmd ci
.\local.ps1
npm.cmd run build
npm.cmd start
```

If the execution policy blocks the local script, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` in this PowerShell window only, then run `.\local.ps1` again. This changes only the current session. The script prints the random local owner password and sets process-only environment variables. Open http://127.0.0.1:3000 and http://127.0.0.1:3000/admin; sign in as `owner@example.test` using the printed password. The local WhatsApp number is fictional. Keep the terminal open; Ctrl+C stops the server. Never expose the local server or use these values in production. Windows PowerShell commands are documented; native Windows execution was not verified in this Linux environment. On a machine with 8 GB RAM, close other large programs before building.

## Local walkthrough

Use Node 24, npm and a disposable unpacked copy. From its root run

```sh
npm ci
source local.sh
echo "$LOCAL_PASSWORD"
npm run build
npm start
```

Open http://127.0.0.1:3000 and /admin with owner@example.test and the printed random password. Bash local.sh creates process-only credentials. Local changes persist in .shop and .media. Use a fresh extraction to reset. The local WhatsApp destination is fictional. Never expose the local server, forward its port, publish its data or use these settings on hosting. To run checks from the same shell, start the server in the background, then run npx playwright install chromium and npm test. Set CHROME to a system Chromium path if preferred. Tests mutate disposable fixtures. Run npm run capture before npm test on a fresh fixture to generate WebP evidence.

## Configuring Cloudinary for the first time

1. Extract this ZIP to a separate folder. Privately copy your current .env.local to that folder. Do not send it to anyone, commit it, overwrite it with .env.example or paste credentials into chat.
2. Keep SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, OWNER_UUID and OWNER_EMAIL unchanged. Keep SITE_URL and your other site settings. Only the variables from .env.example are needed. Keep INDEX_SITE=no for testing. No schema change or repeat seed is needed for an initialized database.
3. If you already have working credentials, keep them. Otherwise sign in to the Cloudinary Console. Select the intended product environment and copy its cloud name. Open Settings → API Keys for that same environment. Generate a named key pair for this server or use a dedicated existing pair. Reveal the matching secret privately. No unsigned preset, payment upgrade or custom domain is required by the code.
4. Add the following three lines privately, filling in the values after the equals signs. Use the cloud name alone, without a URL. Do not set CLOUDINARY_URL or use NEXT_PUBLIC_ for credentials.

```dotenv
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

5. Stop any previous process. Open a fresh PowerShell window so local fixture variables are absent. Use npm.cmd ci and npm.cmd run test:cloud for the offline check. To continue testing without online writes, follow the fixture instructions above in a disposable copy. For a connected staging server, use npm.cmd run build and npm.cmd start without local.ps1. Use HTTPS with SITE_URL set to the exact external origin for secure owner cookies. Connected saves modify the configured services. Use a separate staging environment for trial uploads.
6. When authorized, sign in at /admin and save a non-private test photo. Check both media public IDs end in -480 and -1600 in Cloudinary, then confirm display, replacement and deletion. Only the public delivery URL is sent to the browser. An existing storage library is not automatically copied. If any previous hosted images exist, migrate both variants with matching public IDs before switching. Static reference images require no transfer.

See [Cloudinary Node configuration](https://cloudinary.com/documentation/node_integration), [uploads](https://cloudinary.com/documentation/node_image_and_video_upload) and [deletion](https://cloudinary.com/documentation/image_upload_api_reference#destroy_method).

## First-time production setup only

1. Create a fresh Supabase project and disable public signups and anonymous sign-ins. Create exactly one confirmed owner by email and set a strong password. Substitute the Auth UUID for OWNER_UUID in `database/migration.sql`, run it once in the SQL editor and then execute `database/seed.sql`. This inserts only reference designs and empty rates. Omit `database/seed.sql` for a blank catalogue and instead insert one shop row with id 1 and JSON data {"products":[],"rates":["","",""],"updated":null,"garbage":[]}.
2. Set Supabase Auth Site URL to the exact HTTPS origin without a trailing slash. Configure the Reset Password email template link as `{{ .SiteURL }}/admin#{{ .TokenHash }}`. Test SMTP, one-time recovery and expired links on staging. Use a one-hour access-token lifetime. The owner signs in again after approximately 58 minutes. Logout clears the cookie and revokes refresh access. An already copied access token could remain valid until expiry.
3. Complete the Cloudinary steps above. Keep the API secret in server environment settings only.
4. Create an independent Vercel Next.js project. Set each variable in .env.example through encrypted environment settings. SITE_URL must match the site's exact origin, including scheme and port where needed. Use Supabase API project URL, anon key and server-only service role key. Match OWNER_EMAIL and OWNER_UUID to Auth and migration. Use separate staging resources and a stable staging hostname. Never set LOCAL_FIXTURES, LOCAL_TOKEN or LOCAL_PASSWORD on Vercel. Never prefix secrets with NEXT_PUBLIC_. Use npm ci and npm run build. Do not cache HTML or API responses upstream.
5. Keep INDEX_SITE=no for this demo. Leave out any previous tracking or site-verification settings. The contact links can open real services. Use test destinations and avoid sending messages during verification.
