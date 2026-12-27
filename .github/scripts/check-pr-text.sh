#!/usr/bin/env bash
# Checks the commits in $RANGE and the pull request's title and description
# against "Commits and pull requests" in AGENTS.md.
set -uo pipefail

types='feat|fix|refactor|chore|docs|test|perf|style|build|ci|revert'
attribution='^claude-session:|claude\.ai/code/session|^co-authored-by:.*(claude|anthropic|codex|openai|copilot|cursor)|generated with \[?(claude|codex)'
failed=0

fail() {
    echo "::error::$1"
    failed=1
}

check() {
    local source="$1" subject="$2" body="$3" limit="$4"

    if ! grep -qE "^($types)!?: [^ ]" <<<"$subject"; then
        fail "$source must look like '<type>: <summary>' with no scope. Types: ${types//|/, }. Got: $subject"
    fi
    if ((${#subject} > limit)); then
        fail "$source is ${#subject} characters; keep it to $limit so GitHub shows it whole, and move the detail to the body."
    fi
    if grep -qiE "$attribution" <<<"$subject"$'\n'"$body"; then
        fail "$source contains agent attribution (a session link, co-author trailer or 'generated with' line). Remove it."
    fi
}

while IFS= read -r commit; do
    check "Commit ${commit:0:7}" "$(git show -s --format=%s "$commit")" "$(git show -s --format=%b "$commit")" 72
done < <(git rev-list --no-merges "$RANGE")

# the squash merge adds " (#123)" to the title, so it gets less room than a commit
check 'The pull request title' "$PR_TITLE" "$PR_BODY" 65
if [[ -z "${PR_BODY//[[:space:]]/}" ]]; then
    fail 'The pull request description is empty. Use the commit bodies.'
fi

((failed)) || echo 'Commits, title and description follow the conventions.'
exit "$failed"
