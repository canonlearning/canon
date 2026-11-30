// Prints a built page to a PDF file, with the Google Chrome that is
// installed on the computer. The page's own print styles decide the paper
// size and the margins.

import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

export async function printToPdf(htmlFile: string, pdfFile: string): Promise<void> {
  const browser = await chromium.launch({ channel: "chrome" }).catch(() => {
    throw new Error("The syllabus PDF is printed with Google Chrome, which was not found. Install Chrome and build again.");
  });
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(htmlFile).href);
    await page.pdf({ path: pdfFile, preferCSSPageSize: true });
  } finally {
    await browser.close();
  }
}
