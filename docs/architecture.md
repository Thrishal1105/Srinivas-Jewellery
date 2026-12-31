# Architecture

Next server renders public pages on demand. Owner requests use Supabase Auth and PostgreSQL. Sharp produces WebP variants for signed server-side Cloudinary uploads. Local mode isolates writes.

Pages Router uses one server-rendered bilingual catch-all plus one JSON management endpoint. Public requests use a server-only read client and return catalogue and rates. Owner mutations carry an HttpOnly SameSite Strict cookie, require matching POST Origin and verify the Auth user before using their JWT under RLS. Supabase service role stays on the server. Local mode requires an explicit flag and loopback origin and is disabled on Vercel.

Each save uses a revision check. New photos get random immutable keys. Failed validation attempts cleanup before commit. Old keys go into a retry queue in the same database update that detaches them. Delete retries are idempotent. If commit outcome is ambiguous, preserve new blobs. Reconcile unreferenced objects after a grace period against a fresh shop snapshot and backups before manual cleanup. Keep backups of both services. Public pages read fresh state on navigation or refresh. Already open tabs are not live subscriptions.

Cloudinary receives two pre-compressed files through the official Node SDK. Each public ID matches the media UUID key plus a size suffix without the extension. Uploads disable overwrite. Cleanup skips active keys and requests CDN invalidation. Missing assets count as deleted. If a request times out before acknowledgement, reconcile orphaned uploads manually after checking current database records.

The five-section workspace shares the owner-only endpoint. The server validates settings, limits media mutations to stored keys and newly encoded files, and checks all product references before deletion. A replacement uploads both new variants before switching links. Pending cleanup covers acknowledged writes. The public page props exclude the unattached library and deletion queue. No enquiry form data is stored. WhatsApp receives a message draft only after the visitor submits the form.
