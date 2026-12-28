// Creates the Dormot demo account (a made-up salon) on the live dashboard and saves its session for recordings.
// The password and session go to .secrets/, which is never committed.
//   ./run.sh node dormot/demo-account.mjs
import { chromium } from "playwright";
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";

const ORIGIN = "https://dormot.tooling.com.ng";
const account = {
  name: "Adaeze Okafor",
  email: "adaeze@demo-salon.example",
  password: randomBytes(18).toString("base64url"),
  business_name: "Adaeze Hair Studio",
  vertical: "salon",
  timezone: "Africa/Lagos",
};

mkdirSync(".secrets", { recursive: true, mode: 0o700 });
const browser = await chromium.launch();
try {
  const context = await browser.newContext();
  const res = await context.request.post(`${ORIGIN}/v1/auth/signup`, { data: account });
  if (!res.ok()) throw new Error(`signup ${res.status()}: ${await res.text()}`);
  writeFileSync(".secrets/dormot-login.json", JSON.stringify({ email: account.email, password: account.password }), { mode: 0o600 });
  await context.storageState({ path: ".secrets/dormot-state.json" });
  writeFileSync(".secrets/dormot-state.json", JSON.stringify(await context.storageState()), { mode: 0o600 });
  console.log("demo account created:", account.email);
} finally {
  await browser.close();
}
