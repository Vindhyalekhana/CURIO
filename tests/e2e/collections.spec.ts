import { test, expect } from "@playwright/test";

test.use({ actionTimeout: 8000 });

test.describe("Collections E2E", () => {
  test("empty state renders correctly when no collections exist", async ({ page }) => {
    await page.goto("/collections");
    await page.waitForLoadState("domcontentloaded");

    await expect(page.getByText("No Collections Curated Yet")).toBeVisible();
    await expect(page.getByRole("button", { name: /Curate First Collection|Curate Collection/i }).first()).toBeVisible();
  });

  test("full collection curation flow: create, add works, view details, remove work, and persist across reload", async ({ page }) => {
    // 1. Add a book in Library
    await page.goto("/library");
    await page.waitForLoadState("domcontentloaded");
    await page.getByRole("button", { name: /Add First Book|Add Volume/i }).first().click();
    await page.getByPlaceholder(/Picture of Dorian Gray/i).fill("Dracula");
    await page.getByPlaceholder(/Oscar Wilde/i).fill("Bram Stoker");
    await page.getByRole("button", { name: "Add to Collection" }).click();
    await expect(page.getByText("Add New Curiosity")).not.toBeVisible();

    // 2. Add a film in Cinema
    await page.goto("/cinema");
    await page.waitForLoadState("domcontentloaded");
    await page.getByRole("button", { name: /Record First Film|Record Film/i }).first().click();
    await page.getByRole("button", { name: "Film (Vintage Cinema)" }).click();
    await page.getByPlaceholder(/Grand Budapest Hotel/i).fill("Nosferatu");
    await page.getByPlaceholder(/Wes Anderson/i).fill("F.W. Murnau");
    await page.getByRole("button", { name: "Add to Collection" }).click();
    await expect(page.getByText("Add New Curiosity")).not.toBeVisible();

    // 3. Go to Collections and curate a collection
    await page.goto("/collections");
    await page.waitForLoadState("domcontentloaded");

    await page.getByRole("button", { name: /Curate First Collection|Curate Collection/i }).first().click();
    await expect(page.getByText("Curate New Collection")).toBeVisible();

    await page.getByPlaceholder(/e.g. Gothic Autumn/i).fill("Gothic Masterpieces");
    await page.getByPlaceholder(/Notes on why these works belong together/i).fill("Vampiric cinema and literature.");
    await page.getByRole("button", { name: "Create Collection" }).click();
    await expect(page.getByText("Curate New Collection")).not.toBeVisible();

    // Collection card must appear
    await expect(page.getByText("Gothic Masterpieces")).toBeVisible();

    // 4. Open collection detail view
    await page.getByText("Gothic Masterpieces").click();
    await expect(page.getByText("Curated Collection")).toBeVisible();
    await expect(page.getByText("This Collection is Empty")).toBeVisible();

    // 5. Add works to the collection
    await page.getByRole("button", { name: "Add Works" }).click();
    await expect(page.getByText(/Add Works to/i)).toBeVisible();

    // Add Dracula
    const draculaRow = page.locator("div").filter({ hasText: /^Dracula/ });
    await draculaRow.getByRole("button", { name: "Add" }).first().click();

    // Add Nosferatu
    const nosferatuRow = page.locator("div").filter({ hasText: /^Nosferatu/ });
    await nosferatuRow.getByRole("button", { name: "Add" }).first().click();

    // Close Add modal
    await page.getByRole("button", { name: "Done" }).click();

    // Verify both items appear in the collection detail grid
    await expect(page.getByText("Dracula").first()).toBeVisible();
    await expect(page.getByText("Nosferatu").first()).toBeVisible();
    await expect(page.getByText("2 works")).toBeVisible();

    // 6. Test persistence across full page reload
    await page.reload();
    await page.waitForLoadState("domcontentloaded");

    // The collection card persists in the collection overview
    await expect(page.getByText("Gothic Masterpieces")).toBeVisible();
    await expect(page.getByText("2 works")).toBeVisible();

    // Re-enter collection detail view
    await page.getByText("Gothic Masterpieces").click();
    await expect(page.getByText("Curated Collection")).toBeVisible();
    await expect(page.getByText("Dracula").first()).toBeVisible();
    await expect(page.getByText("Nosferatu").first()).toBeVisible();

    // 7. Remove Nosferatu from collection
    page.on("dialog", (dialog) => dialog.accept());
    await page.getByLabel("Remove Nosferatu from collection").click({ force: true });

    // Verify Nosferatu was removed, Dracula remains
    await expect(page.getByText("1 works")).toBeVisible();
    await expect(page.getByText("Dracula").first()).toBeVisible();

    // 8. Back to collections overview and verify updated count
    await page.getByText("Back to All Collections").click();
    await expect(page.getByText("Gothic Masterpieces")).toBeVisible();
    await expect(page.getByText("1 work").first()).toBeVisible();

    // 9. Delete collection
    await page.getByLabel("Delete collection Gothic Masterpieces").click({ force: true });
    await expect(page.getByText("Gothic Masterpieces")).not.toBeVisible();
  });

  test("captures responsive screenshots across 390px, 768px, and 1440px", async ({ page }) => {
    await page.goto("/collections");
    await page.waitForLoadState("domcontentloaded");

    // Desktop: 1440x900
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: "test-results/screenshots/collections-1440px.png", fullPage: true });

    // Tablet: 768x1024
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.screenshot({ path: "test-results/screenshots/collections-768px.png", fullPage: true });

    // Mobile: 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: "test-results/screenshots/collections-390px.png", fullPage: true });
  });
});
