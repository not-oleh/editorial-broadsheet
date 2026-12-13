#!/bin/sh
# Regenerates skills/editorial-broadsheet/base.layered.css from base.css. Run after every edit to base.css.
# Tokens and element resets go in @layer base (where Tailwind's preflight lives), components in @layer components,
# and @keyframes at top level, so Tailwind utilities still win.
set -e
cd "$(dirname "$0")/../skills/editorial-broadsheet"
comp_marker='^\/\* ---------- COMPONENTS ---------- \*\/$'
kf_marker='^\/\* ---------- KEYFRAMES ---------- \*\/$'
[ "$(grep -c "$comp_marker" base.css)" = 1 ] || { echo "base.css needs exactly one COMPONENTS marker" >&2; exit 1; }
[ "$(grep -c "$kf_marker" base.css)" = 1 ] || { echo "base.css needs exactly one KEYFRAMES marker" >&2; exit 1; }
{
  echo '/* GENERATED from base.css by scripts/build-layered.sh. Do not edit by hand.'
  echo '   base.css split into cascade layers, for restyling a whole existing app (Tailwind utilities still win). */'
  echo '@layer base {'
  sed "/$comp_marker/,\$d" base.css
  echo '}'
  echo '@layer components {'
  sed -n "/$comp_marker/,/$kf_marker/{/$kf_marker/d;p;}" base.css
  echo '}'
  sed -n "/$kf_marker/,\$p" base.css
} > "${1:-base.layered.css}"
