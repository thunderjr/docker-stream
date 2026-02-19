# docker-stream

Stream a Chromium-rendered web page (video + audio) to an RTMP endpoint using Puppeteer, Xvfb, PulseAudio, and ffmpeg.

## What it does

- Launches Chromium with Puppeteer on a virtual display (`:99`)
- Opens a target URL (`STAGE_URL`, with a built-in YouTube fallback)
- Runs optional page automation (current default clicks YouTube fullscreen)
- Captures display + PulseAudio output and publishes to `STREAM_URL` via RTMP
- Stops on signal (`SIGINT`/`SIGTERM`) or after timeout (default: 5 minutes)

## Requirements

- Bun
- ffmpeg
- Chromium (or Chrome)
- Xvfb
- PulseAudio

The provided Docker image installs all system dependencies.

## Configuration

Create `.env` from `.env.example` and set values:

```bash
cp .env.example .env
```

Environment variables:

- `STREAM_URL` (required): RTMP destination (for example `rtmp://...`)
- `STAGE_URL` (optional): page URL to open in Chromium
- `CHROME_BIN` (optional): Chromium/Chrome executable path
- `CHROME_OPTS` (optional): additional Chrome flags as a space-separated string

Notes:

- `.env.example` currently lists `STREAM_URL`, `CHROME_OPTS`, and `CHROME_BIN`.
- `STAGE_URL` is also supported in code, even though it is not listed in `.env.example`.

## Run with Docker

Build and run:

```bash
bun run docker
```

This uses the `docker` script from `package.json`, builds the image as `stream`, and runs it with CPU/memory limits.

## Run locally (without Docker)

Install dependencies:

```bash
bun install
```

Run:

```bash
bun run index.ts
```

If running locally, make sure `DISPLAY` and PulseAudio are configured (the Docker entrypoint handles this automatically inside the container).

## Project structure

- `index.ts`: entrypoint and default page automation
- `src/stream-page-to-rtmp.ts`: main orchestration
- `src/stream-display-to-rtmp.ts`: ffmpeg process setup
- `src/with-puppeteer-page.ts`: browser/page lifecycle
- `src/run-lifecycle.ts`: signal/timeout shutdown handling
- `Dockerfile`: containerized runtime setup
- `docker-entrypoint.sh`: starts Xvfb + PulseAudio and runs app

## Troubleshooting

- `STREAM_URL env var is required`: set `STREAM_URL` in `.env`
- Chromium launch failures: verify `CHROME_BIN` and `CHROME_OPTS`
- No audio: verify PulseAudio sink/monitor setup
- Black/empty capture: ensure Xvfb is running and `DISPLAY` matches capture input
