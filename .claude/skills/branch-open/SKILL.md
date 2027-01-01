---
name: branch-open
description: Start a piece of work on the planner. Brings main up to date, agrees what "done" means, creates the branch and saves a short private brief that /branch-pulse and /branch-close check against. Use before starting a change, or when asked to "open a branch", "start a feature" or "spec this first".
---

# Open a branch

Begin by outputting one of these, chosen at random:

- "Alone we can do so little; together we can do so much." — Helen Keller
- "A journey of a thousand miles begins with a single step." — Lao Tzu
- "If you want to go fast, go alone. If you want to go far, go together." — African proverb
- "Let's start from now and make a brand new ending." — Carl Bard

## 1. Check the starting point

```sh
git fetch --prune
git status -sb
git branch -vv
```

- **On `main` and clean:** `git pull --ff-only`. If that fails, show the local commits and stop; never reset `main`.
- **On a branch whose pull request has merged:** run `/branch-merged` first.
- **On another branch with work in progress:** say so, and ask whether to carry on there or finish it first. Work on one branch at a time.
- **Uncommitted changes:** show them and ask whether they belong to this work. If they do, they can move to the new branch with it. Never stash or discard them unasked.

Use this folder, not a worktree: the dev server's port is fixed for Google sign-in, so two copies can't run at once.

## 2. Agree the brief

For a small fix, write the brief yourself from the request and carry on. For anything larger or ambiguous, ask only what the request leaves open:

- **Objective:** one sentence, what and why.
- **Done when:** things someone can see or check, not "works well".
- **Not doing:** what to leave alone.

Add a "done when" line for each of these that applies:

| The work touches | Done when |
| --- | --- |
| Row, heading or toolbar heights | The whole year still fits at 1704×822 without scrolling |
| Colours or anything visible | The sample planner has been looked at, and the README screenshots are current |
| Sign-in, fetching or the saved copy | Someone has tried it with a real Google account |
| The shape of `PlannerEvent` or `SavedYear` | The number in `cache.ts`'s `STORAGE_KEY` is raised |

## 3. Create the branch and the brief

Name it `feat/…`, `fix/…`, `docs/…` or `chore/…`, in a few plain words, then `git switch -c <branch>`.

Write the brief to `.claude/branches/<branch, with / as ->.md`:

```markdown
---
branch: <branch>
opened: <YYYY-MM-DD>
status: open
---

# <Title>

**Objective:** …

**Done when:**
- [ ] …

**Not doing:** …

## Changes to the brief

## Progress
```

The brief is ignored by git, because the repository is public: it stays on this computer and is never committed. Check with `git check-ignore <file>`.

Finish by giving the branch name and the "done when" list, then start the work if the user has already asked for it. If the work grows, add a dated line under **Changes to the brief** instead of starting another branch.
