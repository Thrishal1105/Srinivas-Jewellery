# k6 Scalability & Load Testing (`tests/load/`)

## Authorized Usage & Environment Rules
- **Remote Supabase Free Tier:** Strictly bounded to `10` VU calibration -> max `50` VU smoke/calibration only. Never run `100`, `500`, or `1,000` VU tests against remote free-tier Supabase.
- **Full `100` / `500` / `1,000` VU Stress Tiers:** Must execute only against an isolated local/staging full-stack environment (or approved non-production staging tier) seeded with `100` / `300` / `500` synthetic products.

## Commands
```powershell
# Controlled 10-VU calibration against local Next.js start server
$env:K6_BASE_URL="http://127.0.0.1:3100"; $env:K6_VUS="10"; $env:K6_DURATION="30s"; k6 run tests/load/browsing-workload.js

# Higher tiers (isolated staging only)
$env:K6_VUS="50";  $env:K6_DURATION="60s"; k6 run tests/load/browsing-workload.js
$env:K6_VUS="100"; $env:K6_DURATION="60s"; k6 run tests/load/browsing-workload.js
```
