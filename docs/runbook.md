# Runbook

What to do when something goes wrong with the live site or its deploys.

## Automatic deploys fail because the Fly token expired

GitHub deploys with a Fly token stored in the repository's `FLY_API_TOKEN` secret. The current one expires on
**December 31, 2027**. The live site keeps running when it expires, but new changes stop reaching it.

### Symptoms

- On GitHub's **Actions** tab, a **Deploy** run passes its tests but fails at the `flyctl deploy` step with an
  authorization or token error.
- The live site still shows the version from before the merge.

### Confirm

```bash
fly tokens list -a boxcars-route-helper
```

The token named `flyctl deploy token` has an `EXPIRES AT` date in the past or a `REVOKED AT` date. If it's still valid,
the cause is something else: read the failed run's log.

### Fix

You need `fly` and `gh`, signed in to accounts that manage the Fly app and the GitHub repository. If either command
says you aren't signed in, run `fly auth login` or `gh auth login` first.

1. Create a new token that lasts a year and send it straight to GitHub. It replaces the old secret and is never shown.

   ```bash
   fly tokens create deploy -a boxcars-route-helper -x 8760h | gh secret set FLY_API_TOKEN --repo AggieEric/BoxcarsRouteHelper
   ```

2. Deploy what's on `master`.

   ```bash
   gh workflow run fly-deploy.yml --repo AggieEric/BoxcarsRouteHelper --ref master
   ```

   Or on GitHub: **Actions → Deploy → Run workflow**.

3. Check that the run passes on the **Actions** tab. Its last step confirms that the live site matches `master`.

4. If the old token hasn't expired yet, revoke it. Get its ID from `fly tokens list -a boxcars-route-helper`, and be
   careful not to pick the new one.

   ```bash
   fly tokens revoke <id>
   ```

5. Update the expiry date at the top of this section.

### If the site must be updated right away

Deploying from your own computer uses your Fly login, not the token. From an up-to-date `master` with no local changes:

```bash
fly deploy
```

### Prevent it

Do the same steps shortly before the token expires.
