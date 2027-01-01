---
name: branch-close
description: Finish a branch of the planner. Checks for private details, tests and builds it, updates the documentation and screenshots, reviews the code, then pushes and opens the pull request. Use when the user asks to close the branch or to open its pull request. Only the user decides to close; a subagent never runs this.
---

# Close a branch

Begin by outputting exactly:

```
"Goodbye, I'm gonna miss you. You had such a good potential. But then again, all good things must come to an end." — Q
```

There is no CI, and merging to `main` can update the live site, so these checks are the only ones the change gets. Report a check that couldn't run as **not run**, never as passed. After fixing anything in steps 2 to 5, commit it and repeat from step 2.

## 1. Check the branch

```sh
git fetch --prune
git status -sb
git log origin/main..HEAD --oneline
git rev-list --count HEAD..origin/main
gh pr view --json number,isDraft,state,url
```

- **On `main`, or nothing to commit or propose:** stop and say so.
- **Uncommitted changes:** commit those that belong to this work. Ask about any others.
- **Behind `origin/main`:** recommend merging it in first, and let the user decide.
- **A pull request is already open:** update it in step 7 instead of making another.

Read the brief in `.claude/branches/` whose `branch:` matches. Without one, work from the conversation.

## 2. Look for private details

The repository is public, and so is its history. Count the added lines that contain a value from `.env.local`, without printing the values:

```sh
git log -p origin/main..HEAD | grep '^+' | grep -cFf <(sed 's/^[^=]*=//; s/["\r]//g' .env.local | grep -E '.{8,}')
```

It must print 0. Skip it if there is no `.env.local`. Then read `git log -p origin/main..HEAD`, commit messages included, for:

- keys, tokens, email addresses and phone numbers;
- anything from a real calendar: names, titles, places, or dates and times that match a real event. Sample events, tests and `docs/` must be invented, not disguised copies.

If you find any, **stop before pushing**. A later commit that removes it isn't enough, because it stays in the history: agree with the user how to rewrite the unpushed commits.

## 3. Update the documentation

Read `README.md` and `CLAUDE.md` against the changes.

| Changed | Check |
| --- | --- |
| Anything people see or do | README: **See the year**, **Troubleshooting** |
| What is stored, sent or asked for | README: **Private by design** |
| Setup, settings or environment variables | README setup steps, `.env.example`, `netlify.toml` |
| Something people might customise | README: **Make it yours** |
| How the code fits together, or a trap for the next change | `CLAUDE.md` |
| `PlannerEvent` or `SavedYear` | The number in `cache.ts`'s `STORAGE_KEY` |
| A new `problem` key | `MESSAGES` in `App.svelte` |

If the look or the sample events changed, retake the README screenshots and look at all three:

```sh
python .claude/skills/branch-close/scripts/screenshots.py docs
```

## 4. Test and build

```sh
npm run check
npm test
npm run build
python .claude/skills/branch-close/scripts/screenshots.py
```

- `check` must finish with no errors **and no warnings**.
- New logic in `src/lib` should have a test in `tests/`. If it doesn't, add one or say why not.
- The last command builds the sample planner and fails if the page scrolls at 1704×822. It needs Python with Playwright. It can run beside the dev server. Skip it if step 3 has just run it on the same code.
- For changes to sign-in, fetching or the saved copy, build with made-up IDs to a temporary `--outDir` and use Playwright to replace Google's script and API. Cover a first sign-in, reopening, an expired token, Refresh, signing out and losing access. Real Google sign-in stays the user's check.

## 5. Review the code

For more than a small change, run `/code-review`. Skip it for documentation or styling alone, and say so. Fix real bugs; take judgement calls to the user.

## 6. Finish the brief

Tick what was met, with the evidence, and leave the rest unticked with the reason. Add a short **Looking back**: whether the objective was met, and one thing worth doing differently next time. Set `status: closed`. This stays private on this computer.

Anything left for later needs a home that outlives the pull request. Suggest a GitHub issue, and create it only if the user agrees, because issues are public too.

## 7. Push and open the pull request

```sh
git push -u origin HEAD
gh pr create --base main --title "<under 70 characters>" --body-file -
```

The body has three parts: **What changes**, **Worth knowing** (privacy, limits, anything left for later; leave it out if empty) and **Testing**, where only what ran and passed is ticked. Include "Tried with a real Google account" unticked whenever sign-in, fetching or the saved copy changed. Write nothing from the private brief that shouldn't be public. End with the session's attribution lines.

Never merge it: that is the user's decision.

## 8. Report

Give the link, what passed, what was not run, and what the user should try before merging. Remind them that merging can update the live site, and to say "merged" afterwards so that `/branch-merged` can tidy up.
