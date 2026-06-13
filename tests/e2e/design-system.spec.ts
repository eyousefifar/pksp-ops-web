import { expect, test } from "@playwright/test";
import { skipWhenFixtureModeIsUnsafe } from "./fixture-mode";

skipWhenFixtureModeIsUnsafe();

test("work desk renders Persian RTL platform foundation", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { name: "میز کار" })).toBeVisible();
  await expect(page.getByText("اقدام‌های باز")).toBeVisible();
  await expect(page.locator('main a[href="/correspondence"]')).toBeVisible();
  await expect(page.locator('main a[href="/reports"]')).toBeVisible();
  await expect(page.getByText("داده نمونه")).toBeVisible();
});

test("design system preview remains available", async ({ page }) => {
  await page.goto("/design-system");
  await expect(page.getByRole("heading", { name: "پایه طراحی سامانه" })).toBeVisible();
  await expect(page.getByText("در حال بررسی").filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText("شما به این بخش دسترسی ندارید.")).toBeVisible();
});

test("login page renders ERPNext auth boundary in Persian", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "ورود به سامانه" })).toBeVisible();
  await expect(page.getByLabel("ایمیل")).toBeDisabled();
  await expect(page.getByLabel("رمز عبور")).toBeDisabled();
  await expect(page.getByText("اتصال ERPNext هنوز روی سرور تنظیم نشده است.")).toBeVisible();
});

test("correspondence route renders Persian queue", async ({ page }) => {
  await page.goto("/correspondence");
  await expect(page.getByRole("heading", { name: "مکاتبات" })).toBeVisible();
  await expect(page.getByRole("link", { name: /CORR-0001/ })).toBeVisible();
  await expect(page.getByText("داده نمونه")).toBeVisible();
});

test("correspondence filters render empty Persian state", async ({ page }) => {
  await page.goto("/correspondence?query=NO_MATCH");
  await expect(page.getByRole("heading", { name: "مکاتبات" })).toBeVisible();
  await expect(page.getByText("نامه‌ای برای نمایش وجود ندارد.")).toBeVisible();
});

test("documents route renders Persian metadata library", async ({ page }) => {
  await page.goto("/documents");
  await expect(page.getByRole("heading", { name: "مستندات", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "ایجاد مستند" })).toBeVisible();
  await expect(page.getByText("DOC-0008").filter({ visible: true })).toBeVisible();
  const batchUpload = page.locator('section[aria-labelledby="documents-batch-upload-title"]');
  await expect(batchUpload.getByRole("heading", { name: "ورود گروهی اسکن‌ها" })).toBeVisible();
  await expect(batchUpload.getByText("فایلی انتخاب نشده است")).toBeVisible();
  await expect(batchUpload.getByText("ورود گروهی پس از اتصال ERPNext و مجوز ورود گروهی فعال می‌شود.")).toBeVisible();
  await expect(batchUpload.locator('input[name="files"]')).toBeDisabled();
  await expect(batchUpload.getByLabel("پیشوند عنوان")).toBeDisabled();
  await expect(batchUpload.getByRole("combobox", { name: "روش نام‌گذاری" })).toBeDisabled();
  await expect(batchUpload.getByLabel("دلیل ورود گروهی")).toBeDisabled();
  await expect(batchUpload.getByRole("button", { name: "ثبت ورود گروهی" })).toBeDisabled();
  await expect(page.getByRole("heading", { name: "نماهای سفارشی" })).toBeVisible();
  await expect(page.getByRole("link", { name: /بازبینی خرید/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "مدیریت نماها" })).toBeVisible();
  await expect(page.getByText("مدیریت نماها پس از اتصال ERPNext و مجوز مدیریت نما فعال می‌شود.")).toBeVisible();
  await expect(page.getByLabel("عنوان نما").first()).toBeDisabled();
  await expect(page.getByLabel("دسترسی نما").first()).toBeDisabled();
  await expect(page.getByLabel("نمای موجود").first()).toBeDisabled();
  await expect(page.getByRole("button", { name: "ذخیره نما" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "به‌روزرسانی نما" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "حذف نما" })).toBeDisabled();
  const formTemplates = page.locator('section[aria-labelledby="documents-form-template-title"]');
  await expect(formTemplates.getByRole("heading", { name: "قالب‌های فرم مستند" })).toBeVisible();
  await expect(formTemplates.getByRole("heading", { name: "فرم صورتجلسه کمیته خرید" })).toBeVisible();
  await expect(formTemplates.getByText("قالب‌ها فیلدهای لازم، بخش‌ها، اعتبارسنجی و شرط نمایش")).toBeVisible();
  await expect(formTemplates.getByText("requires_follow_up = true")).toBeVisible();
  await expect(formTemplates.getByRole("textbox", { name: "قالب", exact: true })).toBeDisabled();
  await expect(formTemplates.getByLabel("نوع فیلد")).toBeDisabled();
  await expect(formTemplates.getByLabel("شرط نمایش")).toBeDisabled();
  await expect(formTemplates.getByRole("button", { name: "ایجاد قالب" })).toBeDisabled();
  await expect(formTemplates.getByRole("button", { name: "به‌روزرسانی قالب" })).toBeDisabled();
  await expect(formTemplates.getByRole("button", { name: "بازنشسته کردن قالب" })).toBeDisabled();
  await expect(formTemplates.getByText("طراح فرم پس از اتصال ERPNext و مجوز مدیریت قالب فرم فعال می‌شود.")).toBeVisible();
  await expect(page.getByText("کتابخانه پوشه‌ها")).toBeVisible();
  await expect(page.getByRole("link", { name: /جلسات \/ خرید/ })).toBeVisible();
  await expect(page.getByText("برچسب‌های مستندات")).toBeVisible();
  await expect(page.getByRole("link", { name: /خرید/ }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "طرح‌های طبقه‌بندی" })).toBeVisible();
  await expect(page.getByRole("link", { name: /محرمانه داخلی/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "مدیریت طبقه‌بندی‌ها" })).toBeVisible();
  await expect(page.getByText("مدیریت طبقه‌بندی‌ها پس از اتصال ERPNext و مجوز مدیریت طبقه‌بندی فعال می‌شود.")).toBeVisible();
  await expect(page.getByLabel("عنوان طبقه‌بندی").first()).toBeDisabled();
  await expect(page.getByRole("combobox", { name: "طرح" }).first()).toBeDisabled();
  await expect(page.getByRole("combobox", { name: "طبقه‌بندی موجود" }).first()).toBeDisabled();
  await expect(page.getByRole("button", { name: "ایجاد طبقه‌بندی" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "به‌روزرسانی طبقه‌بندی" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "حذف طبقه‌بندی" })).toBeDisabled();
  await expect(page.getByRole("heading", { name: "مدیریت پوشه‌ها" })).toBeVisible();
  await expect(page.getByText("مدیریت پوشه‌ها پس از اتصال ERPNext و مجوز مدیریت کتابخانه فعال می‌شود.")).toBeVisible();
  await expect(page.getByLabel("مسیر پوشه جدید")).toBeDisabled();
  await expect(page.getByLabel("پوشه فعلی")).toBeDisabled();
  await expect(page.getByLabel("مسیر جدید پوشه")).toBeDisabled();
  await expect(page.getByLabel("پوشه برای حذف")).toBeDisabled();
  await expect(page.getByRole("button", { name: "ایجاد پوشه" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "تغییر نام پوشه" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "حذف پوشه" })).toBeDisabled();
  const filterForm = page.getByRole("form", { name: "فیلترهای مستندات" });
  await expect(filterForm.getByLabel("نگهداری از")).toBeVisible();
  await expect(filterForm.getByRole("textbox", { name: "پوشه", exact: true })).toBeVisible();
  await expect(filterForm.getByRole("textbox", { name: "برچسب", exact: true })).toBeVisible();
  await expect(filterForm.getByRole("textbox", { name: "طبقه‌بندی", exact: true })).toBeVisible();
  await expect(page.getByText("قالب تاریخ: ۲۰۳۱-۰۶-۰۲")).toBeVisible();
  await expect(page.getByText("اقدام‌های گروهی", { exact: true })).toBeVisible();
  await expect(page.getByText("هنوز مستندی انتخاب نشده است.")).toBeVisible();
  await expect(page.getByText("قرارداد بایگانی گروهی")).toBeVisible();
  await expect(page.getByLabel("وضعیت گروهی")).toBeDisabled();
  await expect(page.getByText("خروجی قفل").filter({ visible: true })).toHaveCount(4);
  await expect(page.getByText("بایگانی قفل").filter({ visible: true })).toHaveCount(4);
  await expect(page.getByText("برچسب قفل").filter({ visible: true })).toHaveCount(4);
  await expect(page.getByText("برچسب گروهی", { exact: true })).toBeVisible();
  const bulkTagsForm = page.getByRole("form", { name: "برچسب گروهی" });
  await expect(bulkTagsForm.getByLabel("نوع تغییر")).toBeDisabled();
  await expect(bulkTagsForm.getByRole("textbox", { name: "برچسب‌ها" })).toBeDisabled();
  await expect(bulkTagsForm.getByLabel("دلیل تغییر برچسب گروهی")).toBeDisabled();
  await expect(page.getByText("خروجی فقط پس از اتصال ERPNext فعال می‌شود.")).toBeVisible();
  await expect(page.getByRole("button", { name: "دریافت CSV" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "دریافت بسته فایل‌ها" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "خروجی انتخاب‌شده" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "بسته فایل‌های انتخاب‌شده" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "بایگانی گروهی" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "ثبت برچسب گروهی" })).toBeDisabled();
  await expect(page.getByText("داده نمونه")).toBeVisible();
});

test("documents bulk selection stays safe in fixture mode", async ({ page }) => {
  await page.goto("/documents");

  await page.locator('input[aria-label="انتخاب مستند DOC-0008"]:visible').check();

  await expect(page.getByText("۱ مورد انتخاب شده")).toBeVisible();
  await expect(page.getByRole("button", { name: "خروجی انتخاب‌شده" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "بسته فایل‌های انتخاب‌شده" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "بایگانی گروهی" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "ثبت برچسب گروهی" })).toBeDisabled();
  await expect(page.getByLabel("دلیل بایگانی گروهی")).toBeDisabled();
  await expect(page.getByLabel("دلیل تغییر برچسب گروهی")).toBeDisabled();
  await expect(page.getByText("بایگانی گروهی پس از اتصال ERPNext و مجوز بایگانی فعال می‌شود.")).toBeVisible();
  await expect(page.getByText("تغییر برچسب گروهی پس از اتصال ERPNext و مجوز برچسب فعال می‌شود.")).toBeVisible();

  await page.getByRole("button", { name: "پاک کردن انتخاب" }).click();

  await expect(page.getByText("هنوز مستندی انتخاب نشده است.")).toBeVisible();
});

test("documents create route renders disabled Persian intake form in fixture mode", async ({ page }) => {
  await page.goto("/documents/new");
  await expect(page.getByRole("heading", { name: "ایجاد مستند" })).toBeVisible();
  await expect(page.getByText("ثبت فراداده اولیه در ERPNext؛ فایل و نسخه‌ها بعد از ایجاد مستند اضافه می‌شوند.")).toBeVisible();
  await expect(page.getByText("مستند جدید با وضعیت پیش‌نویس و بایگانی فعال ساخته می‌شود.")).toBeVisible();
  await expect(page.getByLabel("عنوان")).toBeDisabled();
  await expect(page.getByLabel("دسته")).toBeDisabled();
  await expect(page.getByLabel("توضیح")).toBeDisabled();
  await expect(page.getByText("ایجاد مستند پس از اتصال ERPNext و ورود کاربر مجاز فعال می‌شود.")).toBeVisible();
  await expect(page.getByRole("button", { name: "ثبت مستند" })).toBeDisabled();
});

test("documents filters render empty Persian state", async ({ page }) => {
  await page.goto("/documents?query=NO_MATCH");
  await expect(page.getByRole("heading", { name: "مستندات", exact: true })).toBeVisible();
  await expect(page.getByText("مستندی برای نمایش وجود ندارد.")).toBeVisible();
});

test("documents retention filters narrow fixture results", async ({ page }) => {
  await page.goto("/documents?retentionFrom=2033-01-01&retentionTo=2033-12-31");
  await expect(page.getByRole("heading", { name: "مستندات", exact: true })).toBeVisible();
  await expect(page.getByText("DOC-0021").filter({ visible: true })).toBeVisible();
  await expect(page.getByText("DOC-0008").filter({ visible: true })).toHaveCount(0);
});

test("documents folder filter narrows fixture results", async ({ page }) => {
  await page.goto(`/documents?folder=${encodeURIComponent("جلسات / خرید")}`);
  await expect(page.getByRole("heading", { name: "مستندات", exact: true })).toBeVisible();
  await expect(page.getByRole("form", { name: "فیلترهای مستندات" }).getByRole("textbox", { name: "پوشه", exact: true })).toHaveValue("جلسات / خرید");
  await expect(page.getByRole("link", { name: /جلسات \/ خرید/ })).toHaveAttribute("aria-current", "page");
  await expect(page.getByText("DOC-0008").filter({ visible: true })).toBeVisible();
  await expect(page.getByText("DOC-0012").filter({ visible: true })).toHaveCount(0);
});

test("documents tag filter narrows fixture results", async ({ page }) => {
  await page.goto(`/documents?tag=${encodeURIComponent("خرید")}`);
  await expect(page.getByRole("heading", { name: "مستندات", exact: true })).toBeVisible();
  await expect(page.getByRole("form", { name: "فیلترهای مستندات" }).getByRole("textbox", { name: "برچسب", exact: true })).toHaveValue("خرید");
  await expect(page.getByText("DOC-0008").filter({ visible: true })).toBeVisible();
  await expect(page.getByText("DOC-0012").filter({ visible: true })).toHaveCount(0);
});

test("documents classification filter narrows fixture results", async ({ page }) => {
  await page.goto(`/documents?classification=${encodeURIComponent("محرمانه داخلی")}`);
  await expect(page.getByRole("heading", { name: "مستندات", exact: true })).toBeVisible();
  await expect(page.getByRole("form", { name: "فیلترهای مستندات" }).getByRole("textbox", { name: "طبقه‌بندی", exact: true })).toHaveValue("محرمانه داخلی");
  await expect(page.getByRole("link", { name: /محرمانه داخلی/ })).toHaveAttribute("aria-current", "page");
  await expect(page.getByText("DOC-0012").filter({ visible: true })).toBeVisible();
  await expect(page.getByText("DOC-0008").filter({ visible: true })).toHaveCount(0);
});

test("documents custom view restores fixture filters", async ({ page }) => {
  await page.goto("/documents?view=purchase-review");
  await expect(page.getByRole("heading", { name: "مستندات", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /بازبینی خرید/ })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("form", { name: "فیلترهای مستندات" }).getByRole("textbox", { name: "برچسب", exact: true })).toHaveValue("خرید");
  await expect(page.getByText("DOC-0008").filter({ visible: true })).toBeVisible();
  await expect(page.getByText("DOC-0012").filter({ visible: true })).toHaveCount(0);
});

test("documents sortable columns preserve fixture order through the route", async ({ page }) => {
  await page.goto("/documents?sortBy=name&sortDir=desc");
  await expect(page.getByRole("heading", { name: "مستندات", exact: true })).toBeVisible();
  await expect(page.getByText(/DOC-00(08|12|21|30)/).filter({ visible: true }).first()).toContainText("DOC-0030");

  if ((page.viewportSize()?.width ?? 0) >= 768) {
    await page.goto("/documents");
    await page.getByRole("link", { name: "مرتب‌سازی شماره صعودی" }).click();
    await expect(page).toHaveURL(/sortBy=name/);
    await expect(page).toHaveURL(/sortDir=asc/);
    await expect(page.getByText(/DOC-00(08|12|21|30)/).filter({ visible: true }).first()).toContainText("DOC-0008");
  }
});

test("documents detail route renders metadata and version history", async ({ page }) => {
  await page.goto("/documents/DOC-0008");
  await expect(page.getByRole("heading", { name: "صورتجلسه کمیته خرید" })).toBeVisible();
  await expect(page.getByText("تاریخچه نسخه‌ها")).toBeVisible();
  await expect(page.getByText("امنیت فایل").filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText("تایید شده").filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText("پیش‌نمایش فعال نیست").filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "تاریخچه گردش کار" })).toBeVisible();
  await expect(page.getByText("پیش نویس به در بررسی")).toBeVisible();
  await expect(page.getByText("دلیل: فراداده تکمیل شد و مستند برای بازبینی کمیته خرید ارسال شد.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "ویرایش فراداده" })).toBeVisible();
  await expect(page.getByText("فیلدهای کوتاه حداکثر ۲۴۰ کاراکتر و توضیحات حداکثر ۲۰۰۰ کاراکتر است.")).toBeVisible();
  await expect(page.getByText("حداکثر ۲۰ برچسب؛ هر برچسب حداکثر ۵۰ کاراکتر. برچسب‌ها را با ویرگول جدا کنید.")).toBeVisible();
  await expect(page.getByText("برای ویرایش واقعی باید اتصال ERPNext و مجوز ویرایش مستند فعال باشد.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "افزودن نسخه جدید" })).toBeVisible();
  await expect(page.getByText("انتخاب فایل")).toBeVisible();
  await expect(page.getByText("فایلی انتخاب نشده است")).toBeVisible();
  await expect(page.getByText("فرمت‌های مجاز: پی‌دی‌اف، ورد، اکسل، پی‌ان‌جی و جی‌پی‌جی. حداکثر حجم: ۲۵ مگابایت.")).toBeVisible();
  await expect(page.getByText("برای بارگذاری واقعی باید اتصال ERPNext و مجوز مستند فعال باشد.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "پردازش OCR" })).toBeVisible();
  await expect(page.getByText("متن استخراج‌شده از فایل‌های اسکن‌شده در ERPNext نگهداری می‌شود")).toBeVisible();
  await expect(page.getByText("آماده جستجو").first()).toBeVisible();
  await expect(page.getByText("متن فایل استخراج‌شده و برای جستجوی محتوایی در دسترس است.")).toBeVisible();
  await expect(page.getByText("مصوبات کمیته خرید: پیگیری تامین پمپ‌ها")).toBeVisible();
  await expect(page.getByLabel("دلیل درخواست OCR")).toBeDisabled();
  await expect(page.getByRole("button", { name: "درخواست OCR" })).toBeDisabled();
  await expect(page.getByText("درخواست OCR پس از اتصال ERPNext و مجوز پردازش OCR فعال می‌شود.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "اشتراک امن" })).toBeVisible();
  await expect(page.getByText("اشتراک فقط با کاربر داخلی و از مسیر مجوز ERPNext ثبت می‌شود.")).toBeVisible();
  await expect(page.getByLabel("گیرنده")).toBeDisabled();
  await expect(page.getByLabel("تاریخ انقضا")).toBeDisabled();
  await expect(page.getByLabel("پیام اشتراک")).toBeDisabled();
  await expect(page.getByRole("button", { name: "ثبت اشتراک" })).toBeDisabled();
  await expect(page.getByText("اشتراک امن پس از اتصال ERPNext و مجوز اشتراک مستند فعال می‌شود.")).toBeVisible();
  await expect(page.getByText("اشتراک‌های فعال")).toBeVisible();
  await expect(page.getByText("manager@example.com")).toBeVisible();
  await expect(page.getByText("برای بازبینی مصوبه‌های کمیته خرید.")).toBeVisible();
  await expect(page.getByLabel("دلیل لغو اشتراک")).toBeDisabled();
  await expect(page.getByRole("button", { name: "لغو اشتراک" })).toBeDisabled();
  await expect(page.getByText("لغو اشتراک پس از اتصال ERPNext و مجوز لغو اشتراک فعال می‌شود.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "نظرها" })).toBeVisible();
  await expect(page.getByText("نظرها فقط برای کاربران مجاز مستند نمایش داده می‌شوند")).toBeVisible();
  await expect(page.getByLabel("متن نظر")).toBeDisabled();
  await expect(page.getByRole("button", { name: "ثبت نظر" })).toBeDisabled();
  await expect(page.getByText("ثبت نظر پس از اتصال ERPNext و مجوز نظرگذاری فعال می‌شود.")).toBeVisible();
  await expect(page.getByText("لطفا بند مربوط به پیگیری خرید پمپ‌ها")).toBeVisible();
  await expect(page.getByText("@secretariat", { exact: true })).toBeVisible();
  await expect(page.getByText("باز", { exact: true })).toBeVisible();
  await expect(page.getByText("حل شده", { exact: true })).toBeVisible();
  await expect(page.getByLabel("دلیل حل نظر")).toBeDisabled();
  await expect(page.getByRole("button", { name: "حل نظر" })).toBeDisabled();
  await expect(page.getByText("حل نظر پس از اتصال ERPNext و مجوز حل نظر فعال می‌شود.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "کنترل وضعیت نهایی" })).toBeVisible();
  await expect(page.getByText("برای تغییر وضعیت نهایی، دلیل الزامی است و ERPNext مجوز workflow را کنترل می‌کند.")).toBeVisible();
  await expect(page.getByLabel("وضعیت نهایی جدید")).toBeDisabled();
  await expect(page.getByLabel("دلیل تغییر وضعیت نهایی")).toBeDisabled();
  await expect(page.getByText("برای تغییر وضعیت نهایی باید اتصال ERPNext و مجوز workflow مستند فعال باشد.")).toBeVisible();
  const digitalStampPanel = page.locator("section[aria-labelledby='document-digital-stamp-title']");
  await expect(digitalStampPanel.getByText("مهرهای دیجیتال در ERPNext تعریف می‌شوند")).toBeVisible();
  await expect(digitalStampPanel.getByText("مهر انتقال به بایگانی").first()).toBeVisible();
  await expect(digitalStampPanel.getByText("مهر توقف حقوقی").first()).toBeVisible();
  await expect(digitalStampPanel.getByText("مصوبات جلسه ثبت شد و مستند آماده انتقال در پایان دوره فعال است.")).toBeVisible();
  await expect(digitalStampPanel.getByRole("combobox", { name: "مهر" })).toBeDisabled();
  await expect(digitalStampPanel.getByLabel("تاریخ نگهداری")).toBeDisabled();
  await expect(digitalStampPanel.getByLabel("دلیل ثبت مهر")).toBeDisabled();
  await expect(digitalStampPanel.getByRole("button", { name: "ثبت مهر" })).toBeDisabled();
  await expect(digitalStampPanel.getByLabel("دلیل بازگشت مهر")).toBeDisabled();
  await expect(digitalStampPanel.getByRole("button", { name: "بازگشت مهر" })).toBeDisabled();
  await expect(digitalStampPanel.getByText("ثبت مهر دیجیتال پس از اتصال ERPNext و مجوز workflow بایگانی فعال می‌شود.")).toBeVisible();
  await expect(digitalStampPanel.getByText("بازگشت مهر دیجیتال پس از اتصال ERPNext و مجوز بازگشت مهر فعال می‌شود.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "بازیابی نسخه" })).toBeVisible();
  await expect(page.getByText("برای بازیابی نسخه، دلیل الزامی است و ERPNext نسخه انتخاب‌شده را نسخه جاری می‌کند.")).toBeVisible();
  await expect(page.getByLabel("نسخه هدف")).toBeDisabled();
  await expect(page.getByLabel("دلیل بازیابی نسخه")).toBeDisabled();
  await expect(page.getByRole("button", { name: "بازیابی نسخه" })).toBeDisabled();
  await expect(page.getByText("بازیابی نسخه پس از اتصال ERPNext و مجوز کنترل نسخه فعال می‌شود.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "کنترل بایگانی" })).toBeVisible();
  await expect(page.getByText("برای تغییر وضعیت، دلیل الزامی است. برای وضعیت‌های فعال، نیمه فعال و بایگانی، تاریخ نگهداری هم لازم است.")).toBeVisible();
  await expect(page.getByText("تاریخ را با قالب ۲۰۳۱-۰۶-۰۲ وارد کنید.", { exact: true })).toBeVisible();
  await expect(page.getByLabel("وضعیت جدید")).toBeDisabled();
  await expect(page.getByLabel("دلیل تغییر", { exact: true })).toBeDisabled();
  await expect(page.getByText("برای تغییر وضعیت بایگانی باید اتصال ERPNext و مجوز بایگانی مستند فعال باشد.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "درخواست امحای نگهداری" })).toBeVisible();
  await expect(page.getByText("درخواست امحا فقط برای مستندهای بایگانی‌شده (غیرفعال) مجاز است. مستندهای توقف حقوقی قابل امحا نیستند.")).toBeVisible();
  await expect(page.getByLabel("دلیل درخواست امحا")).toBeDisabled();
  await expect(page.getByRole("button", { name: "ثبت درخواست امحا" })).toBeDisabled();
  await expect(page.getByText("امحا فقط برای مستندهای بایگانی‌شده (غیرفعال) مجاز است.", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "ویرایش همزمان" })).toBeVisible();
  await expect(page.getByText("وضعیت همکاری روی این مستند و آمادگی اتصال به ارائه‌دهنده ویرایش مشترک.")).toBeVisible();
  await expect(page.getByText("ویرایش از طریق بارگذاری نسخه کنترل‌شده انجام می‌شود.")).toBeVisible();
  await expect(page.getByText("ویرایش همزمان در داده نمونه فعال نیست.")).toBeVisible();
});

test("documents draft detail renders first-version handoff", async ({ page }) => {
  await page.goto("/documents/DOC-0042");
  await expect(page.getByRole("heading", { name: "سند کنترل کیفیت" })).toBeVisible();
  await expect(page.getByText("هنوز نسخه‌ای برای این مستند ثبت نشده است.")).toBeVisible();
  await expect(page.getByText("پس از ایجاد فراداده، نسخه اول فایل را از بخش افزودن نسخه جدید بارگذاری کنید.")).toBeVisible();
  await expect(page.getByText("ثبت وضعیت پیش نویس")).toBeVisible();
  await expect(page.getByText("فراداده اولیه مستند ثبت شد و نسخه اول فایل هنوز بارگذاری نشده است.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "افزودن نسخه جدید" })).toBeVisible();
  await expect(page.getByText("برای تکمیل مستند، نسخه اول فایل را بارگذاری کنید. پس از ثبت، تاریخچه نسخه‌ها به‌روزرسانی می‌شود.")).toBeVisible();
  await expect(page.getByText("برای بارگذاری واقعی باید اتصال ERPNext و مجوز مستند فعال باشد.")).toBeVisible();
  await expect(page.getByRole("button", { name: "بارگذاری نسخه اول" })).toBeDisabled();
});

test("documents missing detail route hides unavailable records", async ({ page }) => {
  await page.goto("/documents/UNKNOWN-DOC");
  await expect(page.getByText("مستند پیدا نشد.")).toBeVisible();
});

test("documents detail OCR panel renders safely on mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/documents/DOC-0008");

  await expect(page.getByRole("heading", { name: "صورتجلسه کمیته خرید" })).toBeVisible();
  const ocrSection = page.locator("section[aria-labelledby='document-ocr-title']");
  await expect(ocrSection.getByRole("heading", { name: "پردازش OCR" })).toBeVisible();
  await expect(ocrSection.getByText("متن استخراج‌شده از فایل‌های اسکن‌شده در ERPNext نگهداری می‌شود")).toBeVisible();
  await expect(ocrSection.getByText("آماده جستجو").first()).toBeVisible();
  await expect(ocrSection.getByText("متن فایل استخراج‌شده و برای جستجوی محتوایی در دسترس است.")).toBeVisible();
  await expect(ocrSection.getByText("مصوبات کمیته خرید: پیگیری تامین پمپ‌ها")).toBeVisible();
  await expect(ocrSection.getByLabel("دلیل درخواست OCR")).toBeDisabled();
  await expect(ocrSection.getByRole("button", { name: "درخواست OCR" })).toBeDisabled();
  await expect(ocrSection.getByText("درخواست OCR پس از اتصال ERPNext و مجوز پردازش OCR فعال می‌شود.")).toBeVisible();

  // Verify layout does not overflow horizontally
  const bodyBox = await page.locator("body").boundingBox();
  expect(bodyBox?.width).toBeLessThanOrEqual(375);
});

test("document download API is safe while ERPNext is not configured", async ({ request }) => {
  const response = await request.get("/api/documents/DOC-0008/download?version=v1.2");

  expect(response.status()).toBe(404);
  await expect(response.json()).resolves.toEqual({ error: "not_found" });
});

test("document preview API is safe while ERPNext is not configured", async ({ request }) => {
  const response = await request.get("/api/documents/DOC-0008/preview?version=v1.2");

  expect(response.status()).toBe(404);
  await expect(response.json()).resolves.toEqual({ error: "not_found" });
});

test("documents export API is safe while ERPNext is not configured", async ({ request }) => {
  const response = await request.get("/api/documents/export?retentionFrom=2031-06-02&format=package&names=DOC-0008,../secret");

  expect(response.status()).toBe(404);
  await expect(response.json()).resolves.toEqual({ error: "not_found" });
});

test("current session API is safe when no auth cookie exists", async ({ request }) => {
  const response = await request.get("/api/auth/session");
  expect(response.ok()).toBeTruthy();
  await expect(response.json()).resolves.toEqual({ user: null });
});
