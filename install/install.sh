#!/usr/bin/env bash
# Trail — instalator tarczy dla Amazfit T-Rex 2 (macOS i Linux)
#
# Co robi:
#   1. pobiera Node.js do folderu ~/.trail-watchface (bez uprawnień administratora),
#   2. instaluje tam narzędzie Zepp (zeus-cli),
#   3. pyta o wersję tarczy (kolor / monochrom),
#   4. uruchamia "zeus preview", które pokazuje kod QR do zeskanowania w aplikacji Zepp.
#
# Nic nie jest instalowane w systemie. Żeby wszystko usunąć, skasuj folder ~/.trail-watchface.
# TRAIL_DRY_RUN=1 sprawdza tylko przygotowanie narzędzi (używane w CI).
set -euo pipefail

TOOLS_DIR="${TRAIL_TOOLS_DIR:-$HOME/.trail-watchface}"
REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NODE_MIN_MAJOR=22
ZEUS_CLI_VERSION=1.10.3 # keep in sync with install.ps1 and .github/workflows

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
  local major
  major="$("$bin" -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
  [ "$major" -ge "$NODE_MIN_MAJOR" ]
}

install_node() {
  local platform version url tmp
  platform="$(detect_platform)"
  bold "Pobieram Node.js (jednorazowo, ok. 30 MB)…"
  local index
  index="$(curl -fsSL https://nodejs.org/dist/index.json)" || fail "brak połączenia z nodejs.org. Sprawdź internet."
  version="$(printf '%s' "$index" | grep -o '"version":"v[0-9.]*"[^}]*"lts":"[A-Za-z]*"' |
    sed -n '1s/.*"version":"\(v[0-9.]*\)".*/\1/p')"
  [ -n "$version" ] || fail "nie udało się sprawdzić najnowszej wersji Node.js. Sprawdź połączenie z internetem."
  url="https://nodejs.org/dist/${version}/node-${version}-${platform}.tar.gz"
  tmp="$(mktemp -d)"
  curl -fL --progress-bar "$url" -o "$tmp/node.tar.gz" || fail "nie udało się pobrać $url"
  rm -rf "$TOOLS_DIR/node"
  mkdir -p "$TOOLS_DIR/node"
  tar -xzf "$tmp/node.tar.gz" -C "$TOOLS_DIR/node" --strip-components=1
  rm -rf "$tmp"
  info "Node.js ${version} gotowy."
}

main() {
  need curl
  need tar
  mkdir -p "$TOOLS_DIR"

  echo
  bold "Trail – tarcza dla Amazfit T-Rex 2"
  echo

  local node_bin
  if command -v node >/dev/null 2>&1 && node_ok "$(command -v node)"; then
    node_bin="$(command -v node)"
  else
    node_ok "$TOOLS_DIR/node/bin/node" || install_node
    node_bin="$TOOLS_DIR/node/bin/node"
  fi
  PATH="$(dirname "$node_bin"):$PATH"
  export PATH

  if [ ! -x "$TOOLS_DIR/zeus/node_modules/.bin/zeus" ]; then
    bold "Instaluję narzędzie Zepp (zeus-cli)…"
    npm install --prefix "$TOOLS_DIR/zeus" --no-audit --no-fund --loglevel=error "@zeppos/zeus-cli@$ZEUS_CLI_VERSION" >/dev/null ||
      fail "nie udało się zainstalować zeus-cli."
  fi
  local zeus="$TOOLS_DIR/zeus/node_modules/.bin/zeus"

  if [ -n "${TRAIL_DRY_RUN:-}" ]; then  # used by CI: check the setup, skip the watch part
    info "node $(node -v), zeus-cli $(node -p "require('$TOOLS_DIR/zeus/node_modules/@zeppos/zeus-cli/package.json').version")"
    [ -f "$REPO_DIR/faces/color/app.json" ] && [ -f "$REPO_DIR/faces/mono/app.json" ] || fail "brak folderu faces/"
    bold "Test instalatora OK"
    return 0
  fi

  echo
  bold "Którą wersję tarczy zainstalować?"
  info "1) Kolor"
  info "2) Monochrom"
  local choice variant
  read -r -p "  Wpisz 1 lub 2 i naciśnij Enter [1]: " choice </dev/tty || choice=1
  case "${choice:-1}" in
    2) variant=mono ;;
    *) variant=color ;;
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

  cd "$REPO_DIR/faces/$variant"
  "$zeus" preview
}

main "$@"
