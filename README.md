# PromptGallery

Self-hosted gallery for AI-generated images. Upload a directory of images
paired with same-basename `.txt` prompt files; PromptGallery resizes the
images, shows a thumbnail gallery, and displays each prompt with a copy
button. Extra images attached to an item keep their original bytes, and their
embedded Stable Diffusion generation parameters (model, sampler, steps, CFG
scale, seed, size, positive/negative prompt) are parsed server-side and shown
in a metadata modal.

Base images: [Docker Hardened Images](https://www.docker.com/products/hardened-images/)
(`dhi.io/node`), non-root, no package manager in the runtime stage.

## Run with Docker Compose

```bash
docker compose up --build -d       # http://localhost:3000
docker compose logs -f promptgallery
docker compose down                # stop; data survives in the volume
```

### Volumes & configuration

| What | Where | Notes |
| --- | --- | --- |
| Data | bind mount `${HOST_DATA_DIR}` → `/app/data` | `library.json` + `media/` (items, thumbs, extras) + `tmp/`. The host directory must be writable by uid 1000, the container's non-root user: `chown -R 1000:1000 <HOST_DATA_DIR>`. |
| Config | environment variables | No config volume is needed: the app has no server-side config file (UI theme is per-browser `localStorage`). |

Copy `.env.example` to `.env` and adjust (docker compose reads `.env` automatically):

```bash
cp .env.example .env
```

| Env var (in `.env`) | Default | Purpose |
| --- | --- | --- |
| `HOST_PORT` | `3000` | Host port mapped to the container's port 3000. |
| `HOST_DATA_DIR` | `./data` | Host directory bind-mounted to `/app/data`. |

Container-side env vars (set in `docker-compose.yml`):

| Env var | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Listen port inside the container. |
| `DATA_DIR` | `/app/data` | Library storage location inside the container. |

Plain Docker (no compose):

```bash
docker build -t nakedzombie/sdpromptlibrary .
docker run -d --name promptgallery -p 3000:3000 -v "$PWD/data:/app/data" nakedzombie/sdpromptlibrary
```

### DHI registry auth

Pulling `dhi.io/*` images requires a Docker ID with DHI access:

```bash
docker login dhi.io
```

## Run locally (development)

```bash
npm install
npm run build:css        # Tailwind build; public/app.css is committed, so Docker runs don't need this
node server.js           # http://localhost:3000
```

Regenerate the sample library used for testing:

```bash
node scripts/make-test-data.js   # writes testdata/photos + testdata/extras
```

Then upload `testdata/photos` (directory upload, pairs `.txt` prompts) and
attach files from `testdata/extras` to an item (SD metadata parsing).