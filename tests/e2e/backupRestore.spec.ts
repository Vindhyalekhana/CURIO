import { test, expect } from "@playwright/test";

test.use({ actionTimeout: 8000 });

test.describe("Backup & Restore E2E", () => {
  test("settings page renders data portability section with export and restore controls", async ({ page }) => {
    await page.goto("/settings");
    await page.waitForLoadState("domcontentloaded");

    await expect(page.getByText("Data Portability & Backups")).toBeVisible();
    await expect(page.getByRole("button", { name: /Download Backup/i })).toBeVisible();
    await expect(page.getByText("Select JSON Backup File")).toBeVisible();
  });

  test("triggers export archive and displays confirmation feedback", async ({ page }) => {
    // 1. Add a volume in Library first
    await page.goto("/library");
    await page.waitForLoadState("domcontentloaded");
    await page.getByRole("button", { name: /Add First Book|Add Volume/i }).first().click();
    await page.getByPlaceholder(/Picture of Dorian Gray/i).fill("The Odyssey");
    await page.getByPlaceholder(/Oscar Wilde/i).fill("Homer");
    await page.getByRole("button", { name: "Add to Collection" }).click();
    await expect(page.getByText("Add New Curiosity")).not.toBeVisible();

    // 2. Go to Settings and trigger export
    await page.goto("/settings");
    await page.waitForLoadState("domcontentloaded");

    // Listen for download event
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Download Backup/i }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/^curio-backup-.*\.json$/);
    await expect(page.getByText(/Archive exported as curio-backup-/i)).toBeVisible();
  });

  test("rejects malformed backup file and displays validation error alerts", async ({ page }) => {
    await page.goto("/settings");
    await page.waitForLoadState("domcontentloaded");

    // Provide invalid JSON buffer to the hidden file input
    const invalidJson = Buffer.from("{ this is definitely not valid json }");
    await page.locator("#curio-backup-file-input").setInputFiles({
      name: "corrupted-backup.json",
      mimeType: "application/json",
      buffer: invalidJson,
    });

    await expect(page.getByText("Backup File Rejected — Validation Errors:")).toBeVisible();
    await expect(page.getByText(/Invalid JSON format/i)).toBeVisible();
  });

  test("validates valid backup file, displays inspection preview, and performs full restore", async ({ page }) => {
    // Prepare valid backup payload
    const testBackup = {
      app: "CURIO",
      version: "1.0.0",
      appVersion: "0.5.0",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {
        mediaItems: [
          {
            id: "m-e2e-1",
            type: "book",
            title: "Pride and Prejudice",
            creator: "Jane Austen",
            releaseYear: 1813,
            genres: ["Classic", "Romance"],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: "m-e2e-2",
            type: "movie",
            title: "Seven Samurai",
            creator: "Akira Kurosawa",
            releaseYear: 1954,
            genres: ["Action", "Drama"],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        libraryEntries: [
          {
            id: "e-e2e-1",
            mediaId: "m-e2e-1",
            status: "completed",
            progress: 432,
            totalUnits: 432,
            rating: 5,
            addedAt: new Date().toISOString(),
            completedAt: new Date().toISOString(),
          },
          {
            id: "e-e2e-2",
            mediaId: "m-e2e-2",
            status: "want_to_watch",
            progress: 0,
            addedAt: new Date().toISOString(),
          },
        ],
        reflections: [
          {
            id: "r-e2e-1",
            libraryEntryId: "e-e2e-1",
            content: "It is a truth universally acknowledged.",
            quote: "My good opinion once lost is lost forever.",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: "r-e2e-standalone",
            libraryEntryId: "", // Standalone reflection with empty string
            content: "Solitary musings on an autumn evening.",
            quote: "Silence is the sanctuary of thought.",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        progressEvents: [],
        collections: [
          {
            id: "c-e2e-1",
            name: "Essential World Literature",
            description: "Foundational narratives.",
            createdAt: new Date().toISOString(),
          },
        ],
        collectionItems: [
          {
            id: "ci-e2e-1",
            collectionId: "c-e2e-1",
            libraryEntryId: "e-e2e-1",
          },
        ],
      },
    };

    await page.goto("/settings");
    await page.waitForLoadState("domcontentloaded");

    const validJsonBuffer = Buffer.from(JSON.stringify(testBackup, null, 2));
    await page.locator("#curio-backup-file-input").setInputFiles({
      name: "curio-restoration-test.json",
      mimeType: "application/json",
      buffer: validJsonBuffer,
    });

    // Verify inspection preview appears with counts
    await expect(page.getByText("Backup Inspection Verified")).toBeVisible();
    await expect(page.getByText("Ready to Restore Archive")).toBeVisible();
    await expect(page.getByText("Full Replacement Notice")).toBeVisible();

    // Verify Restore button is initially disabled without confirmation
    const restoreBtn = page.getByRole("button", { name: "Restore Archive" });
    await expect(restoreBtn).toBeDisabled();

    // Check confirmation checkbox
    await page.getByLabel(/I understand that this action replaces all local data/i).check();
    await expect(restoreBtn).toBeEnabled();

    // Execute restore
    await restoreBtn.click();
    await expect(page.getByText("Restoration Complete")).toBeVisible();

    // Verify restored items exist in Library
    await page.goto("/library");
    await page.waitForLoadState("domcontentloaded");
    await expect(page.getByText("Pride and Prejudice").first()).toBeVisible();

    // Verify restored items exist in Cinema
    await page.goto("/cinema");
    await page.waitForLoadState("domcontentloaded");
    await expect(page.getByText("Seven Samurai").first()).toBeVisible();

    // Verify restored items exist in Collections
    await page.goto("/collections");
    await page.waitForLoadState("domcontentloaded");
    await expect(page.getByText("Essential World Literature")).toBeVisible();

    // Verify restored items exist in Journal (both linked and standalone reflections)
    await page.goto("/journal");
    await page.waitForLoadState("domcontentloaded");
    await expect(page.getByText("It is a truth universally acknowledged.").first()).toBeVisible();
    await expect(page.getByText("Solitary musings on an autumn evening.").first()).toBeVisible();
  });

  test("rejects backup file exceeding maximum size limit before reading into memory", async ({ page }) => {
    await page.goto("/settings");
    await page.waitForLoadState("domcontentloaded");

    // Create a 16MB buffer to exceed 15MB limit
    const hugeBuffer = Buffer.alloc(16 * 1024 * 1024, "x");
    await page.locator("#curio-backup-file-input").setInputFiles({
      name: "oversized-backup.json",
      mimeType: "application/json",
      buffer: hugeBuffer,
    });

    await expect(page.getByText("Backup File Rejected — Validation Errors:")).toBeVisible();
    await expect(page.getByText(/File size exceeds maximum permitted limit/i)).toBeVisible();
  });
});
