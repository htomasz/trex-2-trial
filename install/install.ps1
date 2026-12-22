# Trail — instalator tarczy dla Amazfit T-Rex 2 (Windows)
#
# Co robi:
#   1. pobiera Node.js do folderu %LOCALAPPDATA%\trail-watchface (bez uprawnień administratora),
#   2. instaluje tam narzędzie Zepp (zeus-cli),
#   3. pyta, co zainstalować: tarczę (kolor / monochrom) albo dodatek Trail Pozycja (pozycja GPS),
#   4. uruchamia "zeus preview", które pokazuje kod QR do zeskanowania w aplikacji Zepp.
#
# Nic nie jest instalowane w systemie. Żeby wszystko usunąć, skasuj folder %LOCALAPPDATA%\trail-watchface.

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$ToolsDir = if ($env:TRAIL_TOOLS_DIR) { $env:TRAIL_TOOLS_DIR } else { Join-Path $env:LOCALAPPDATA 'trail-watchface' }
$RepoDir = Split-Path -Parent $PSScriptRoot
# zeus-cli loads ES modules with require(), which needs 22.12 (keep in sync with install.sh)
$NodeMinVersion = [version]'22.12'
# Node.js is pinned and checked against these SHA-256 sums (from nodejs.org/dist/<version>/SHASUMS256.txt).
# Update with: node tools/pin-node.mjs <version>  (keep in sync with install.sh)
$NodeVersion = 'v22.23.5'
$NodeSha256 = @{
  'win-arm64' = 'c1856817f611738c77534efbff8a5a17990593eab24046bc8d2c23a77a160d13'
  'win-x64' = '4a191082e9706866830379d577d2cc8a50c776fcd9436a8d061b063ed0d9a0e3'
}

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
    return [version](& $exe -p 'process.versions.node') -ge $NodeMinVersion
  } catch { return $false }
}

function Install-Node {
  $arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'x64' }
  $name = "node-$NodeVersion-win-$arch"
  Title "Pobieram Node.js $NodeVersion (jednorazowo, ok. 30 MB)…"
  # a new, private temporary folder for every download (nothing else can swap the file in between)
  $tmp = Join-Path $env:TEMP ("trail-" + [guid]::NewGuid().ToString('N'))
  New-Item -ItemType Directory -Path $tmp | Out-Null
  $zip = Join-Path $tmp "$name.zip"
  try {
    Invoke-WebRequest "https://nodejs.org/dist/$NodeVersion/$name.zip" -OutFile $zip -UseBasicParsing
  } catch {
    Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
    Fail "nie udało się pobrać Node.js ($name). Sprawdź internet."
  }
  $actual = (Get-FileHash $zip -Algorithm SHA256).Hash.ToLowerInvariant()
  if ($actual -ne $NodeSha256["win-$arch"]) {
    Remove-Item $tmp -Recurse -Force
    Fail 'plik Node.js ma złą sumę kontrolną (uszkodzony albo podmieniony). Nic nie zostało zainstalowane.'
  }
  $nodeDir = Join-Path $ToolsDir 'node'
  if (Test-Path $nodeDir) { Remove-Item $nodeDir -Recurse -Force }
  Expand-Archive $zip -DestinationPath $ToolsDir -Force
  Rename-Item (Join-Path $ToolsDir $name) 'node'
  Remove-Item $tmp -Recurse -Force
  Say "Node.js $NodeVersion gotowy (suma kontrolna zgodna)."
}

New-Item -ItemType Directory -Force -Path $ToolsDir | Out-Null
Title 'Trail – tarcza dla Amazfit T-Rex 2'

$systemNode = (Get-Command node -ErrorAction SilentlyContinue).Source
# TRAIL_FORCE_NODE_DOWNLOAD skips the system Node.js (CI uses it to test the checksum check)
# a system Node.js is used only when it is new enough AND has npm.cmd next to it (version managers may not)
$systemNpm = if ($systemNode) { Join-Path (Split-Path -Parent $systemNode) 'npm.cmd' } else { $null }
if (-not $env:TRAIL_FORCE_NODE_DOWNLOAD -and (Test-Node $systemNode) -and (Test-Path $systemNpm)) {
  $nodeDir = Split-Path -Parent $systemNode
} else {
  $nodeDir = Join-Path $ToolsDir 'node'
  if (-not (Test-Node (Join-Path $nodeDir 'node.exe'))) { Install-Node }
}
$env:Path = "$nodeDir;$env:Path"

# zeus-cli with every package it needs, exactly as in install\zeus\package-lock.json: "npm ci" checks the sha512 sum of
# each one and stops on any difference. Installed again only when the lockfile changes (a new Trail version).
$zeusDir = Join-Path $ToolsDir 'zeus'
$zeusSrc = Join-Path $PSScriptRoot 'zeus'
$zeus = Join-Path $zeusDir 'node_modules\.bin\zeus.cmd'
$zeusLock = Join-Path $zeusSrc 'package-lock.json'
if (-not (Test-Path $zeusLock)) { Fail 'brak folderu install\zeus\. Rozpakuj całe archiwum.' }
$zeusSum = (Get-FileHash $zeusLock -Algorithm SHA256).Hash
$zeusMark = Join-Path $zeusDir 'installed.sha256'
$zeusReady = (Test-Path $zeus) -and (Test-Path $zeusMark) -and ((Get-Content $zeusMark -TotalCount 1) -eq $zeusSum)
if (-not $zeusReady) {
  Title 'Instaluję narzędzie Zepp (zeus-cli)…'
  New-Item -ItemType Directory -Force -Path $zeusDir | Out-Null
  if (Test-Path $zeusMark) { Remove-Item $zeusMark }
  Copy-Item (Join-Path $zeusSrc 'package.json'), $zeusLock -Destination $zeusDir -Force
  & (Join-Path $nodeDir 'npm.cmd') ci --prefix $zeusDir --ignore-scripts --no-audit --no-fund --loglevel=error | Out-Null
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path $zeus)) { Fail 'nie udało się zainstalować zeus-cli. Sprawdź internet i spróbuj ponownie.' }
  Set-Content $zeusMark $zeusSum
}

if ($env:TRAIL_DRY_RUN) {
  # used by CI: check the setup, skip the watch part
  $zeusPkg = Get-Content (Join-Path $ToolsDir 'zeus\node_modules\@zeppos\zeus-cli\package.json') -Raw | ConvertFrom-Json
  Say "node $(& (Join-Path $nodeDir 'node.exe') -v), zeus-cli $($zeusPkg.version)"
  & $zeus --version | Out-Null
  if ($LASTEXITCODE -ne 0) { Fail 'zeus-cli nie działa.' }
  foreach ($v in 'color', 'mono') {
    if (-not (Test-Path (Join-Path $RepoDir "faces\$v\app.json"))) { Fail 'brak folderu faces\' }
  }
  if (-not (Test-Path (Join-Path $RepoDir 'apps\pozycja\app.json'))) { Fail 'brak folderu apps\pozycja\' }
  Title 'Test instalatora OK'
  exit 0
}

Title 'Co zainstalować?'
Say '1) Tarcza Trail – kolor'
Say '2) Tarcza Trail – monochrom'
Say '3) Trail Pozycja – dodatek: pozycja GPS dużymi cyframi (guzik z pinezką na stronie TEREN)'
Say '   Dodatek instaluje się osobno, po tarczy: uruchom instalator drugi raz i wybierz 3.'
$choice = Read-Host '  Wpisz 1, 2 lub 3 i naciśnij Enter [1]'
$dir = switch ($choice) { '2' { 'faces\mono' } '3' { 'apps\pozycja' } default { 'faces\color' } }

Title 'Zanim zeskanujesz kod QR:'
Say '• Zegarek musi być połączony z telefonem w aplikacji Zepp.'
Say '• Włącz tryb dewelopera: Zepp → Profil → Ustawienia → O aplikacji → stuknij 7 razy w logo Zepp.'
Say '• Za pierwszym razem otworzy się przeglądarka – zaloguj się kontem Zepp (tym samym co w telefonie).'
Say '• Jeśli pojawi się pytanie o urządzenie, wybierz T-Rex 2.'
Say '• Potem: Zepp → Profil → Ustawienia → Tryb dewelopera → Skanuj i zeskanuj kod QR z tego okna.'
Read-Host '  Naciśnij Enter, żeby kontynuować' | Out-Null

Set-Location (Join-Path $RepoDir $dir)
& $zeus preview
