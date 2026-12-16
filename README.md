# PromptGallery

Self-hosted web gallery for AI-generated images and their prompts. Point it at a
directory of images with matching same-basename `.txt` prompt files and it builds a
searchable thumbnail gallery with a detail view, one-click prompt copying, and
server-side parsing of Stable Diffusion generation metadata (model, sampler, steps,
CFG scale, seed, size) from extra renders.

![Gallery](docs/screenshot-gallery.png)

## Features

- **Directory import** — drop a folder; images pair with same-basename `.txt` files.
  Pairing is directory-scoped (`sub/city.png` pairs with `sub/city.txt`, never a
  parent's `city.txt`). Unpaired files are reported as `skipped`, never guessed.
- **Auto-resize** — primary images capped at 1280 px, gallery thumbnails at 512 px.
  Output format follows the source alpha channel: PNG for transparent images,
  JPEG (q82) otherwise.
- **Gallery UI** — live client-side search across prompts and file names, light/dark
  theme toggle persisted per browser, responsive layout (desktop + mobile screens).
- **Detail view** — full-size image, prompt text, and copy buttons for the positive
  prompt, negative prompt, or everything at once.
- **Extras + metadata parsing** — attach extra renders to any item. Originals are
  stored byte-for-byte (only a 320 px thumbnail is generated), and generation
  metadata is parsed **server-side**:
  - *AUTOMATIC1111 / Forge*: `parameters` in PNG `tEXt`/`zTXt`/`iTXt` chunks, or
    EXIF `UserComment` in JPEG/WebP saves (via `exifr`).
  - *ComfyUI*: embedded `workflow`/`prompt` JSON (`KSampler*`, `CheckpointLoader*`
    nodes).
  - Extracted fields: positive/negative prompt, model, sampler, steps, CFG scale,
    seed, image size, and the source format. Items with nothing embedded report
    "No embedded metadata".
- **Docker-ready** — multi-stage build on [Docker Hardened Images](https://hub.docker.com/u/dhi)
  (`dhi.io/node:22`), non-root runtime (uid 1000), shell-free healthcheck; Compose
  files for running the published image or building locally, both with a
  bind-mounted data directory.
- **Vanilla stack** — Express 4 + `sharp` + `multer` backend; zero-framework
  frontend; Tailwind v3 with the compiled `public/app.css` committed (no Tailwind
  needed at runtime or in the image).

## Quick start (Docker)

```bash
git clone https://github.com/nakedlittlezombie/sdpromptlibrary.git
cd sdpromptlibrary
cp .env.example .env        # adjust HOST_PORT / HOST_DATA_DIR if needed
docker compose up -d
```

`docker-compose.yml` runs the published image `nakedzombie/sdpromptlibrary`
from Docker Hub — no build step. Update with `docker compose pull &&
docker compose up -d`.

Open <http://localhost:3000>. The library lives in `./data` on the host
(bind-mounted to `/app/data`). The host directory must be writable by **uid 1000**,
the container's non-root user:

```bash
chown -R 1000:1000 ./data
```

### Build locally (development)

`docker-compose-dev.yml` builds `nakedzombie/sdpromptlibrary` from the working
tree instead of pulling it — handy for testing changes before publishing:

```bash
docker compose -f docker-compose-dev.yml up -d --build
```

> The dev build's base images come from `dhi.io` (Docker Hardened Images). If
> pulls fail with an authorization error, authenticate first:
> `docker login dhi.io`.

## Configuration

`docker compose` reads `.env` from the project directory automatically:

| Variable | Default | Purpose |
| --- | --- | --- |
| `HOST_PORT` | `3000` | Host port mapped to the container's port 3000. |
| `HOST_DATA_DIR` | `./data` | Host directory bind-mounted to `/app/data`. |

Container-side environment variables (set in `docker-compose.yml`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Listen port inside the container. |
| `DATA_DIR` | `/app/data` | Library storage location inside the container. |

Plain Docker without Compose:

```bash
docker build -t nakedzombie/sdpromptlibrary .
docker run -d --name promptgallery -p 3000:3000 -v "$PWD/data:/app/data" \
  nakedzombie/sdpromptlibrary
```

## Local development

Requires Node.js 22+ (the container runs Node 22).

```bash
npm install
npm start                    # http://localhost:3000
```

Frontend styles are compiled with the Tailwind v3 CLI; `public/app.css` is
pre-built and committed, so this is only needed when you change markup/styles:

```bash
npm run build:css            # one-off minified build
npm run watch:css            # rebuild on change
```

Demo/test data (a photo folder with paired/unpaired `.txt` files and three extra
renders exercising A1111, ComfyUI, and no-metadata paths):

```bash
node scripts/make-test-data.js   # regenerates testdata/
```

## Usage

1. **Import a directory** — use the upload control and pick a folder. Each image
   becomes an item; a same-basename `.txt` in the *same directory* becomes its
   prompt. The response reports `imported`, `withDescription`, `skipped`, `errors`.
2. **Browse** — search filters cards live; click a card for the detail view.
3. **Copy prompts** — buttons copy the positive prompt, negative prompt, or the
   full text to the clipboard.
4. **Attach extras** — upload additional renders (variants, upscales, other
   settings) to an item. Their embedded generation metadata is parsed and shown
   next to each extra; originals are preserved exactly as uploaded.

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | `{ ok, items }` — liveness + item count. |
| `GET` | `/api/items` | All items (gallery order, newest first). |
| `GET` | `/api/items/:id` | One item with its extras. |
| `POST` | `/api/upload` | Multipart directory upload. The client sends each file's `webkitRelativePath` as the multipart filename (preserved via `multer` `preservePath`). Returns `{ imported, withDescription, skipped, errors }`. |
| `POST` | `/api/items/:id/extras` | Multipart extra uploads for one item. Returns `{ created, errors }`. |

Static routes: `/` (app), `/app.css`, `/app.js`, `/media/*` (served images).

Item shape: `id`, `imageName`, `sourcePath`, `txtName`, `prompt`, `width`,
`height`, `bytes`, `bytesLabel`, `createdAt`, `thumbUrl`, `imageUrl`, `extras[]`.
Each extra adds `fileName`, `imageUrl`, `thumbUrl`, `bytes`, and parsed `sdMeta`.

Upload limits: 64 MB per file; 5000 files per directory upload; 100 extras per
item (`server.js:51,59`).

## Storage layout

Everything the app owns lives under `DATA_DIR` (bind-mounted as `/app/data`):

```
data/
├── library.json            # item + extras index (written atomically)
├── tmp/                    # upload scratch, cleaned after processing
└── media/
    ├── items/              # resized primary images (≤1280 px), one per item
    ├── thumbs/             # gallery thumbnails (≤512 px)
    ├── extras/             # extra renders, original bytes
    └── extra-thumbs/       # extra thumbnails (≤320 px)
```

Backups = copy this one directory. The database is a JSON file; there is no
external service.

## Project structure

```
├── server.js               # Express app: routes, upload pipeline, resizing
├── lib/
│   ├── store.js            # library.json persistence (atomic writes)
│   └── sdmeta.js           # SD metadata parsing (A1111 / ComfyUI / EXIF)
├── public/
│   ├── index.html          # UI (Stitch-derived layout)
│   ├── app.js              # vanilla JS frontend
│   └── app.css             # compiled Tailwind (committed)
├── styles/input.css        # Tailwind source
├── scripts/make-test-data.js
├── testdata/               # regenerable fixtures for manual testing
├── design.md               # Stitch project reference for the screens
├── design-screens/         # fetched Stitch screens (desktop + mobile)
├── vendor/                 # SD Prompt Reader reference (metadata formats)
├── Dockerfile              # multi-stage, Docker Hardened Images
├── docker-compose.yml      # runs the published image; .env-configured port + bind mount
├── docker-compose-dev.yml  # builds the image locally (Docker Hardened Images)
└── .env.example            # HOST_PORT / HOST_DATA_DIR template
```

## Limitations

- Re-importing the same folder creates duplicate items — there is no dedup.
- Animated GIFs import as a static first frame.
- Primary images are stored **resized** (≤1280 px); originals are not kept.
  Extras are the exception — they keep their original bytes.
- Metadata depends on what the generator embedded; images without it simply show
  "No embedded metadata".

## Credits

- UI layout derived from [Stitch](https://stitch.google.com) design screens —
  project "PromptGallery Image Manager" (see `design.md`).
- Metadata formats follow the conventions parsed by
  [SD Prompt Reader](https://github.com/Koctopus/SD-Prompt-Reader); a reference
  page is vendored in `vendor/`.