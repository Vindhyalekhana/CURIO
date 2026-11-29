import { test, expect } from "@playwright/test";
import path from "path";

test.use({ actionTimeout: 10000 });

test.describe("M8 Memories & M9 Landing Page E2E", () => {
  test("root / serves the native Next.js editorial landing page with 5 showcase experiences and capture simulator", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Verify CURIO brand and headline
    await expect(page.locator("h1")).toContainText(/personal digital cabinet for your books, films, and memories/i);

    // Verify interactive demo tabs
    await expect(page.getByRole("button", { name: /The Library/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /The Cinema/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /The Journal/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Memories & Scrapbook/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /The Progress Tower/i })).toBeVisible();

    // 1. Switch to Cinema experience
    await page.getByRole("button", { name: /The Cinema/i }).click();
    await expect(page.getByRole("heading", { name: "Interstellar" })).toBeVisible();

    // 2. Switch to Journal experience
    await page.getByRole("button", { name: /The Journal/i }).click();
    await expect(page.getByText("On Silence and Deliberate Living")).toBeVisible();
    await expect(page.getByText("The Projection Booth and Nostalgia")).toBeVisible();

    // 3. Switch to Progress Tower experience and add curiosity block
    await page.getByRole("button", { name: /The Progress Tower/i }).click();
    await expect(page.locator("#showcase").getByText("Walden — H.D. Thoreau")).toBeVisible();
    const addBlockButton = page.getByRole("button", { name: /Complete Another Curiosity/i }).first();
    await expect(addBlockButton).toBeVisible();
    await addBlockButton.click();
    await expect(page.locator("#showcase").getByText(/Crime and Punishment/i)).toBeVisible();

    // 4. Test Quick Capture Simulator in Section 4
    const captureSection = page.locator("#capture");
    await expect(captureSection).toBeVisible();
    const resolveButton = captureSection.getByRole("button", { name: /Resolve/i });
    await expect(resolveButton).toBeVisible();
    await resolveButton.click();
    await expect(page.getByText(/Big Buck Bunny/i)).toBeVisible();

    // Click Google Books pill
    const booksPill = page.getByRole("button", { name: /Google Books/i });
    await booksPill.click();
    await expect(page.getByText(/Frankenstein, or The Modern Prometheus/i)).toBeVisible();

    // Click Google Search q=saaho pill
    const searchPill = page.getByRole("button", { name: /q=saaho/i });
    await searchPill.click();
    await expect(page.getByText(/Search Query Intent Identified/i)).toBeVisible();

    // 5. Test Memories Lightbox
    const memoryCard = page.getByText("The Docking Scene").first();
    await memoryCard.click();
    const lightboxModal = page.getByRole("dialog");
    await expect(lightboxModal).toBeVisible();
    await expect(lightboxModal.getByText("Full Archive Memory")).toBeVisible();

    // Close lightbox with Escape key
    await page.keyboard.press("Escape");
    await expect(lightboxModal).not.toBeVisible();

    // 6. Click "Enter CURIO" button and verify navigation to /app
    const enterButton = page.getByRole("link", { name: /Enter CURIO/i }).first();
    await enterButton.click();
    await expect(page).toHaveURL(/\/app/);
  });

  test("captures high-resolution responsive screenshots of the landing page at 1440px and 390px", async ({ page }) => {
    const screenshotDir = "C:/Users/vindh/.gemini/antigravity/brain/685a5085-2e65-4efc-8e26-1cc84778489f/screenshots";

    // Desktop 1440px
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `${screenshotDir}/landing_redesign_desktop_1440px.png`, fullPage: false });

    // Mobile 390px
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `${screenshotDir}/landing_redesign_mobile_390px.png`, fullPage: false });

    // Test mobile navigation drawer
    const menuButton = page.getByRole("button", { name: /Toggle Navigation Menu/i });
    await expect(menuButton).toBeVisible();
    await menuButton.click();
    await expect(page.getByRole("link", { name: /Enter Cabinet Overview/i })).toBeVisible();
    await page.keyboard.press("Escape");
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
