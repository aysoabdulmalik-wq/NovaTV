$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent $MyInvocation.MyCommand.Definition
$port = 8731
$url = "http://127.0.0.1:$port/"

function Find-Python {
  $cmd = Get-Command python -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  $paths = @(
    "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe",
    "$env:LOCALAPPDATA\Programs\Python\Python311\python.exe",
    'C:\Program Files\Python312\python.exe',
    'C:\Program Files\Python311\python.exe'
  )
  foreach ($p in $paths) { if ($p -and (Test-Path $p)) { return $p } }
  return $null
}

function Find-Edge {
  $cmd = Get-Command msedge -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  $paths = @(
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
    "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe"
  )
  foreach ($p in $paths) { if ($p -and (Test-Path $p)) { return $p } }
  return $null
}

function Test-Server {
  try {
    $health = Invoke-RestMethod -Uri "$($url)api/health" -TimeoutSec 1
    return ($health.ok -eq $true)
  } catch {
    return $false
  }
}

$python = Find-Python
if (-not $python) {
  Write-Host 'NovaTV needs Python 3.10+ installed (check "Add Python to PATH" during setup).'
  Read-Host 'Press Enter to exit'
  exit 1
}

if (-not (Test-Server)) {
  Start-Process -FilePath $python -ArgumentList "`"$root\server.py`"" -WindowStyle Hidden
  for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Milliseconds 300
    if (Test-Server) { break }
  }
}

$edge = Find-Edge
if ($edge) {
  Start-Process -FilePath $edge -ArgumentList @(
    "--app=$url",
    '--window-size=1440,900',
    '--disable-features=Translate'
  )
} else {
  Start-Process $url
}
