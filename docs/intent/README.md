# Intent-driven development

We agree on what something should do, and why, before building it. Each step is reviewed before the next one starts.

1. **Design doc** (`docs/intent/<area>/design.md`): the problem, who it's for, the decisions and the reasons for them,
   what's out of scope, and open questions. No specs are written while a question that affects them is open.
2. **Atomic specs** (`docs/intent/<area>/specs.md`): one observable behavior each, so each can be built, tested and
   broken by itself.
3. **Calibrated tests:** every spec has at least one test, and that test has been shown to fail when the spec is broken.
4. **Code:** written to make the tests pass.

When behavior changes, change the design or spec first, then the tests, then the code.

## Writing a spec

```markdown
- [ ] **DEST-001** When both rolls are valid, the app shall show the destination city.
```

- `[ ]` means agreed but not built. `[x]` means built, tested and calibrated.
- Start with the condition, using "When" for an event or "While" for a state, then say what the app **shall** do.
- If it needs an "and" joining two behaviors that could fail separately, split it.
- Describe what a person can observe, not how the code does it.
- IDs are permanent. Never reuse or renumber them; to drop a spec, delete it and leave the gap.

## Calibrating a test

A test that has never failed might not be checking anything. For each spec, `tests/calibrate.py` holds a small deliberate
breakage. It makes that change in a temporary copy of the site and runs the tests. The spec is calibrated only if:

- at least one of its own tests fails, and
- every page still loads and at least one other test passes, so the breakage was specific and didn't just stop the site
  working.

```bash
python3 tests/run.py         # do the tests pass?
python3 tests/calibrate.py   # does every built spec have a test that catches it being broken?
```

GitHub runs both on every pull request and before each deploy.

## Areas

| Area | Design | Specs |
|---|---|---|
| Route helper | [design](helper/design.md) | [specs](helper/specs.md) |
