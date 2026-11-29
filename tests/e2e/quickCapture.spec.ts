import { test, expect } from "@playwright/test";

test.use({ actionTimeout: 10000 });

test.describe("Quick Capture E2E", () => {
  test("opens Quick Capture modal from header, resolves link, reviews and saves to Cinema", async ({ page }) => {
    await page.goto("/cinema");
    await page.waitForLoadState("domcontentloaded");

    // Click Quick Capture button in Header
    const captureButton = page.locator('button[title="Quick Capture via Link"]').first();
    await expect(captureButton).toBeVisible();
    await captureButton.click();

    // Verify modal is visible
    await expect(page.getByRole("heading", { name: "Quick Capture" })).toBeVisible();
    const urlInput = page.locator("#quick-capture-url");
    await expect(urlInput).toBeVisible();

    // Fill in a URL
    await urlInput.fill("https://www.youtube.com/watch?v=aqz-KE-bpKQ");

    // Click Retrieve Metadata
    const resolveButton = page.getByRole("button", { name: /Retrieve Metadata/i });
    await resolveButton.click();

    // Wait for step 2 form to appear
    const confirmButton = page.getByRole("button", { name: /Confirm & Catalog/i });
    await expect(confirmButton).toBeVisible({ timeout: 15000 });

    // Save
    await confirmButton.click();

    // Modal should close
    await expect(page.getByText("Cabinet Environment")).not.toBeVisible();
  });

  test("handles generic unsupported URLs with safe fallback and detects duplicates", async ({ page }) => {
    await page.goto("/library");
    await page.waitForLoadState("domcontentloaded");

    // Open Quick Capture via header button
    const captureButton = page.locator('button[title="Quick Capture via Link"]').first();
    await captureButton.click();

    const urlInput = page.locator("#quick-capture-url");
    await urlInput.fill("https://example.com/books/frankenstein-1818");

    await page.getByRole("button", { name: /Retrieve Metadata/i }).click();

    // Verify step 2 form is shown and fill author for generic link
    const confirmButton = page.getByRole("button", { name: /Confirm & Catalog/i });
    await expect(confirmButton).toBeVisible({ timeout: 12000 });
    await page.locator("#capture-creator-input").fill("Mary Shelley");

    // Save item
    await confirmButton.click();
    await expect(page.getByText("Cabinet Environment")).not.toBeVisible();

    // Now try to capture the exact same URL again
    await captureButton.click();
    await page.locator("#quick-capture-url").fill("https://example.com/books/frankenstein-1818");
    await page.getByRole("button", { name: /Retrieve Metadata/i }).click();

    // Should display duplicate warning
    await expect(page.getByText(/Existing Curiosity Detected/i)).toBeVisible({ timeout: 12000 });
  });

  test("full page /capture route handles query params and renders responsive UI", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    // First test empty capture page
    await page.goto("/capture");
    await page.waitForLoadState("domcontentloaded");

    await expect(page.getByRole("heading", { name: "Capture a Link" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Retrieve & Review Metadata/i })).toBeVisible();

    // Now test incoming link via Web Share Target query params (auto-resolves)
    await page.goto("/capture?url=https://archive.org/details/moby-dick-illustrated");
    await page.waitForLoadState("domcontentloaded");
    await expect(page.getByRole("button", { name: /Confirm & Catalog/i })).toBeVisible({ timeout: 12000 });
  });
});
