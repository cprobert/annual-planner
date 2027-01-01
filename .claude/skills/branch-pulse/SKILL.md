---
name: branch-pulse
description: Quick mid-branch check on the planner. Compares progress with the brief from /branch-open, using evidence, and decides whether to continue, change course or close. Use when asked to "pulse", "check progress", "are we drifting" or "is this ready to close".
---

# Pulse

Begin by outputting exactly:

```
"It is good to have an end to journey toward; but it is the journey that matters, in the end." — Ursula K. Le Guin
```

Keep this quick. The full checks belong to `/branch-close`.

1. **Read the brief** in `.claude/branches/` whose `branch:` matches `git branch --show-current`. On `main`, stop. With no brief, write one from the conversation as `/branch-open` describes, and mark it "written afterwards".
2. **See what has changed**, including uncommitted and new files: `git status --short` and `git diff --stat $(git merge-base origin/main HEAD)`.
3. **Run only what the changes need:**
   - Code: `npm run check` (no errors and no warnings) and `npm test`.
   - Anything visible: `python .claude/skills/branch-close/scripts/screenshots.py`, which writes to a temporary folder. Look at the pictures, and offer them to the user to judge.
   - Documentation only: nothing.
4. **Go through "Done when"**, marking each one met, partly met or not yet, with the evidence. A check that couldn't run is "not yet". Trying the real Google sign-in is always the user's check.
5. **Look for drift** from the objective and "Not doing". If the user agreed to the extra work, add a dated line under **Changes to the brief**. If not, ask.
6. **Decide:** continue, change course, or ready to close. Say why in a sentence, and add a dated line under **Progress**. Leave the tick boxes for `/branch-close`.
