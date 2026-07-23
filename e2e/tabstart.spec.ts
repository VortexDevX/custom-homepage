import { expect, test } from "@playwright/test";
import path from "node:path";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("desktop flow survives custom backgrounds and updates links immediately", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome", "desktop journey");
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));

  await expect(
    page.getByRole("heading", { name: "What are you here to do?" }),
  ).toBeVisible();
  await expect(page.locator("body")).toHaveJSProperty(
    "scrollWidth",
    await page.locator("body").evaluate((body) => body.clientWidth),
  );

  await page.getByRole("button", { name: "Open settings" }).click();
  await expect(
    page.getByRole("dialog", { name: "Shape your start" }),
  ).toBeVisible();

  const upload = page.locator('input[type="file"]').first();
  const brightPng = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 800;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    const wash = context.createLinearGradient(0, 0, 1200, 800);
    wash.addColorStop(0, "#fff0c7");
    wash.addColorStop(0.48, "#c8dcd5");
    wash.addColorStop(1, "#b8cdbf");
    context.fillStyle = wash;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.globalAlpha = 0.35;
    context.fillStyle = "#ffffff";
    context.beginPath();
    context.arc(260, 210, 180, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#9eb9ad";
    context.beginPath();
    context.arc(950, 630, 310, 0, Math.PI * 2);
    context.fill();
    return canvas.toDataURL("image/png").split(",")[1] ?? "";
  });
  await upload.setInputFiles({
    name: "bright-field.png",
    mimeType: "image/png",
    buffer: Buffer.from(brightPng, "base64"),
  });
  await expect(page.getByText("Tone / light")).toBeVisible();
  await page.getByRole("button", { name: "Close settings" }).click();
  await expect(page.locator(".tabstart-shell")).toHaveAttribute(
    "data-scheme",
    "dark",
  );
  await expect(page.locator(".background-media")).toBeVisible();

  await page.reload();
  await expect(page.locator(".background-media")).toBeVisible();
  await expect(page.locator(".tabstart-shell")).toHaveAttribute(
    "data-scheme",
    "dark",
  );

  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "Quick links" }).click();
  await page.getByLabel("Name").fill("Test route");
  await page
    .getByLabel("URL", { exact: true })
    .fill("http://localhost:4173/?shortcut=1");
  await page.getByLabel("Alt key").fill("T");
  await page.getByRole("button", { name: "Add to launch row" }).click();
  await expect(
    page.getByText("Test route added. It works immediately."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close settings" }).click();

  await page.keyboard.press("Alt+T");
  await expect(page).toHaveURL(/\?shortcut=1$/);
  await expect(
    page.getByRole("heading", { name: "What are you here to do?" }),
  ).toBeVisible();
  await expect(page.locator(".background-media")).toBeVisible();

  const screenshotDir = process.env.TABSTART_SCREENSHOT_DIR;
  if (screenshotDir) {
    await page.screenshot({
      path: path.join(screenshotDir, "tabstart-desktop-custom-bg.png"),
      fullPage: true,
    });
  }
  expect(consoleErrors).toEqual([]);
});

test("bad remote media is rejected without breaking the page", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome", "desktop journey");
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByLabel("Direct URL").fill("javascript:alert(1)");
  await page.getByRole("button", { name: "Test & use URL" }).click();
  await expect(
    page.getByText("Background URL must use HTTP or HTTPS."),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Shape your start" }),
  ).toBeVisible();
});

test("mobile settings are a usable full sheet", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chrome", "mobile journey");
  await page.getByRole("button", { name: "Open settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Shape your start" });
  await expect(dialog).toBeVisible();
  const box = await dialog.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(390);
  await page.getByRole("button", { name: "Preferences" }).click();
  await expect(page.getByLabel("Search provider")).toBeVisible();

  const screenshotDir = process.env.TABSTART_SCREENSHOT_DIR;
  if (screenshotDir) {
    await page.screenshot({
      path: path.join(screenshotDir, "tabstart-mobile-settings.png"),
      fullPage: false,
    });
  }
});
