import { launch, type Browser, type Page } from "puppeteer-core";

type PageHandler<T> = (context: { browser: Browser; page: Page }) => Promise<T>;

type WithPuppeteerPageOptions = {
  url: string;
  executablePath: string;
  args: string[];
  viewport?: {
    width: number;
    height: number;
  };
  waitUntil?: "load" | "domcontentloaded" | "networkidle0" | "networkidle2";
};

export async function withPuppeteerPage<T>(
  options: WithPuppeteerPageOptions,
  pageHandler: PageHandler<T>,
): Promise<T> {
  const browser = await launch({
    executablePath: options.executablePath,
    ignoreDefaultArgs: ["--enable-automation"],
    args: [
      ...options.args,
      "--disable-blink-features=AutomationControlled",
      "--disable-infobars",
    ],
    headless: false,
    defaultViewport: options.viewport ?? { width: 1920, height: 1080 },
  });

  try {
    const page = await browser.newPage();
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, "webdriver", {
        get: () => undefined,
      });
    });
    await page.goto(options.url, {
      waitUntil: options.waitUntil ?? "networkidle2",
    });
    return await pageHandler({ browser, page });
  } finally {
    await browser.close();
  }
}
