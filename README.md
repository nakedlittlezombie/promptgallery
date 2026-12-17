# PromptGallery

Self-hosted web gallery for AI-generated images and their prompts. Point it at a
directory of images with matching same-basename `.txt` prompt files and it builds a
searchable thumbnail gallery with a detail view, one-click prompt copying, and
server-side parsing of Stable Diffusion generation metadata (model, sampler,
steps, CFG scale, seed, size) from extra renders. Everything is
password-protected: the first run prints a setup token to the logs, and the
first browser visit creates the single account.

![Gallery](docs/screenshot-gallery.png)

## Features

- **Directory import** — drop a folder; images pair with same-basename `.txt` files.
  Pairing is directory-scoped (`sub/city.png` pairs with `sub/city.txt`, never a
  parent's `city.txt`). Unpaired files are reported as `skipped`, never guessed.
  Pick the destination gallery (main library, an existing one, or a new one — the
  choice is remembered), and re-uploads are deduplicated: the same image with the
  same prompt is skipped, the same image with a different prompt imports as a new
  item. A floating banner tracks progress and the final count while you keep browsing.
- **Upload Generated** — bulk-file generated variants from a folder: each image's
  embedded SD prompt is matched against library item prompts (character-trigram
  Dice similarity); images at ≥ 90% similarity are filed as **child images
  (extras)** of their best match. Images without an embedded SD prompt — or
  without a ≥ 90% match — are ignored and counted in the banner.
- **Password protection** — first run prints a one-time setup token to the server
  logs; the first browser visit creates the single account (scrypt-hashed
  password). Sessions last 30 days. `/api/health` and the auth endpoints stay
  open; every other `/api` and `/media` route requires a session.
- **Galleries & organizing** — file items into galleries from the sidebar, star
  favorites and pin them to the top, multi-select cards (button beside the sort
  controls) to move or delete in bulk, and a trash view to restore or purge.
- **Auto-resize** — primary images capped at 1280 px, gallery thumbnails at 512 px.
  Output format follows the source alpha channel: PNG for transparent images,
  JPEG (q82) otherwise.
- **Gallery UI** — live client-side search across prompts and file names, light/dark
  theme toggle persisted per browser, responsive layout (desktop + mobile screens).
- **Detail view** — full-size image, prompt text, and copy buttons for the positive
  prompt, negative prompt, or everything at once. Items with embedded generation
  metadata get an **SD data** button showing the full parsed record; attached
  extras can be removed individually (originals and thumbnails deleted from disk).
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
git clone https://github.com/nakedlittlezombie/promptgallery.git
cd promptgallery
cp .env.example .env        # adjust HOST_PORT / HOST_DATA_DIR if needed
docker compose up -d
```

`docker-compose.yml` runs the published image `nakedzombie/promptgallery`
from Docker Hub — no build step. Update with `docker compose pull &&
docker compose up -d`.

Open <http://localhost:3000>. The library lives in `./data` on the host
(bind-mounted to `/app/data`). The host directory must be writable by **uid 1000**,
the container's non-root user:

```bash
chown -R 1000:1000 ./data
```

On first start the server prints a one-time **setup token** to its logs
(`docker compose logs`). The first browser visit asks for that token plus a
username and password — keep the token private; anyone holding it can claim the
account. Once the account exists the token is gone for good and later visits
just ask you to sign in.

### Build locally (development)

`docker-compose-dev.yml` builds `nakedzombie/promptgallery` from the working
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
docker build -t nakedzombie/promptgallery .
docker run -d --name promptgallery -p 3000:3000 -v "$PWD/data:/app/data" \
  nakedzombie/promptgallery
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

1. **First run** — open the app, enter the setup token from the server logs, and
   choose a username and password. Later visits ask you to sign in.
2. **Import a directory** — choose a destination (main library, an existing
   gallery, or a new one; the choice is remembered), then pick the folder. Each
   image becomes an item; a same-basename `.txt` in the *same directory* becomes
   its prompt. Re-uploading the same image with the same prompt skips it as a
   duplicate; a different prompt imports it as a new item.
3. **Browse** — search filters cards live; click a card for the detail view. Star
   favorites to pin them, and file items into galleries from the sidebar.
4. **Multi-select** — press the select button beside the sort controls, click the
   cards you want, then move them to a gallery or delete them.
5. **Copy prompts** — buttons copy the positive prompt, negative prompt, or the
   full text to the clipboard. Items with embedded SD metadata also get an
   **SD data** button with the full parsed generation record.
6. **Attach extras** — upload additional renders (variants, upscales, other
   settings) to an item. Their embedded generation metadata is parsed and shown
   next to each extra; originals are preserved exactly as uploaded, and any extra
   can be removed again.
7. **Upload Generated** — press the header button and pick a folder of generated
   renders. Each image's embedded SD prompt is compared against library prompts;
   images at ≥ 90% similarity are filed automatically as child images of their
   best-matching item. Images without an embedded prompt (or without a match)
   are skipped and counted in the banner.
8. **Trash** — deleted items land in the trash, where they can be restored or
   purged permanently.

## API

Everything except the auth and health endpoints requires the `pg_session` cookie.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | `{ ok, items }` — liveness + item count. Unauthenticated (Docker healthcheck). |
| `GET` | `/api/auth/status` | `{ hasUsers, authenticated, username }`. |
| `POST` | `/api/auth/setup` | `{ token, username, password }` — first-run account creation. 403 on a wrong token, 409 once an account exists. Rate-limited. |
| `POST` | `/api/auth/login` | `{ username, password }` — sets the 30-day session cookie. Rate-limited. |
| `POST` | `/api/auth/logout` | Ends the session. |
| `GET` | `/api/items` | All items (gallery order, newest first). |
| `GET` | `/api/items/:id` | One item with its extras and parsed `sdMeta`. |
| `POST` | `/api/upload` | Multipart directory upload. The client sends each file's `webkitRelativePath` as the multipart filename (preserved via `multer` `preservePath`). Optional `galleryId`/`galleryName` fields pick the destination. Returns `{ imported, withDescription, duplicates, skipped, errors, galleryId, galleryName }`. |
| `POST` | `/api/upload-generated` | Multipart upload of generated renders (same directory-upload limits). Each image's embedded SD prompt is matched against item prompts; matches ≥ 90% similarity are saved as extras of the best-matching item. Returns `{ filed, ignored, unmatched, skipped, errors }`. |
| `PATCH` | `/api/items/:id` | `{ galleryId }` — move an item into a gallery (`null` returns it to the main library). |
| `POST` | `/api/items/:id/favorite` | `{ favorite }` — set or clear the favorite star. |
| `DELETE` | `/api/items/:id` | Soft-delete an item into the trash. |
| `POST` | `/api/items/:id/restore` | Restore a trashed item. |
| `GET` | `/api/trash` | Trashed items. |
| `DELETE` | `/api/trash` | Permanently delete every trashed item and its files. |
| `GET` | `/api/galleries` | List galleries. |
| `POST` | `/api/galleries` | `{ name }` — create a gallery. |
| `DELETE` | `/api/galleries/:id` | Delete a gallery; its items return to the main library. |
| `POST` | `/api/items/:id/extras` | Multipart extra uploads for one item. Returns `{ created, errors }`. |
| `DELETE` | `/api/items/:id/extras/:extraId` | Remove one extra (original + thumbnail deleted from disk). |

Static routes: `/`, `/app.js`, `/app.css` (public); `/media/*` (session-only).

Item shape: `id`, `imageName`, `sourcePath`, `txtName`, `prompt`, `width`,
`height`, `bytes`, `bytesLabel`, `createdAt`, `fileCreatedAt`, `galleryId`,
`favorite`, `imageCount`, `deletedAt`, `thumbUrl`, `imageUrl`, `extras[]`;
`sdMeta` is included on the single-item endpoint. Each extra adds `fileName`,
`imageUrl`, `thumbUrl`, `bytes`, and (on the detail endpoint) parsed `sdMeta`.

Upload limits: 64 MB per file; 5000 files per directory upload; 100 extras per
item (`server.js:54,62`).

## Storage layout

Everything the app owns lives under `DATA_DIR` (bind-mounted as `/app/data`):

```
data/
├── auth.json               # account (scrypt hash) + one-time setup token
├── library.json            # item + gallery index (written atomically)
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
│   ├── auth.js             # single-account auth: setup token, scrypt, sessions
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

- WebP images never yield EXIF `UserComment` metadata (`exifr` cannot parse
  WebP); the PNG `tEXt` and JPEG EXIF paths work.
- Animated GIFs import as a static first frame.
- Primary images are stored **resized** (≤1280 px); originals are not kept.
  Extras are the exception — they keep their original bytes.
- Metadata depends on what the generator embedded; images without it simply show
  "No embedded metadata".
- Sessions live in memory: a server restart signs everyone out (the account
  itself survives in `auth.json`).
- Lost password? Stop the server, delete `DATA_DIR/auth.json`, and start again —
  a fresh setup token is printed to the logs and you can re-create the account.

## Credits

- UI layout derived from [Stitch](https://stitch.google.com) design screens —
  project "PromptGallery Image Manager" (see `design.md`).
- Metadata formats follow the conventions parsed by
  [SD Prompt Reader](https://github.com/Koctopus/SD-Prompt-Reader); a reference
  page is vendored in `vendor/`.