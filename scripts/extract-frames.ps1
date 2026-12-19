# Turn the hero video into WebP frames (Windows PowerShell version).
# Usage:  powershell -ExecutionPolicy Bypass -File scripts\extract-frames.ps1 hero.mp4 [-Fps 20] [-Width 1440] [-Quality 72]
param(
  [Parameter(Mandatory = $true, Position = 0)][string]$Video,
  [int]$Fps = 20,
  [int]$Width = 1440,
  [int]$Quality = 72
)

$ErrorActionPreference = 'Stop'

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
  Write-Host 'ffmpeg was not found. Install it with:  winget install Gyan.FFmpeg' -ForegroundColor Yellow
  Write-Host 'Then close and reopen PowerShell and run this again.' -ForegroundColor Yellow
  exit 1
}
if (-not (Test-Path $Video)) { Write-Host "Video not found: $Video" -ForegroundColor Red; exit 1 }

$root = Join-Path $PSScriptRoot '..\public'
$mFps = [Math]::Max(8, [int]($Fps / 2))

function Make-Set($name, $fps, $width, $q) {
  $out = Join-Path $root $name
  if (Test-Path $out) { Remove-Item $out -Recurse -Force }
  New-Item -ItemType Directory -Path $out | Out-Null
  & ffmpeg -hide_banner -loglevel error -i $Video `
    -vf "fps=$fps,scale=${width}:-2:flags=lanczos" `
    -c:v libwebp -quality $q -compression_level 6 `
    (Join-Path $out 'f_%04d.webp')
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed for $name" }
  $count = (Get-ChildItem $out -Filter 'f_*.webp').Count
  $json = '{"count": ' + $count + ', "fps": ' + $fps + ', "width": ' + $width + '}'
  [IO.File]::WriteAllText((Join-Path $out 'manifest.json'), $json, (New-Object Text.UTF8Encoding($false)))
  Write-Host "  ${name}: $count frames"
}

Write-Host 'Extracting frames...'
Make-Set 'frames' $Fps $Width $Quality
Make-Set 'frames-m' $mFps 810 ($Quality - 6)
Write-Host 'Done. Now run: npm run dev'
