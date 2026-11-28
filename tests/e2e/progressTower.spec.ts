import { test, expect } from "@playwright/test";

test.use({ actionTimeout: 8000 });

test.describe("Progress Tower E2E", () => {
  test("empty state renders correctly when no items are completed", async ({ page }) => {
    await page.goto("/tower");
    await page.waitForLoadState("domcontentloaded");

    await expect(page.getByText("The Foundations Await")).toBeVisible();
    await expect(page.getByText("Completed Strata")).toBeVisible();
  });

  test("completed book and film stack in the tower and persist after reload", async ({ page }) => {
    // 1. Go to Library and add a completed book
    await page.goto("/library");
    await page.waitForLoadState("domcontentloaded");

    await page.getByRole("button", { name: /Add First Book|Add Volume/i }).first().click();
    await expect(page.getByText("Add New Curiosity")).toBeVisible();

    await page.getByPlaceholder(/Picture of Dorian Gray/i).fill("The Divine Comedy");
    await page.getByPlaceholder(/Oscar Wilde/i).fill("Dante Alighieri");
    await page.getByPlaceholder(/e.g. 1890/i).fill("1320");
    await page.getByRole("combobox", { name: "Collection Status" }).selectOption("completed");

    await page.getByRole("button", { name: "Add to Collection" }).click();
    await expect(page.getByText("Add New Curiosity")).not.toBeVisible();

    // 2. Go to Cinema and add a completed film
    await page.goto("/cinema");
    await page.waitForLoadState("domcontentloaded");

    await page.getByRole("button", { name: /Record First Film|Record Film/i }).first().click();
    await expect(page.getByText("Add New Curiosity")).toBeVisible();

    await page.getByRole("button", { name: "Film (Vintage Cinema)" }).click();
    await page.getByPlaceholder(/Grand Budapest Hotel/i).fill("Metropolis");
    await page.getByPlaceholder(/Wes Anderson/i).fill("Fritz Lang");
    await page.getByPlaceholder(/e.g. 1890/i).fill("1927");
    await page.getByRole("combobox", { name: "Collection Status" }).selectOption("completed");

    await page.getByRole("button", { name: "Add to Collection" }).click();
    await expect(page.getByText("Add New Curiosity")).not.toBeVisible();

    // 3. Navigate to The Tower
    await page.goto("/tower");
    await page.waitForLoadState("domcontentloaded");

    // Both items must appear in the tower strata
    await expect(page.getByText("The Divine Comedy").first()).toBeVisible();
    await expect(page.getByText("Metropolis").first()).toBeVisible();

    // Foundation stone should indicate 2 preserved experiences
    await expect(page.getByText(/2 preserved experiences/i)).toBeVisible();

    // Milestone for 1st stone should be unlocked
    await expect(page.getByText("The First Stone")).toBeVisible();

    // 4. Test View Switcher: switch to Ledger View
    await page.getByRole("button", { name: "Ledger View" }).click();
    await expect(page.getByText(/Completed Experiences Ledger/i)).toBeVisible();
    await expect(page.getByText("The Divine Comedy").first()).toBeVisible();
    await expect(page.getByText("Metropolis").first()).toBeVisible();

    // Switch back to Architectural Tower
    await page.getByRole("button", { name: "Architectural Tower" }).click();

    // 5. Test clicking a stratum opens MediaDetailModal
    await page.getByText("The Divine Comedy").first().click();
    await expect(page.getByText("Library Volume")).toBeVisible();
    await page.getByRole("button", { name: "Close modal" }).click();

    // 6. Test Persistence after full page reload
    await page.reload();
    await page.waitForLoadState("domcontentloaded");

    await expect(page.getByText("The Divine Comedy").first()).toBeVisible();
    await expect(page.getByText("Metropolis").first()).toBeVisible();
    await expect(page.getByText(/2 preserved experiences/i)).toBeVisible();
  });

  test("captures responsive screenshots across 390px, 768px, and 1440px", async ({ page }) => {
    await page.goto("/tower");
    await page.waitForLoadState("domcontentloaded");

    // Desktop: 1440x900
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: "test-results/screenshots/tower-1440px.png", fullPage: true });

    // Tablet: 768x1024
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.screenshot({ path: "test-results/screenshots/tower-768px.png", fullPage: true });

    // Mobile: 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: "test-results/screenshots/tower-390px.png", fullPage: true });
  });
});
