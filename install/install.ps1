# Trail — instalator tarczy dla Amazfit T-Rex 2 (Windows)
#
# Co robi:
#   1. pobiera Node.js do folderu %LOCALAPPDATA%\trail-watchface (bez uprawnień administratora),
#   2. instaluje tam narzędzie Zepp (zeus-cli),
#   3. pyta o wersję tarczy (kolor / monochrom),
#   4. uruchamia "zeus preview", które pokazuje kod QR do zeskanowania w aplikacji Zepp.
#
# Nic nie jest instalowane w systemie. Żeby wszystko usunąć, skasuj folder %LOCALAPPDATA%\trail-watchface.

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$ToolsDir = if ($env:TRAIL_TOOLS_DIR) { $env:TRAIL_TOOLS_DIR } else { Join-Path $env:LOCALAPPDATA 'trail-watchface' }
$RepoDir = Split-Path -Parent $PSScriptRoot
$NodeMinMajor = 22
$ZeusCliVersion = '1.10.3' # keep in sync with install.sh and .github/workflows

function Say([string]$text) { Write-Host "  $text" }
function Title([string]$text) { Write-Host ""; Write-Host $text -ForegroundColor Cyan }
function Fail([string]$text) {
  Write-Host ""
  Write-Host "Błąd: $text" -ForegroundColor Red
  exit 1
}

function Test-Node([string]$exe) {
  if (-not $exe -or -not (Test-Path $exe)) { return $false }
  try {
    $major = [int](& $exe -p "process.versions.node.split('.')[0]")
    return $major -ge $NodeMinMajor
  } catch { return $false }
}

function Install-Node {
  Title 'Pobieram Node.js (jednorazowo, ok. 30 MB)…'
  try {
    $index = Invoke-RestMethod 'https://nodejs.org/dist/index.json'
  } catch { Fail 'brak połączenia z nodejs.org. Sprawdź internet.' }
  $lts = $index | Where-Object { $_.lts } | Select-Object -First 1
  $arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'x64' }
  $name = "node-$($lts.version)-win-$arch"
  $zip = Join-Path $env:TEMP "$name.zip"
  try {
    Invoke-WebRequest "https://nodejs.org/dist/$($lts.version)/$name.zip" -OutFile $zip -UseBasicParsing
  } catch { Fail "nie udało się pobrać Node.js ($name)." }
  $nodeDir = Join-Path $ToolsDir 'node'
  if (Test-Path $nodeDir) { Remove-Item $nodeDir -Recurse -Force }
  Expand-Archive $zip -DestinationPath $ToolsDir -Force
  Rename-Item (Join-Path $ToolsDir $name) 'node'
  Remove-Item $zip -Force
  Say "Node.js $($lts.version) gotowy."
}

New-Item -ItemType Directory -Force -Path $ToolsDir | Out-Null
Title 'Trail – tarcza dla Amazfit T-Rex 2'

$systemNode = (Get-Command node -ErrorAction SilentlyContinue).Source
if (Test-Node $systemNode) {
  $nodeDir = Split-Path -Parent $systemNode
} else {
  $nodeDir = Join-Path $ToolsDir 'node'
  if (-not (Test-Node (Join-Path $nodeDir 'node.exe'))) { Install-Node }
}
$env:Path = "$nodeDir;$env:Path"

$zeus = Join-Path $ToolsDir 'zeus\node_modules\.bin\zeus.cmd'
if (-not (Test-Path $zeus)) {
  Title 'Instaluję narzędzie Zepp (zeus-cli)…'
  & (Join-Path $nodeDir 'npm.cmd') install --prefix (Join-Path $ToolsDir 'zeus') --no-audit --no-fund --loglevel=error "@zeppos/zeus-cli@$ZeusCliVersion" | Out-Null
  if (-not (Test-Path $zeus)) { Fail 'nie udało się zainstalować zeus-cli.' }
}

if ($env:TRAIL_DRY_RUN) {
  # used by CI: check the setup, skip the watch part
  $zeusPkg = Get-Content (Join-Path $ToolsDir 'zeus\node_modules\@zeppos\zeus-cli\package.json') -Raw | ConvertFrom-Json
  Say "node $(& (Join-Path $nodeDir 'node.exe') -v), zeus-cli $($zeusPkg.version)"
  foreach ($v in 'color', 'mono') {
    if (-not (Test-Path (Join-Path $RepoDir "faces\$v\app.json"))) { Fail 'brak folderu faces\' }
  }
  Title 'Test instalatora OK'
  exit 0
}

Title 'Którą wersję tarczy zainstalować?'
Say '1) Kolor'
Say '2) Monochrom'
$choice = Read-Host '  Wpisz 1 lub 2 i naciśnij Enter [1]'
$variant = if ($choice -eq '2') { 'mono' } else { 'color' }

Title 'Zanim zeskanujesz kod QR:'
Say '• Zegarek musi być połączony z telefonem w aplikacji Zepp.'
Say '• Włącz tryb dewelopera: Zepp → Profil → Ustawienia → O aplikacji → stuknij 7 razy w logo Zepp.'
Say '• Za pierwszym razem otworzy się przeglądarka – zaloguj się kontem Zepp (tym samym co w telefonie).'
Say '• Jeśli pojawi się pytanie o urządzenie, wybierz T-Rex 2.'
Say '• Potem: Zepp → Profil → Ustawienia → Tryb dewelopera → Skanuj i zeskanuj kod QR z tego okna.'
Read-Host '  Naciśnij Enter, żeby kontynuować' | Out-Null

Set-Location (Join-Path $RepoDir "faces\$variant")
& $zeus preview
