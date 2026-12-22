#!/usr/bin/env bash
# Trail — instalator tarczy dla Amazfit T-Rex 2 (macOS i Linux)
#
# Co robi:
#   1. pobiera Node.js do folderu ~/.trail-watchface (bez uprawnień administratora),
#   2. instaluje tam narzędzie Zepp (zeus-cli),
#   3. pyta, co zainstalować: tarczę (kolor / monochrom) albo dodatek Trail Pozycja (pozycja GPS),
#   4. uruchamia "zeus preview", które pokazuje kod QR do zeskanowania w aplikacji Zepp.
#
# Nic nie jest instalowane w systemie. Żeby wszystko usunąć, skasuj folder ~/.trail-watchface.
# TRAIL_DRY_RUN=1 sprawdza tylko przygotowanie narzędzi (używane w CI).
# TRAIL_FORCE_NODE_DOWNLOAD=1 zawsze pobiera Node.js (test sumy kontrolnej w CI).
set -euo pipefail

TOOLS_DIR="${TRAIL_TOOLS_DIR:-$HOME/.trail-watchface}"
REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NODE_MIN_MAJOR=22 # with NODE_MIN_MINOR: zeus-cli loads ES modules with require(), which needs 22.12 (sync with install.ps1)
NODE_MIN_MINOR=12
# Node.js is pinned and checked against these SHA-256 sums (from nodejs.org/dist/<version>/SHASUMS256.txt).
# Update with: node tools/pin-node.mjs <version>  (keep in sync with install.ps1)
NODE_VERSION=v22.23.5
node_sha256() {
  case "$1" in
    darwin-arm64) echo e7131995759b61a0170b646010d2ad35a5d37b4cb0d471f3e8317eac6f742f3d ;;
    darwin-x64) echo c53383238206b9ae4db23c5d8a63645e2e753bec8ab51a49cc81939aa64e9422 ;;
    linux-arm64) echo 8bd3dc69eee8f3f226315a80d7d1d4faccf217a4c8fae500168ac2e38f3bdba3 ;;
    linux-x64) echo c54118104acc524633b5abe106bbf44a53126ec8b4e5fa105cb92b5d7de8a1a1 ;;
  esac
}

bold() { printf '\033[1m%s\033[0m\n' "$*"; }
info() { printf '  %s\n' "$*"; }
fail() { printf '\n\033[31mBłąd:\033[0m %s\n' "$*" >&2; exit 1; }

need() { command -v "$1" >/dev/null 2>&1 || fail "brakuje programu '$1'. Zainstaluj go i uruchom instalator ponownie."; }

detect_platform() {
  local os arch
  case "$(uname -s)" in
    Darwin) os=darwin ;;
    Linux) os=linux ;;
    *) fail "nieobsługiwany system: $(uname -s). Na Windows użyj pliku Zainstaluj-Windows.bat." ;;
  esac
  case "$(uname -m)" in
    x86_64|amd64) arch=x64 ;;
    arm64|aarch64) arch=arm64 ;;
    *) fail "nieobsługiwany procesor: $(uname -m)" ;;
  esac
  echo "$os-$arch"
}

node_ok() {
  local bin="$1"
  [ -x "$bin" ] || return 1
  local major minor
  major="$("$bin" -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
  minor="$("$bin" -p 'process.versions.node.split(".")[1]' 2>/dev/null || echo 0)"
  [ "$major" -gt "$NODE_MIN_MAJOR" ] || { [ "$major" -eq "$NODE_MIN_MAJOR" ] && [ "$minor" -ge "$NODE_MIN_MINOR" ]; }
}

sha256_of() {
  if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | cut -d' ' -f1
  else shasum -a 256 "$1" | cut -d' ' -f1
  fi
}

install_node() {
  local platform url tmp expected actual
  platform="$(detect_platform)"
  expected="$(node_sha256 "$platform")"
  [ -n "$expected" ] || fail "brak sumy kontrolnej Node.js dla $platform."
  bold "Pobieram Node.js ${NODE_VERSION} (jednorazowo, ok. 30 MB)…"
  url="https://nodejs.org/dist/${NODE_VERSION}/node-${NODE_VERSION}-${platform}.tar.gz"
  tmp="$(mktemp -d)"
  curl --proto '=https' --tlsv1.2 -fL --progress-bar "$url" -o "$tmp/node.tar.gz" ||
    { rm -rf "$tmp"; fail "nie udało się pobrać $url. Sprawdź internet."; }
  actual="$(sha256_of "$tmp/node.tar.gz")"
  if [ "$actual" != "$expected" ]; then
    rm -rf "$tmp"
    fail "plik Node.js ma złą sumę kontrolną (uszkodzony albo podmieniony). Nic nie zostało zainstalowane."
  fi
  rm -rf "$TOOLS_DIR/node"
  mkdir -p "$TOOLS_DIR/node"
  tar -xzf "$tmp/node.tar.gz" -C "$TOOLS_DIR/node" --strip-components=1 --no-same-owner
  rm -rf "$tmp"
  info "Node.js ${NODE_VERSION} gotowy (suma kontrolna zgodna)."
}

# zeus-cli with every package it needs, exactly as in install/zeus/package-lock.json: "npm ci" checks the sha512 sum of
# each one and stops on any difference. Installed again only when the lockfile changes (a new Trail version).
install_zeus() {
  local dir="$TOOLS_DIR/zeus" src="$REPO_DIR/install/zeus" sum
  [ -f "$src/package.json" ] && [ -f "$src/package-lock.json" ] || fail "brak folderu install/zeus/. Rozpakuj całe archiwum."
  sum="$(sha256_of "$src/package-lock.json")"
  if [ -x "$dir/node_modules/.bin/zeus" ] && [ "$(cat "$dir/installed.sha256" 2>/dev/null)" = "$sum" ]; then return 0; fi
  bold "Instaluję narzędzie Zepp (zeus-cli)…"
  mkdir -p "$dir"
  rm -f "$dir/installed.sha256"
  cp "$src/package.json" "$src/package-lock.json" "$dir/"
  npm ci --prefix "$dir" --ignore-scripts --no-audit --no-fund --loglevel=error >/dev/null ||
    fail "nie udało się zainstalować zeus-cli. Sprawdź internet i spróbuj ponownie."
  echo "$sum" > "$dir/installed.sha256"
}

main() {
  need curl
  need tar
  mkdir -p "$TOOLS_DIR"

  echo
  bold "Trail – tarcza dla Amazfit T-Rex 2"
  echo

  local node_bin
  # TRAIL_FORCE_NODE_DOWNLOAD=1 skips the system Node.js (CI uses it to test the checksum check)
  # a system Node.js is used only when it is new enough AND has npm next to it
  # (some Linux packages ship node without npm; then the installer downloads its own copy)
  if [ -z "${TRAIL_FORCE_NODE_DOWNLOAD:-}" ] && command -v node >/dev/null 2>&1 && node_ok "$(command -v node)" &&
    command -v npm >/dev/null 2>&1; then
    node_bin="$(command -v node)"
  else
    node_ok "$TOOLS_DIR/node/bin/node" || install_node
    node_bin="$TOOLS_DIR/node/bin/node"
  fi
  PATH="$(dirname "$node_bin"):$PATH"
  export PATH

  install_zeus
  local zeus="$TOOLS_DIR/zeus/node_modules/.bin/zeus"

  if [ -n "${TRAIL_DRY_RUN:-}" ]; then  # used by CI: check the setup, skip the watch part
    info "node $(node -v), zeus-cli $(node -p "require('$TOOLS_DIR/zeus/node_modules/@zeppos/zeus-cli/package.json').version")"
    "$zeus" --version >/dev/null || fail "zeus-cli nie działa."
    [ -f "$REPO_DIR/faces/color/app.json" ] && [ -f "$REPO_DIR/faces/mono/app.json" ] || fail "brak folderu faces/"
    [ -f "$REPO_DIR/apps/pozycja/app.json" ] || fail "brak folderu apps/pozycja/"
    bold "Test instalatora OK"
    return 0
  fi

  echo
  bold "Co zainstalować?"
  info "1) Tarcza Trail – kolor"
  info "2) Tarcza Trail – monochrom"
  info "3) Trail Pozycja – dodatek: pozycja GPS dużymi cyframi (guzik z pinezką na stronie TEREN)"
  info "   Dodatek instaluje się osobno, po tarczy: uruchom instalator drugi raz i wybierz 3."
  local choice dir
  read -r -p "  Wpisz 1, 2 lub 3 i naciśnij Enter [1]: " choice </dev/tty || choice=1
  case "${choice:-1}" in
    2) dir=faces/mono ;;
    3) dir=apps/pozycja ;;
    *) dir=faces/color ;;
  esac

  echo
  bold "Zanim zeskanujesz kod QR:"
  info "• Zegarek musi być połączony z telefonem w aplikacji Zepp."
  info "• Włącz tryb dewelopera: Zepp → Profil → Ustawienia → O aplikacji → stuknij 7 razy w logo Zepp."
  info "• Za pierwszym razem otworzy się przeglądarka – zaloguj się kontem Zepp (tym samym co w telefonie)."
  info "• Jeśli pojawi się pytanie o urządzenie, wybierz T-Rex 2."
  info "• Potem: Zepp → Profil → Ustawienia → Tryb dewelopera → Skanuj i zeskanuj kod QR z tego okna."
  echo
  read -r -p "  Naciśnij Enter, żeby kontynuować… " _ </dev/tty || true

  cd "$REPO_DIR/$dir"
  "$zeus" preview
}

main "$@"
