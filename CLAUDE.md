# BoxcarsRouteHelper

## Intent-driven development

Follow `docs/intent/README.md` for anything that changes behavior: agree on the design doc, then atomic specs, then write
calibrated tests, then code. Get Eric's review of the design and of the specs before moving on. Don't build from an
unanswered open question. Before opening a PR, run `python3 tests/run.py` and `python3 tests/calibrate.py`.

## Git workflow

The main branch is `master`. `origin` is `AggieEric/BoxcarsRouteHelper`.

- Do all work on a branch and open a pull request against `origin/master`. Don't commit directly to `master`.
- Merge a PR only by fast-forwarding `master` to the PR branch. No merge commits, squash merges or rebase merges.
- So a PR can be merged only when its branch is a direct descendant of `origin/master`. If `master` has moved on,
  rebase the branch onto `origin/master` and push it with `--force-with-lease` first.
- Don't use GitHub's merge button or `gh pr merge`: none of their methods is a true fast-forward. Merge from the
  command line, and GitHub marks the PR as merged once `master` is pushed:

```bash
git fetch origin
git merge-base --is-ancestor origin/master <branch>   # must succeed
git switch master
git merge --ff-only origin/master
git merge --ff-only <branch>
git push origin master
```

- Merge only when Eric asks.
- Merging deploys: GitHub tests and publishes `master` when the site changes. Merge only after the PR's tests pass.
