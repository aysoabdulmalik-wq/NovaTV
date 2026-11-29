$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Definition
$version = 'v7.0'
$dist = Join-Path $root 'dist'
$stage = Join-Path $dist "NovaTV-$version"
$zip = Join-Path $dist "NovaTV-$version.zip"

Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Path $stage -Force | Out-Null
New-Item -ItemType Directory -Path $dist -Force | Out-Null

$files = @(
  'server.py', 'launch.ps1', 'README.md', 'LICENSE',
  'requirements.txt', 'CHANGELOG.md', 'PUBLISH.md', '.gitignore', 'build-release.ps1'
)
$dirs = @('web', 'preview')

foreach ($name in $files) {
  $src = Join-Path $root $name
  if (Test-Path -LiteralPath $src) {
    Copy-Item -LiteralPath $src -Destination $stage -Force
  } else {
    Write-Warning "Missing file: $name"
  }
}
foreach ($name in $dirs) {
  $src = Join-Path $root $name
  if (Test-Path -LiteralPath $src) {
    Copy-Item -LiteralPath $src -Destination $stage -Recurse -Force
  } else {
    Write-Warning "Missing folder: $name"
  }
}

$items = Get-ChildItem -LiteralPath $stage -Force
Compress-Archive -Path $items.FullName -DestinationPath $zip -Force
Write-Host "Release ready: $zip"
