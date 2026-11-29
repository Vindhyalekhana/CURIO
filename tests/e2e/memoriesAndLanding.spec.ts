import { test, expect } from "@playwright/test";

test.use({ actionTimeout: 10000 });

test.describe("M8 Memories & M9 Landing Page E2E", () => {
  test("root / serves the single-file landing page with interactive demonstration and CTA", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Verify CURIO brand and headline
    await expect(page.locator("h1")).toContainText(/personal digital cabinet for your books, films, and memories/i);

    // Verify interactive demo tabs
    await expect(page.getByRole("button", { name: /The Library/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /The Cinema/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Quick Capture Link/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Memories & Scrapbook/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Progress Tower/i })).toBeVisible();

    // Switch to Cinema tab
    await page.getByRole("button", { name: /The Cinema/i }).click();
    await expect(page.getByRole("heading", { name: "Interstellar" })).toBeVisible();

    // Switch to Quick Capture simulator
    await page.getByRole("button", { name: /Quick Capture Link/i }).click();
    await expect(page.getByRole("button", { name: /Resolve/i })).toBeVisible();
    await page.getByRole("button", { name: /Resolve/i }).click();
    await expect(page.getByText(/Big Buck Bunny/i)).toBeVisible();

    // Switch to Progress Tower tab and add curiosity block
    await page.getByRole("button", { name: /Progress Tower/i }).click();
    await expect(page.getByText("Walden — H.D. Thoreau")).toBeVisible();
    const addBlockButton = page.getByRole("button", { name: /Complete Another Curiosity/i });
    await expect(addBlockButton).toBeVisible();
    await addBlockButton.click();
    await expect(page.getByText(/Crime and Punishment/i)).toBeVisible();

    // Click "Enter CURIO" button and verify navigation to /app
    const enterButton = page.getByRole("link", { name: /Enter CURIO/i }).first();
    await enterButton.click();
    await expect(page).toHaveURL(/\/app/);
  });

  test("navigates to /app and verifies full application dashboard shell", async ({ page }) => {
    await page.goto("/app");
    await page.waitForLoadState("domcontentloaded");

    // Header navigation links must be visible
    const nav = page.getByRole("navigation");
    await expect(nav.getByRole("link", { name: "Overview" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "The Library" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "The Cinema" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Memories" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "The Tower" })).toBeVisible();
  });

  test("global /memories page renders scrapbook and timeline toggles with search filters", async ({ page }) => {
    await page.goto("/memories");
    await page.waitForLoadState("domcontentloaded");

    await expect(page.getByRole("heading", { name: "Memories & Keepsakes" })).toBeVisible();
    await expect(page.getByPlaceholder("Search moments, quotes, notes, or media...")).toBeVisible();
    await expect(page.getByRole("button", { name: /Scrapbook/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Timeline/i })).toBeVisible();
  });

  test("full Memories workflow: add book, preserve memory with scene/page/notes, and view lightbox", async ({ page }) => {
    // 1. Add a book in Library
    await page.goto("/library");
    await page.waitForLoadState("domcontentloaded");
    await page.getByRole("button", { name: /Add First Book|Add Volume/i }).first().click();
    await page.getByPlaceholder(/Picture of Dorian Gray/i).fill("Frankenstein");
    await page.getByPlaceholder(/Oscar Wilde/i).fill("Mary Shelley");
    await page.getByRole("button", { name: "Add to Collection" }).click();

    // 2. Open Media Detail Modal
    await page.getByText("Frankenstein").first().click();

    // Verify Memories & Scrapbook section inside modal
    await expect(page.getByText("Memories & Scrapbook")).toBeVisible();
    await expect(page.getByRole("button", { name: /Add Memory/i })).toBeVisible();

    // 3. Click Add Memory
    await page.getByRole("button", { name: /Add Memory/i }).click();
    await expect(page.getByRole("heading", { name: "Preserve a Memory" })).toBeVisible();

    // Fill in memory details
    await page.getByPlaceholder(/e.g. The Docking Scene/i).fill("The Creature Speaks");
    await page.getByPlaceholder(/Exact lines, dialogue/i).fill("I ought to be thy Adam, but I am rather the fallen angel.");
    await page.getByPlaceholder(/What did you feel/i).fill("Unforgettable prose on loneliness and rejection.");

    // Submit Memory
    await page.getByRole("button", { name: /Preserve Memory/i }).click();

    // Verify memory card appears in modal
    await expect(page.getByText("The Creature Speaks")).toBeVisible();
    await expect(page.getByText(/I ought to be thy Adam/i)).toBeVisible();

    // 4. Navigate to global /memories and verify it appears across the entire cabinet
    await page.goto("/memories");
    await page.waitForLoadState("domcontentloaded");
    await expect(page.getByText("The Creature Speaks")).toBeVisible();
  });
});
