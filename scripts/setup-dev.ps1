$ErrorActionPreference = 'Stop'
$backendPath = Join-Path $PSScriptRoot '../backend'
$targetPath = Join-Path $backendPath '.env'
if (Test-Path -LiteralPath $targetPath) { throw 'backend/.env already exists. Edit that file to adjust the development configuration.' }
$randomBytes = New-Object byte[] 32
$rng = [Security.Cryptography.RandomNumberGenerator]::Create()
$rootBytes = New-Object byte[] 32
$pgBytes = New-Object byte[] 32
try {
    $rng.GetBytes($randomBytes)
    $rng.GetBytes($rootBytes)
    $rng.GetBytes($pgBytes)
} finally { $rng.Dispose() }
$pgSecret = [BitConverter]::ToString($pgBytes).Replace('-', '').ToLowerInvariant()
$rootSecret = [BitConverter]::ToString($rootBytes).Replace('-', '').ToLowerInvariant()
$dbSecret = [BitConverter]::ToString($randomBytes).Replace('-', '').ToLowerInvariant()
$template = [IO.File]::ReadAllText((Join-Path $backendPath '.env.example'))
$template = $template.Replace('POSTGRES_PASSWORD=', "POSTGRES_PASSWORD=$pgSecret")
$template = $template.Replace('MYSQL_PASSWORD=', "MYSQL_PASSWORD=$dbSecret")
$template = $template.Replace('MYSQL_ROOT_PASSWORD=', "MYSQL_ROOT_PASSWORD=$rootSecret")
$template = $template.Replace("TEST_DATABASE_URL=", "TEST_DATABASE_URL=mysql://writepath:${dbSecret}@127.0.0.1:53306/writepath_test")
$template = $template -replace '(?m)^DATABASE_URL=', "DATABASE_URL=mysql://writepath:${dbSecret}@127.0.0.1:53306/writepath_dev"
[IO.File]::WriteAllText($targetPath, $template)
Write-Host 'Created backend/.env with local development and test database settings.'

