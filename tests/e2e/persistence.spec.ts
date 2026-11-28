import { test, expect } from "@playwright/test";

test.use({ actionTimeout: 5000 });

test("book added to library persists after browser refresh", async ({ page }) => {
  await page.goto("/library");
  await page.waitForLoadState("domcontentloaded");

  // Open modal via the Add First Book / Add Volume button in Library
  await page.getByRole("button", { name: /Add First Book|Add Volume/i }).first().click();
  await expect(page.getByText("Add New Curiosity")).toBeVisible();

  // Book is already the default category
  await page.getByPlaceholder(/Picture of Dorian Gray/i).fill("The Great Gatsby");
  await page.getByPlaceholder(/Oscar Wilde/i).fill("F. Scott Fitzgerald");
  await page.getByPlaceholder(/e.g. 1890/i).fill("1925");

  // Submit and wait for modal to disappear
  await page.getByRole("button", { name: "Add to Collection" }).click();
  await expect(page.getByText("Add New Curiosity")).not.toBeVisible();

  // Book title should appear on shelf
  await expect(page.getByText("The Great Gatsby").first()).toBeVisible();

  // Reload — simulates full browser refresh / IndexedDB re-hydration
  await page.reload();
  await page.waitForLoadState("domcontentloaded");

  // Book must still be visible after reload
  await expect(page.getByText("The Great Gatsby").first()).toBeVisible();
});

test("movie added to cinema persists after browser refresh", async ({ page }) => {
  await page.goto("/cinema");
  await page.waitForLoadState("domcontentloaded");

  // Open modal via Record First Film / Record Film in Cinema
  await page.getByRole("button", { name: /Record First Film|Record Film/i }).first().click();
  await expect(page.getByText("Add New Curiosity")).toBeVisible();

  // Switch to Film category
  await page.getByRole("button", { name: "Film (Vintage Cinema)" }).click();

  // Fill details
  await page.getByPlaceholder(/Grand Budapest Hotel/i).fill("Casablanca");
  await page.getByPlaceholder(/Wes Anderson/i).fill("Michael Curtiz");
  await page.getByPlaceholder(/e.g. 1890/i).fill("1942");

  // Submit and wait for modal to disappear
  await page.getByRole("button", { name: "Add to Collection" }).click();
  await expect(page.getByText("Add New Curiosity")).not.toBeVisible();

  // Movie should appear in Cinema view
  await expect(page.getByText("Casablanca").first()).toBeVisible();

  // Reload and verify persistence
  await page.reload();
  await page.waitForLoadState("domcontentloaded");

  await expect(page.getByText("Casablanca").first()).toBeVisible();
});

test("journal reflection persists after browser refresh", async ({ page }) => {
  await page.goto("/journal");
  await page.waitForLoadState("domcontentloaded");

  // Write a new journal entry
  const writeBtn = page.getByRole("button", { name: /Write New Entry|Write First Entry/i });
  await writeBtn.first().click();

  // Fill reflection text
  await page.getByPlaceholder(/Write your thoughts/i).fill("A memorable reflection on reading habits.");

  // Submit
  await page.getByRole("button", { name: "Preserve to Journal" }).click();

  // Entry must appear in the timeline
  await expect(page.getByText("A memorable reflection on reading habits.")).toBeVisible();

  // Reload and verify persistence
  await page.reload();
  await page.waitForLoadState("domcontentloaded");
  await expect(page.getByText("A memorable reflection on reading habits.")).toBeVisible();
});
