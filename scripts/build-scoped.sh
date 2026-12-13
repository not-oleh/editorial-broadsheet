#!/bin/sh
# Regenerates skills/editorial-broadsheet/base.scoped.css from base.css. Run after every edit to base.css.
# Optional arg: an absolute output path (scripts/check-css.sh uses it to compare without writing).
set -e
cd "$(dirname "$0")/../skills/editorial-broadsheet"
kf_marker='^\/\* ---------- KEYFRAMES ---------- \*\/$'
[ "$(grep -c "$kf_marker" base.css)" = 1 ] || { echo "base.css needs exactly one KEYFRAMES marker" >&2; exit 1; }
{
  echo '/* GENERATED from base.css by scripts/build-scoped.sh. Do not edit by hand.'
  echo '   base.css scoped to .eb, for a new UI inside an existing app: nothing outside .eb changes. */'
  # Keyframes stay global: @keyframes is not valid inside @scope
  sed -n "/$kf_marker/,\$p" base.css
  echo '@scope (.eb) {'
  sed "/$kf_marker/,\$d" base.css | sed \
    -e 's/:root {/:scope {/' \
    -e 's/^\( *\)body {/\1:scope {/' \
    -e 's/^\( *\)html {/\1:scope {/' \
    -e 's/\[data-theme="dark"\]/:is(:scope[data-theme="dark"], [data-theme="dark"] :scope)/g' \
    -e 's/\[data-format="edition"\]/:is(:scope[data-format="edition"], [data-format="edition"] :scope)/g'
  echo '}'
} > "${1:-base.scoped.css}"
