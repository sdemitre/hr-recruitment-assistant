#!/usr/bin/env bash
# Publish expanded PRD + README into sdemitre/Manhattan-Sentinel.
# Requires GitHub auth with push access to that repo (e.g. `gh auth login` as the owner).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC_PRD="$ROOT/docs/symptom-reporting-nyc-PRD.md"
SRC_README="$ROOT/docs/symptom-reporting-nyc-README.md"
REPO="${MANHATTAN_SENTINEL_REPO:-sdemitre/Manhattan-Sentinel}"
BRANCH="${PUBLISH_BRANCH:-cursor/update-prd-readme}"
WORKDIR="$(mktemp -d)"
trap 'rm -rf "$WORKDIR"' EXIT

if [[ ! -f "$SRC_PRD" || ! -f "$SRC_README" ]]; then
  echo "Missing source docs under docs/" >&2
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  echo "GitHub CLI is not authenticated. Run: gh auth login" >&2
  exit 1
fi

strip_delivery_comment() {
  python3 - "$1" <<'PY'
import re, sys
from pathlib import Path
text = Path(sys.argv[1]).read_text()
text = re.sub(r"^<!--.*?-->\n*", "", text, count=1, flags=re.S).lstrip("\n")
if not text.endswith("\n"):
    text += "\n"
sys.stdout.write(text)
PY
}

echo "Cloning $REPO..."
gh repo clone "$REPO" "$WORKDIR/repo" -- --depth 1
cd "$WORKDIR/repo"
git checkout -b "$BRANCH"

strip_delivery_comment "$SRC_PRD" > PRD.md
strip_delivery_comment "$SRC_README" > README.md

git add PRD.md README.md
if git diff --cached --quiet; then
  echo "No changes to publish (Manhattan-Sentinel already up to date)."
  exit 0
fi

git -c user.name="${GIT_AUTHOR_NAME:-Cursor Agent}" \
    -c user.email="${GIT_AUTHOR_EMAIL:-cursoragent@cursor.com}" \
    commit -m "$(cat <<'MSG'
Update PRD and README for Symptom Reporting NYC.

Replace the short stubs with the expanded product docs aligned
to the current intake, dashboard, cluster rules, and privacy model.
MSG
)"

git push -u origin "$BRANCH"
PR_URL="$(gh pr create --repo "$REPO" --base main --head "$BRANCH" \
  --title "Update PRD and README for Symptom Reporting NYC" \
  --body "$(cat <<'BODY'
## Summary
- Replace stub `PRD.md` with the expanded Symptom Reporting NYC PRD (intake, dashboard, cluster rules, data model, privacy, acceptance criteria, roadmap)
- Replace stub `README.md` with the expanded product README

Source copies live in [hr-recruitment-assistant](https://github.com/sdemitre/hr-recruitment-assistant) under `docs/symptom-reporting-nyc-PRD.md` and `docs/symptom-reporting-nyc-README.md`.

## Test plan
- [ ] Diff `PRD.md` against the live `index.html` / `app.js` intake and cluster logic
- [ ] Confirm README run instructions and feature list still match the static app
BODY
)")"

echo "Opened: $PR_URL"
