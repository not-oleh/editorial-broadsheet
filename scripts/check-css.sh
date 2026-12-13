#!/bin/sh
# Fails if any derived or inlined copy of base.css or edition.js has drifted.
cd "$(dirname "$0")/.."
status=0
tmp=$(mktemp)
scripts/build-scoped.sh "$tmp"
cmp -s "$tmp" skills/editorial-broadsheet/base.scoped.css || { echo "stale: skills/editorial-broadsheet/base.scoped.css (run scripts/build-scoped.sh)"; status=1; }
scripts/build-layered.sh "$tmp"
cmp -s "$tmp" skills/editorial-broadsheet/base.layered.css || { echo "stale: skills/editorial-broadsheet/base.layered.css (run scripts/build-layered.sh)"; status=1; }
rm -f "$tmp"
python3 - <<'PY' || status=1
import glob, sys
base = open('skills/editorial-broadsheet/base.css').read()
base_header = base.splitlines()[0]
edition = open('skills/editorial-broadsheet/edition.js').read()
edition_header = edition.splitlines()[0]

stale = []
for f in sorted(glob.glob('examples/**/*.html', recursive=True)):
    t = open(f).read()
    if base_header in t and base not in t:
        stale.append(f'stale CSS: {f} (re-inline skills/editorial-broadsheet/base.css)')
    if edition_header in t and edition not in t:
        stale.append(f'stale JS:  {f} (re-inline skills/editorial-broadsheet/edition.js)')
for msg in stale:
    print(msg)
sys.exit(1 if stale else 0)
PY
[ $status = 0 ] && echo "ok: all base.css and edition.js copies match"
exit $status
