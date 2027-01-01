---
name: branch-merged
description: Tidy up after a planner pull request has been merged on GitHub. Confirms the merge, updates main, deletes the local branch and says what to check on the live site. Use when told "merged", "accepted and merged", "PR merged" or "tidy up after the merge".
---

# Branch merged

Begin by outputting exactly:

```
"The only thing that is constant is change." — Heraclitus
```

## 1. Confirm the merge

Take the branch from `git branch --show-current`. On `main`, take it from the conversation or ask.

```sh
git status --short
gh pr list --head <branch> --state all --json number,state,title,headRefOid,mergedAt
git rev-parse <branch>
```

Delete nothing, and say why, if:

- no pull request for the branch is `MERGED`;
- the branch's commit differs from the merged `headRefOid`, which means it has commits that weren't in the pull request. Show them with `git log <headRefOid>..<branch> --oneline`;
- there are uncommitted changes. Show them and ask.

## 2. Update main and delete the branch

```sh
git switch main
git pull --ff-only
git branch -d <branch>
git fetch --prune
```

- If the pull fails, `main` has commits that GitHub doesn't: show them and stop. Never reset or force-push `main`.
- If `-d` refuses because the pull request was squashed or rebased, use `git branch -D <branch>`. The checks in step 1 are what make that safe.
- GitHub deletes its own copy of the branch when a pull request merges.
- If `package-lock.json` changed, run `npm ci`. Stop the dev server first if you started it, or ask the user to, because Windows locks files in use.

Set `status: merged` in the branch's brief in `.claude/branches/`, and keep the file.

## 3. Report

Say which commit `main` is on and what was deleted. Then mention, if it applies:

- **The live site:** if Netlify deploys from `main`, the change will appear there in a few minutes. Name one thing to look for.
- **Sign-in or the saved copy changed:** whether each device will need to sign in or press Refresh once.
- **Left over:** unticked boxes in the pull request, and anything put off until later that has no GitHub issue.
