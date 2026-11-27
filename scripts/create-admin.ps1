param([string]$Email = 'admin@writepath.local', [switch]$ResetPassword)
$ErrorActionPreference = 'Stop'

$password = Read-Host "New password for $Email (8-128 characters)" -AsSecureString
$confirmation = Read-Host 'Confirm new password' -AsSecureString
Push-Location (Join-Path $PSScriptRoot '../backend')
try {
  $credential = [pscredential]::new($Email, $password)
  $confirmed = [pscredential]::new($Email, $confirmation)
  $value = $credential.GetNetworkCredential().Password
  if ($value.Length -lt 8 -or $value.Length -gt 128 -or
      ![string]::Equals($value, $confirmed.GetNetworkCredential().Password, [StringComparison]::Ordinal)) {
    throw 'Enter matching passwords of 8-128 characters.'
  }

  $env:WRITEPATH_ADMIN_EMAIL = $Email
  $env:WRITEPATH_ADMIN_PASSWORD = $value
  if ($ResetPassword) {
    npm.cmd run admin:reset
  } else {
    npm.cmd run admin:create
  }
  if ($LASTEXITCODE -ne 0) { throw 'Admin command failed.' }
} finally {
  Remove-Item Env:WRITEPATH_ADMIN_EMAIL,Env:WRITEPATH_ADMIN_PASSWORD -ErrorAction SilentlyContinue
  $password.Dispose()
  $confirmation.Dispose()
  Pop-Location
}
