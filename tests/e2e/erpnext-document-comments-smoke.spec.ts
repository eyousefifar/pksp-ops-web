import { expect, test } from "@playwright/test";

type ErpnextDocumentCommentsConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      enabled: true;
      user: string;
      password: string;
      documentTitle: string;
      commentBody: string;
      resolveReason: string;
    };

const requiredEnvNames = [
  "FRAPPE_BASE_URL",
  "AUTH_SESSION_SECRET",
  "PKSP_E2E_USER",
  "PKSP_E2E_PASSWORD",
] as const;

const liveConfig = resolveErpnextDocumentCommentsConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("ERPNext document comments smoke", () => {
  test("logs in, creates a live document, adds a comment, and resolves it", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "ERPNext document comments smoke runs only once on Chromium.");
    test.skip(!liveConfig.enabled, liveConfig.enabled ? "" : liveConfig.reason);

    if (!liveConfig.enabled) {
      return;
    }

    await page.goto(`/login?next=${encodeURIComponent("/documents/new")}`);
    await expect(page.getByRole("heading", { name: "ورود به سامانه" })).toBeVisible();
    await expect(page.getByLabel("ایمیل")).toBeEnabled();
    await expect(page.getByLabel("رمز عبور")).toBeEnabled();

    await page.getByLabel("ایمیل").fill(liveConfig.user);
    await page.getByLabel("رمز عبور").fill(liveConfig.password);
    await Promise.all([
      page.waitForURL("**/documents/new", { timeout: 30_000 }),
      page.getByRole("button", { name: "ورود" }).click(),
    ]);

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "ایجاد مستند" })).toBeVisible();

    // Fill create form
    await page.getByLabel("عنوان").fill(liveConfig.documentTitle);
    await page.getByLabel("دسته").selectOption("meeting");
    await page.getByLabel("مالک").fill(liveConfig.user);
    await page.getByLabel("واحد").fill("آزمون E2E نظر");
    await page.getByLabel("پوشه").fill("/e2e-comments-smoke");
    await page.getByLabel("طبقه‌بندی").fill("smoke-test-comments");
    await page.getByLabel("رکورد مرتبط").fill("REL-E2E-COMMENTS-001");
    await page.getByLabel("برچسب‌ها").fill("e2e, smoke, comments");
    await page.getByLabel("توضیح").fill("این مستند در آزمون دودی زنده نظرها ساخته شده است.");
    await page.getByLabel("یادداشت اثر").fill("بدون اثر side-effect در صورت حذف.");

    await page.getByRole("button", { name: "ثبت مستند" }).click();

    // Verify creation success
    await expect
      .poll(
        async () => page.getByText("مستند جدید در ERPNext ایجاد شد.").isVisible(),
        { message: "Waiting for document creation success", timeout: 30_000 },
      )
      .toBe(true);

    const viewLink = page.getByRole("link", { name: "مشاهده مستند ایجادشده" });
    await expect(viewLink).toBeVisible();

    await Promise.all([
      page.waitForURL(/\/documents\/DOC-/, { timeout: 30_000 }),
      viewLink.click(),
    ]);

    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();
    await expect(page.getByText(liveConfig.documentTitle)).toBeVisible();

    // Verify comments section is available
    const commentsSection = page.locator("section[aria-labelledby='document-comments-title']");
    await expect(commentsSection).toBeVisible();

    const commentForm = commentsSection.getByRole("form", { name: "ثبت نظر" });
    await expect(commentForm.getByLabel("متن نظر")).toBeEnabled();

    // Add a comment
    await commentForm.getByLabel("متن نظر").fill(liveConfig.commentBody);
    await commentForm.getByRole("button", { name: "ثبت نظر" }).click();

    // Verify comment success and the comment appears
    await expect
      .poll(
        async () => commentForm.getByText("نظر برای ERPNext ارسال شد.").isVisible(),
        { message: "Waiting for comment submission success", timeout: 30_000 },
      )
      .toBe(true);

    // After refresh, the new comment should appear in the list
    const commentItem = commentsSection.locator("article").filter({ hasText: liveConfig.commentBody });
    await expect(commentItem).toBeVisible({ timeout: 30_000 });
    await expect(commentItem.getByText("باز")).toBeVisible();

    // Resolve the comment
    const resolveForm = commentItem.getByRole("form", { name: /حل نظر/ });
    await expect(resolveForm.getByLabel("دلیل حل نظر")).toBeEnabled();
    await resolveForm.getByLabel("دلیل حل نظر").fill(liveConfig.resolveReason);
    await resolveForm.getByRole("button", { name: "حل نظر" }).click();

    await expect(
      page.getByText("درخواست حل نظر برای ERPNext ارسال شد.").first(),
    ).toBeVisible({ timeout: 30_000 });

    // Verify the comment is resolved
    await expect
      .poll(
        async () => commentItem.getByText("حل شده", { exact: true }).isVisible(),
        { message: "Waiting for comment resolution", timeout: 30_000 },
      )
      .toBe(true);

    await expect(commentItem.getByText(`دلیل: ${liveConfig.resolveReason}`)).toBeVisible();
  });
});

function resolveErpnextDocumentCommentsConfig(env: NodeJS.ProcessEnv): ErpnextDocumentCommentsConfig {
  if (env.PKSP_E2E_ERPNEXT_DOCUMENT_COMMENTS !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_ERPNEXT_DOCUMENT_COMMENTS=1 to run the live ERPNext document comments smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live document comments env: ${missing.join(", ")}`,
    };
  }

  const runId = (env.PKSP_E2E_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");
  const documentTitle = env.PKSP_E2E_DOCUMENT_TITLE?.trim() || `E2E Comments Smoke ${runId}`;

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
    documentTitle,
    commentBody: env.PKSP_E2E_COMMENT_BODY?.trim() || `نظر آزمون دودی زنده. شناسه اجرا: ${runId}`,
    resolveReason: env.PKSP_E2E_RESOLVE_REASON?.trim() || `حل شده در آزمون دودی. شناسه اجرا: ${runId}`,
  };
}
