#!/usr/bin/env bash
# Kliknij dwukrotnie, żeby zainstalować tarczę Trail na zegarku (macOS).
cd "$(dirname "$0")" && bash install/install.sh
echo
read -r -p "Gotowe. Naciśnij Enter, żeby zamknąć okno." _
