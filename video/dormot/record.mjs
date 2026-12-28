// Records the Dormot demo on the live dashboard with the demo salon account from dormot/demo-account.mjs:
// set up the agent, try it as a customer, then see the booking it made.
// Building changes the account for good, so a retake of only some scenes names them:
//   ./run.sh node dormot/record.mjs [db-build] [db-chat] [db-bookings]
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { addCursor, click, record as recordTo, waitFast } from "../lib/recorder.mjs";

const ORIGIN = "https://dormot.tooling.com.ng";
const wanted = process.argv.slice(2);
const record = (page, scene, action) =>
  wanted.length && !wanted.includes(scene) ? Promise.resolve() : recordTo(page, `dormot/frames/${scene}`, action);

const SOUL = "You are the front desk at Adaeze Hair Studio in Lekki. Be warm and brief, quote prices from the price list and book appointments.";
const PRICES = "Knotless braids: ₦35,000 (about 5 hours)\nSilk press: ₦20,000\nWash and set: ₦12,000\nWe are open Monday to Saturday, 9am to 6pm.";
const SERVICES = ["Knotless braids", "Silk press", "Wash and set"];
const QUESTIONS = [
  "How much are knotless braids? Can I come in this Saturday morning?",
  "10am works. I'm Tolu Bello, 0803 555 0142.",
  "Yes, that's right.",
];

const type = (locator, text) => locator.pressSequentially(text, { delay: 18 });

/** Scrolls smoothly until the element sits in the middle of the screen. */
async function scrollTo(locator) {
  await locator.evaluate((el) => el.scrollIntoView({ behavior: "smooth", block: "center" }));
  await locator.page().waitForTimeout(900);
}

// A finished reply is a bot bubble that is neither streaming (aria-busy) nor the typing dots.
const replies = (page) => page.locator(".chat .bubble.bot:not([aria-busy]):not([aria-label='Typing'])");

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ storageState: ".secrets/dormot-state.json", viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(`${ORIGIN}/`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "Agents" }).click();
  await page.waitForLoadState("networkidle");
  await page.locator("a[href*='/agents/']").first().click();
  await page.getByRole("heading", { name: "Soul" }).waitFor();
  await addCursor(page);
  const toggle = (name) => page.getByLabel(`Turn on ${name}`).locator("..");

  await record(page, "db-build", async () => {
    await page.waitForTimeout(800);
    const soul = page.getByLabel("Soul");
    await click(page, soul);
    await soul.fill("");
    await type(soul, SOUL);

    await scrollTo(page.getByRole("heading", { name: "Skills" }));
    await click(page, toggle("Book appointments"));
    await scrollTo(page.getByText("What people can book"));
    for (const [i, service] of SERVICES.entries()) {
      await click(page, page.getByRole("button", { name: "Add" }).first());
      await type(page.getByLabel(`Item ${i + 1}`, { exact: true }), service);
    }
    await scrollTo(page.getByLabel("Open on Sat"));
    await click(page, page.getByLabel("Open on Sat").locator(".."));
    await scrollTo(toggle("Take messages"));
    await click(page, toggle("Take messages"));
    await page.waitForTimeout(600);

    await scrollTo(page.getByRole("heading", { name: "Knowledge" }));
    await click(page, page.getByRole("button", { name: "Write" }));
    await type(page.getByPlaceholder("Prices"), "Prices and hours");
    const knows = page.getByLabel("What should your agents know?");
    await click(page, knows);
    await type(knows, PRICES);
    await click(page, page.getByRole("button", { name: "Save", exact: true }).last());
    await page.waitForTimeout(1200);

    await scrollTo(page.getByRole("heading", { name: "Soul" }));
    await click(page, page.getByRole("button", { name: "Save", exact: true }).first());
    await page.waitForTimeout(1200);
    await click(page, page.getByRole("button", { name: "Publish", exact: true }).first());
    const confirm = page.getByRole("dialog").getByRole("button", { name: /Publish/ });
    if (await confirm.isVisible().catch(() => false)) await click(page, confirm);
    await page.waitForTimeout(2000);
  });

  await record(page, "db-chat", async () => {
    await scrollTo(page.getByRole("heading", { name: "Soul" }));
    await click(page, page.getByRole("tab", { name: "Test" }).or(page.getByRole("button", { name: "Test", exact: true })).first());
    const box = page.getByLabel("Message", { exact: true });
    await box.waitFor();
    await page.waitForTimeout(800);
    for (const q of QUESTIONS) {
      // The agent sometimes books before asking for a yes; once it has booked, the conversation is done.
      if (await page.locator(".chat .chat-note", { hasText: "Booked" }).count()) break;
      await click(page, box);
      await type(box, q);
      const before = await replies(page).count();
      await page.keyboard.press("Enter");
      await waitFast(() => page.waitForFunction(
        (n) => document.querySelectorAll(".chat .bubble.bot:not([aria-busy]):not([aria-label='Typing'])").length > n, before, { timeout: 120000 }));
      await page.waitForTimeout(2500);
    }
  });

  await record(page, "db-bookings", async () => {
    await click(page, page.getByRole("link", { name: "Bookings" }));
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1500);
    const booking = page.getByText("Tolu Bello").first();
    if (await booking.isVisible().catch(() => false)) { await click(page, booking); }
    await page.waitForTimeout(3000);
  });
} catch (error) {
  console.log("STOPPED", error.message.slice(0, 600));
  process.exitCode = 1;
} finally {
  await browser.close();
}
