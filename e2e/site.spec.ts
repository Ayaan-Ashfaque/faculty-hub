import { expect, test, type Page } from "@playwright/test";

const SIGNED_OUT = "http://localhost:3101";
const SHOTS = process.env.SCREENSHOT_DIR;

const PAGES = [
  ["home", "/"],
  ["faculty", "/faculty"],
  ["profile", "/faculty/demo-aarav"],
  ["rate", "/faculty/demo-aarav/rate"],
  ["add", "/faculty/new"],
  ["slots", "/slots"],
  ["ffcs", "/ffcs"],
  ["compare", "/compare?f=demo-aarav,demo-meera,demo-rohan"],
  ["directory", "/directory"],
  ["signin", "/signin"],
  ["guidelines", "/guidelines"],
  ["privacy", "/privacy"],
  ["terms", "/terms"],
] as const;

const SIZES = [
  ["phone", 400, 800],
  ["desktop", 1366, 800],
] as const;

async function useTheme(page: Page, theme: string) {
  await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
}

for (const theme of ["dark", "light"]) {
  for (const [sizeName, width, height] of SIZES) {
    for (const [name, path] of PAGES) {
      test(`${name} ${theme} ${sizeName}`, async ({ page }) => {
        const problems: string[] = [];
        page.on("pageerror", (error) => problems.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error") problems.push(message.text());
        });

        await useTheme(page, theme);
        await page.setViewportSize({ width, height });
        await page.goto(path, { waitUntil: "networkidle" });

        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await expect(page.locator("h1")).toHaveCount(1);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, "the page must not scroll sideways").toBeLessThanOrEqual(0);
        expect(problems).toEqual([]);

        if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}-${theme}-${sizeName}.png`, fullPage: true });
      });
    }
  }
}

test("the ads and footer say and link what they should", async ({ page, context }) => {
  await page.goto("/");

  const url = "https://vitb-swayamvar-v2.vercel.app";
  await expect(page.getByRole("link", { name: url })).toHaveAttribute("target", "_blank");
  const button = page.getByRole("link", { name: "Click Me" });
  await expect(button).toHaveAttribute("href", new RegExp(url));
  await expect(button).toHaveAttribute("target", "_blank");

  await expect(page.getByText("Numbers of available faculty ratings")).toBeVisible();
  await expect(page.getByText("Contact for paid promotions")).toBeVisible();
  await expect(page.getByRole("link", { name: "deeeeeep.space32@gmail.com" })).toHaveAttribute(
    "href",
    "mailto:deeeeeep.space32@gmail.com",
  );

  const footer = page.locator("footer");
  await expect(footer).toContainText("Made by Ayaan and Anurima Singh");
  await expect(footer.getByRole("link", { name: "Ayaan" })).toHaveAttribute("href", "https://github.com/ayu-rox007");
  await expect(footer.getByRole("link", { name: "Anurima Singh" })).toHaveAttribute("href", "https://github.com/hey-anurima");
  await expect(footer.getByRole("link", { name: "Ayaan" })).toHaveAttribute("target", "_blank");

  await expect(context.pages()).toHaveLength(1);
});

test("the site says what signing in unlocks", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("No login is needed to view ratings.")).toBeVisible();
  await expect(page.getByText("to add ratings and view faculty phone numbers")).toBeVisible();

  await page.goto(`${SIGNED_OUT}/signin`);
  await expect(page.getByText("See faculty phone numbers")).toBeVisible();
  await expect(page.getByText("Add a rating and an anonymous remark")).toBeVisible();
});

test("the theme switch works and is remembered", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.getByRole("button", { name: "Switch between light and dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("signed-out visitors can browse but are sent to sign in to rate", async ({ page }) => {
  await page.goto(`${SIGNED_OUT}/faculty/demo-aarav`);
  await expect(page.getByRole("heading", { name: "Dr. Demo Aarav", level: 1 })).toBeVisible();

  await page.goto(`${SIGNED_OUT}/faculty/demo-aarav/rate`);
  await expect(page).toHaveURL(/\/signin\?next=/);
  await page.goto(`${SIGNED_OUT}/faculty/new`);
  await expect(page).toHaveURL(/\/signin\?next=/);
});

test("signed-out visitors never receive a phone number", async ({ page, request }) => {
  const html = await (await request.get(`${SIGNED_OUT}/directory`)).text();
  expect(html).not.toContain("00000 000");
  expect(html).toContain("Sign in to view");

  await page.goto(`${SIGNED_OUT}/directory`);
  await expect(page.getByText("to add ratings and view faculty phone numbers")).toBeVisible();
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  await expect(page.locator('a[href^="mailto:"]').first()).toBeVisible();
  await expect(page.getByText("cabin", { exact: false })).toHaveCount(0);
});

test("signed-in students see phone numbers, and the directory stays out of search", async ({ page }) => {
  await page.goto("/directory");
  await expect(page.locator('a[href^="tel:"]').first()).toBeVisible();
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
});

test("searching finds faculty", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search faculty by name or department" }).fill("Meera");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/\/faculty\?q=Meera/);
  await expect(page.getByRole("heading", { name: "Dr. Demo Meera" })).toBeVisible();
});

test("the class average is only ever a word", async ({ page }) => {
  await page.goto("/faculty/demo-aarav");
  await expect(page.getByText("Class average")).toBeVisible();
  await expect(page.getByText("High", { exact: true }).first()).toBeVisible();
});

test("details open on a profile", async ({ page }) => {
  await page.goto("/faculty/demo-aarav");
  const details = page.getByRole("button", { name: "Details" });
  await expect(details).toHaveAttribute("aria-expanded", "false");
  await details.click();
  await expect(details).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("Sample University").first()).toBeVisible();
});

test("the rate form explains itself in preview mode", async ({ page }) => {
  await page.goto("/faculty/demo-aarav/rate");
  for (const group of ["Evaluation fairness", "Behaviour", "Internals", "Teaching quality"]) {
    const stars = page.getByRole("group", { name: new RegExp(group) });
    await stars.locator("label").nth(3).click();
    await expect(stars.getByText("4 out of 5", { exact: true }).last()).toBeVisible();
  }
  await page.getByRole("button", { name: "Save rating" }).click();
  await expect(page.getByRole("alert").first()).toContainText("Preview mode");
});

test("compare keeps a person's colour when someone else is removed", async ({ page }) => {
  await page.goto("/compare?f=demo-aarav,demo-meera,demo-rohan");
  await expect(page.getByRole("table").getByText("Class average")).toBeVisible();

  const swatch = page.getByRole("button", { name: "Remove Dr. Demo Rohan" }).locator("span").first();
  await expect(swatch).toHaveClass(/bg-series-3/);

  await page.getByRole("button", { name: "Remove Dr. Demo Meera" }).click();
  await expect(page).toHaveURL(/f=demo-aarav,,demo-rohan/);
  await expect(page.getByRole("button", { name: "Remove Dr. Demo Rohan" }).locator("span").first()).toHaveClass(/bg-series-3/);
});

test.describe("FFCS maker", () => {
  async function addSubject(page: Page, slot: string, subject: string) {
    await page.getByLabel("Slot", { exact: true }).fill(slot);
    await page.getByRole("combobox", { name: "Faculty name" }).fill("Dr. Demo Person");
    await page.getByLabel("Class venue").fill("AB-204");
    await page.getByLabel("Subject", { exact: true }).fill(subject);
    await page.getByRole("button", { name: "Add to timetable" }).click();
  }

  test("adds subjects, blocks clashes, warns about lunch, and remembers", async ({ page }) => {
    await page.goto("/ffcs");
    await addSubject(page, "a21+A22+a23", "Maths");
    await expect(page.getByRole("button", { name: /^A21: Maths/ })).toBeVisible();
    await expect(page.getByText("1 subject, 3 slots")).toBeVisible();

    await page.getByLabel("Slot", { exact: true }).fill("A21");
    await expect(page.getByText("A21 clashes with Maths").first()).toBeVisible();
    await page.getByRole("combobox", { name: "Faculty name" }).fill("Dr. Demo Other");
    await page.getByLabel("Class venue").fill("AB-1");
    await page.getByLabel("Subject", { exact: true }).fill("Physics");
    await page.getByRole("button", { name: "Add to timetable" }).click();
    await expect(page.getByText("1 subject, 3 slots")).toBeVisible();

    await page.getByLabel("Slot", { exact: true }).fill("C11");
    await expect(page.getByText("No lunch break on Monday")).toBeVisible();
    await page.getByRole("button", { name: "Add to timetable" }).click();
    await expect(page.getByText("2 subjects, 4 slots")).toBeVisible();

    await page.getByLabel("Slot", { exact: true }).fill("L31");
    await expect(page.getByText("L31 is not on the slot matrix.")).toBeVisible();

    await page.reload();
    await expect(page.getByText("2 subjects, 4 slots")).toBeVisible();

    if (SHOTS) await page.screenshot({ path: `${SHOTS}/ffcs-filled.png`, fullPage: true });
  });

  test("tapping a cell picks the slot, and a saved subject can be edited", async ({ page }) => {
    await page.goto("/ffcs");
    await page.getByRole("button", { name: /^B11,/ }).click();
    await expect(page.getByLabel("Slot", { exact: true })).toHaveValue("B11");

    await page.getByRole("combobox", { name: "Faculty name" }).fill("Dr. Demo Person");
    await page.getByLabel("Class venue").fill("AB-204");
    await page.getByLabel("Subject", { exact: true }).fill("English");
    await page.getByRole("button", { name: "Add to timetable" }).click();

    await page.getByRole("button", { name: /^B11: English/ }).click();
    await page.getByLabel("Subject", { exact: true }).fill("Advanced English");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("button", { name: /^B11: Advanced English/ })).toBeVisible();
  });

  test("suggests faculty and shows their rating", async ({ page }) => {
    await page.goto("/ffcs");
    await page.getByRole("combobox", { name: "Faculty name" }).fill("Aarav");
    await page.getByRole("option", { name: /Dr. Demo Aarav/ }).click();
    await expect(page.getByRole("link", { name: "View profile" })).toBeVisible();
  });

  test("clear all asks first", async ({ page }) => {
    await page.goto("/ffcs");
    await addSubject(page, "A11", "Maths");
    await page.getByRole("button", { name: "Clear all" }).click();
    await page.getByRole("button", { name: "Keep it" }).click();
    await expect(page.getByText("1 subject, 1 slot")).toBeVisible();
    await page.getByRole("button", { name: "Clear all" }).click();
    await page.getByRole("button", { name: "Yes, clear everything" }).click();
    await expect(page.getByText("0 subjects, 0 slots")).toBeVisible();
  });
});

test.describe("downloads", () => {
  for (const [buttonName, extension] of [["Download PNG", "png"], ["Download PDF", "pdf"]] as const) {
    test(`the slot matrix downloads as ${extension}`, async ({ page }) => {
      await page.goto("/slots");
      const download = page.waitForEvent("download");
      await page.getByRole("button", { name: buttonName }).click();
      const file = await download;
      expect(file.suggestedFilename()).toBe(`faculty-hub-slot-matrix.${extension}`);
      if (SHOTS) await file.saveAs(`${SHOTS}/${file.suggestedFilename()}`);
    });
  }

  test("a filled timetable downloads", async ({ page }) => {
    await page.goto("/ffcs");
    await page.getByLabel("Slot", { exact: true }).fill("A21+A22+A23");
    await page.getByRole("combobox", { name: "Faculty name" }).fill("Dr. Demo Person With A Very Long Name Indeed");
    await page.getByLabel("Class venue").fill("AB-204");
    await page.getByLabel("Subject", { exact: true }).fill("A Rather Long Subject Name That Needs Wrapping");
    await page.getByRole("button", { name: "Add to timetable" }).click();

    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download PNG" }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("faculty-hub-timetable.png");
    if (SHOTS) await file.saveAs(`${SHOTS}/${file.suggestedFilename()}`);
  });
});
