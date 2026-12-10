#!/usr/bin/env bash
# Replace the placeholder domain in canonical URLs, Open Graph tags, structured data,
# sitemap.xml and robots.txt with the real one.
# Usage:  bash tools/set-domain.sh https://www.kayibuehospital.com
set -euo pipefail
NEW="${1:-}"
if [[ ! "$NEW" =~ ^https://[a-zA-Z0-9.-]+$ ]]; then
  echo "Usage: bash tools/set-domain.sh https://www.example.com   (https, no trailing slash)"; exit 1
fi
OLD="https://YOUR-DOMAIN.example"
FILES=$(grep -rl --include='*.html' --include='*.xml' --include='*.txt' "$OLD" . || true)
[ -z "$FILES" ] && { echo "Placeholder not found — domain may already be set."; exit 0; }
for f in $FILES; do
  if sed --version >/dev/null 2>&1; then sed -i "s#${OLD}#${NEW}#g" "$f"; else sed -i '' "s#${OLD}#${NEW}#g" "$f"; fi
done
echo "Updated $(echo "$FILES" | wc -l | tr -d ' ') files to use $NEW"
