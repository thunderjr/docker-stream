import { streamPageToRtmp } from "./src/stream-page-to-rtmp";

const DEFAULT_STAGE_URL =
  "https://www.youtube.com/watch?v=dQw4w9WgXcQ?autoplay=1";

async function main() {
  await streamPageToRtmp({
    url: process.env.STAGE_URL || DEFAULT_STAGE_URL,
    onPage: async ({ page }) => {
      await page.bringToFront();
      await page.$(".ytp-fullscreen-button").then((el) => el?.click());
    },
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
