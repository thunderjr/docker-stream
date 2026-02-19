import type { Browser, Page } from "puppeteer-core";

import { runUntilSignalOrTimeout } from "./run-lifecycle";
import { startDisplayStreamToRtmp } from "./stream-display-to-rtmp";
import { withPuppeteerPage } from "./with-puppeteer-page";

const DEFAULT_FRAMERATE = 30;
const DEFAULT_WIDTH = 1920;
const DEFAULT_HEIGHT = 1080;
const DEFAULT_CAPTURE_TIMEOUT_MS = 1000 * 300;
const DEFAULT_DISPLAY = ":99.0";
const DEFAULT_PULSE_MONITOR = "virtual_sink.monitor";

type PageCallback = (context: {
  browser: Browser;
  page: Page;
}) => Promise<void> | void;

type StreamPageToRtmpOptions = {
  url: string;
  onPage?: PageCallback;
  framerate?: number;
  timeoutMs?: number;
};

export async function streamPageToRtmp(
  options: StreamPageToRtmpOptions,
): Promise<void> {
  const streamUrl = process.env.STREAM_URL;
  if (!streamUrl) {
    throw new Error("STREAM_URL env var is required");
  }

  const chromeBin = process.env.CHROME_BIN || "/usr/bin/chromium";
  const chromeArgs = process.env.CHROME_OPTS?.split(" ").filter(Boolean) ?? [];
  const framerate = options.framerate ?? DEFAULT_FRAMERATE;
  const timeoutMs = options.timeoutMs ?? DEFAULT_CAPTURE_TIMEOUT_MS;

  console.log({ url: options.url, chromeBin, chromeArgs });
  console.log("launching browser...");

  await withPuppeteerPage(
    {
      url: options.url,
      executablePath: chromeBin,
      args: [
        ...chromeArgs,
        "--autoplay-policy=no-user-gesture-required",
        `--window-size=${DEFAULT_WIDTH},${DEFAULT_HEIGHT}`,
        "--kiosk",
      ],
      viewport: { width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT },
    },
    async ({ browser, page }) => {
      console.log("browser launched");
      console.log("page loaded");

      if (options.onPage) {
        await options.onPage({ browser, page });
      }

      const ffmpeg = startDisplayStreamToRtmp({
        display: DEFAULT_DISPLAY,
        width: DEFAULT_WIDTH,
        height: DEFAULT_HEIGHT,
        framerate,
        pulseMonitor: DEFAULT_PULSE_MONITOR,
        rtmpUrl: streamUrl,
      });

      console.log("starting ffmpeg...");
      ffmpeg.stdout.on("data", (data) => console.log(String(data)));
      ffmpeg.stderr.on("data", (data) => console.log(String(data)));
      ffmpeg.on("exit", (code) =>
        console.log(`ffmpeg exited with code ${code}`),
      );

      await runUntilSignalOrTimeout(timeoutMs, () => {
        ffmpeg.kill("SIGKILL");
      });
    },
  );

  console.log("finished");
}
