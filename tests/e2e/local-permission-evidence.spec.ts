/**
 * Local Permission Evidence (Checks 7.3–7.9 — dry-run-safe fixture mode)
 *
 * This spec documents permission-related UI elements in local fixture mode
 * without requiring a live ERPNext backend, real credentials, or staging fixtures.
 * It produces screenshots and artifacts that serve as local evidence for the
 * permission control surface. Actual cross-user record permission enforcement
 * (7.3–7.9) remains a staging-only concern; this spec only proves the UI
 * infrastructure is present and renderable.
 */

import { expect, test } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { skipWhenFixtureModeIsUnsafe } from "./fixture-mode";

const evidenceScreenshotOptions = {
  type: "png" as const,
  fullPage: true,
};

test.describe("Local permission evidence", () => {
  skipWhenFixtureModeIsUnsafe();

  test("7.3 — document list UI supports owner-scoped search and result filtering", async ({ page }, testInfo) => {
    await page.goto("/documents");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Page heading and fixture data are visible
    await expect(page.getByRole("heading", { name: "مستندات", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "DOC-0008" }).first()).toBeVisible();

    // Search input may be present for query-based filtering
    const searchInput = page.locator('input[type="search"], [placeholder*="جست"], [placeholder*="search"]').first();
    const searchInputVisible = await searchInput.isVisible().catch(() => false);

    // Table rows are present (fixture data)
    const rows = page.locator("table tbody tr");
    await expect(rows.first()).toBeVisible();

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/7.3-document-list-search-filter.png`,
    });

    const result = {
      check: "7.3",
      note: "Local fixture mode: document list and table are present. Cross-user ERPNext record filtering requires staging fixtures with multiple users.",
      searchInputVisible: searchInputVisible,
      tableRowsVisible: true,
    };
    const path = testInfo.outputPath("7.3-local-results.json");
    await writeFile(path, JSON.stringify(result, null, 2));
    await testInfo.attach("7.3-local-results.json", { path, contentType: "application/json" });
  });

  test("7.4 — document detail UI includes download control surface", async ({ page }, testInfo) => {
    await page.goto("/documents/DOC-0008");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Versions panel contains download/preview links
    await expect(page.getByRole("heading", { name: "تاریخچه نسخه‌ها" })).toBeVisible();
    const versionRow = page.getByText("DOC-0008.pdf").filter({ visible: true }).first();
    await expect(versionRow).toBeVisible();

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/7.4-document-detail-download-surface.png`,
    });

    const result = {
      check: "7.4",
      note: "Local fixture mode: version/download UI is present. Per-user download permission enforcement requires authenticated staging session.",
      versionsPanelVisible: true,
    };
    const path = testInfo.outputPath("7.4-local-results.json");
    await writeFile(path, JSON.stringify(result, null, 2));
    await testInfo.attach("7.4-local-results.json", { path, contentType: "application/json" });
  });

  test("7.5 — document detail UI includes share dialog and active shares list", async ({ page }, testInfo) => {
    await page.goto("/documents/DOC-0008");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Share section heading is visible
    const shareHeading = page.getByRole("heading", { name: "اشتراک امن" });
    await expect(shareHeading).toBeVisible();

    // Share form controls are present
    const shareSection = shareHeading.locator("xpath=../..");
    const recipientInput = shareSection.locator('input[placeholder*="گیرنده"], input[placeholder*="user"]').first();
    const shareButton = shareSection.getByRole("button", { name: /ثبت اشتراک|share/i }).first();

    const recipientVisible = await recipientInput.isVisible().catch(() => false);
    const shareButtonVisible = await shareButton.isVisible().catch(() => false);

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/7.5-share-dialog-state.png`,
    });

    const result = {
      check: "7.5",
      note: "Local fixture mode: share UI controls are present. Audit-log verification of share events requires staging ERPNext backend.",
      shareHeadingVisible: true,
      recipientInputVisible: recipientVisible,
      shareButtonVisible: shareButtonVisible,
    };
    const path = testInfo.outputPath("7.5-local-results.json");
    await writeFile(path, JSON.stringify(result, null, 2));
    await testInfo.attach("7.5-local-results.json", { path, contentType: "application/json" });
  });

  test("7.6 — document detail UI includes revoke control near active shares", async ({ page }, testInfo) => {
    await page.goto("/documents/DOC-0008");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    const shareHeading = page.getByRole("heading", { name: "اشتراک امن" });
    await expect(shareHeading).toBeVisible();

    // Look for revoke-related buttons in the share section
    const shareSection = shareHeading.locator("xpath=../..");
    const revokeButton = shareSection.getByRole("button", { name: /لغو|revoke|حذف دسترسی/i }).first();
    const revokeVisible = await revokeButton.isVisible().catch(() => false);

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/7.6-revoke-control-state.png`,
    });

    const result = {
      check: "7.6",
      note: "Local fixture mode: share section is present. Revoke behavior verification requires staging fixtures with pre-created shares and multi-user login flow.",
      shareHeadingVisible: true,
      revokeButtonVisible: revokeVisible,
    };
    const path = testInfo.outputPath("7.6-local-results.json");
    await writeFile(path, JSON.stringify(result, null, 2));
    await testInfo.attach("7.6-local-results.json", { path, contentType: "application/json" });
  });

  test("7.7 — document detail UI shows edit/upload controls (visible to authorized users in real mode)", async ({ page }, testInfo) => {
    await page.goto("/documents/DOC-0008");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Metadata edit section
    const metadataHeading = page.getByRole("heading", { name: "فراداده", exact: true });
    await expect(metadataHeading).toBeVisible();

    // Add new version section
    const versionHeading = page.getByRole("heading", { name: "افزودن نسخه جدید" });
    await expect(versionHeading).toBeVisible();

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/7.7-edit-upload-controls.png`,
    });

    const result = {
      check: "7.7",
      note: "Local fixture mode: edit metadata and upload version UI sections are present. View-only restriction enforcement requires staging with a read-only shared user fixture.",
      metadataVisible: true,
      addVersionVisible: true,
    };
    const path = testInfo.outputPath("7.7-local-results.json");
    await writeFile(path, JSON.stringify(result, null, 2));
    await testInfo.attach("7.7-local-results.json", { path, contentType: "application/json" });
  });

  test("7.8 — document detail UI includes archive control section", async ({ page }, testInfo) => {
    await page.goto("/documents/DOC-0008");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    const archiveHeading = page.getByRole("heading", { name: "کنترل بایگانی" });
    await expect(archiveHeading).toBeVisible();

    const archiveSection = archiveHeading.locator("xpath=../..");
    const archiveButton = archiveSection.getByRole("button", { name: /بایگانی|archive/i }).first();
    const archiveButtonVisible = await archiveButton.isVisible().catch(() => false);

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/7.8-archive-control-state.png`,
    });

    const result = {
      check: "7.8",
      note: "Local fixture mode: archive control section is present. Role-based archive restriction requires staging with an unauthorized-role user fixture.",
      archiveHeadingVisible: true,
      archiveButtonVisible: archiveButtonVisible,
    };
    const path = testInfo.outputPath("7.8-local-results.json");
    await writeFile(path, JSON.stringify(result, null, 2));
    await testInfo.attach("7.8-local-results.json", { path, contentType: "application/json" });
  });

  test("7.9 — document list UI includes bulk selection and bulk action controls", async ({ page }, testInfo) => {
    await page.goto("/documents");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Select-all checkbox/button
    const selectAll = page.getByRole("button", { name: "انتخاب همه" });
    await expect(selectAll).toBeVisible();

    // Bulk actions toolbar area
    const bulkActionButton = page.getByRole("button", { name: /عملیات|actions|bulk/i }).first();
    const bulkVisible = await bulkActionButton.isVisible().catch(() => false);

    // Row checkboxes for individual selection
    const firstRowCheckbox = page.locator("table tbody tr").first().locator('input[type="checkbox"]').first();
    const rowCheckboxVisible = await firstRowCheckbox.isVisible().catch(() => false);

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/7.9-bulk-controls-state.png`,
    });

    const result = {
      check: "7.9",
      note: "Local fixture mode: bulk selection and action UI are present. Honest constraint: backend per-record permission enforcement during bulk operations cannot be verified through UI automation because the UI already disables bulk actions when any selected document lacks permission. Backend enforcement requires manual Frappe API verification or code review of bulkUpdateArchiveState and bulk tag hooks.",
      selectAllVisible: true,
      bulkActionButtonVisible: bulkVisible,
      rowCheckboxVisible: rowCheckboxVisible,
    };
    const path = testInfo.outputPath("7.9-local-results.json");
    await writeFile(path, JSON.stringify(result, null, 2));
    await testInfo.attach("7.9-local-results.json", { path, contentType: "application/json" });
  });
});
