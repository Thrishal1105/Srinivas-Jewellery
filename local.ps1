# Run only in a disposable local project folder, not in production.
$ErrorActionPreference = 'Stop'
$env:LOCAL_FIXTURES = '1'
$env:SITE_URL = 'http://127.0.0.1:3000'
$env:WHATSAPP = '12025550123'
$env:LOCAL_PASSWORD = (& node -e "console.log(require('node:crypto').randomBytes(12).toString('hex'))").Trim()
if ($LASTEXITCODE -ne 0 -or -not $env:LOCAL_PASSWORD) { throw 'Node.js is required.' }
$env:LOCAL_TOKEN = (& node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))").Trim()
if ($LASTEXITCODE -ne 0 -or -not $env:LOCAL_TOKEN) { throw 'Could not create local token.' }
Write-Host 'Local admin email: owner@example.test'
Write-Host "Local password: $env:LOCAL_PASSWORD"
Write-Host 'Keep this PowerShell session open. Run npm.cmd run build and npm.cmd start.'
