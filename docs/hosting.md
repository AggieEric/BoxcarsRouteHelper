# Hosting on Fly.io

The existing files are served as they are by nginx in a small container. There is no build step, and the
pages, scripts and data files stay separate.

- `Dockerfile` copies the three pages and their assets into the nginx image. The unused `Strap.html` and
  `Bootswatch.html` are left out.
- `fly.toml` runs one small machine that stops when idle, so the first visit after a quiet spell is slower.
  Set `min_machines_running = 1` to keep it running all the time.

File names are case-sensitive on Linux, unlike on Windows and most Macs. Links must match file names exactly.

## Test locally

Then open <http://localhost:8090>.

```bash
docker build -t boxcars . && docker run --rm -p 8090:80 boxcars
```

## First deploy

Choose an app name and region in `fly.toml`, then:

```bash
fly auth login
fly launch --copy-config --no-deploy
fly deploy --ha=false
```

`--ha=false` asks for one machine instead of two.

## Later deploys

Merging to `master` deploys the site. GitHub runs the browser tests first and deploys only if they pass, then checks
that the live site matches. Changes that don't affect the site, such as docs, don't deploy. The results are on the
repository's **Actions** tab, where **Deploy** also has a button to run it by hand.

To deploy from your own computer instead:

```bash
fly deploy
```

### The deploy token

GitHub deploys with a Fly token stored in the repository's `FLY_API_TOKEN` secret. It can manage only this app and
expires after a year. To create or replace it, without showing it on screen:

```bash
fly tokens create deploy -a boxcars-route-helper -x 8760h | gh secret set FLY_API_TOKEN --repo AggieEric/BoxcarsRouteHelper
```

`fly tokens list -a boxcars-route-helper` shows when it expires. Remove old ones with `fly tokens revoke <id>`.

Planned improvements are in the [backlog](backlog.md).
