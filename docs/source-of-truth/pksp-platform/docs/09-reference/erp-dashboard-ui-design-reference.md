# مرجع طراحی داشبورد ERP

## منابع بررسی‌شده

### ۱. Figma Dashboard Templates
- [Figma Dashboard Templates](https://www.figma.com/templates/dashboard-designs/)
- مجموعه‌ای از کامپوننت‌های قابل استفاده مجدد برای داشبورد: ویجت‌ها، آمار، استایل‌ها و سمبل‌ها.
- الگوهای مختلفی برای داشبوردهای مدیریتی و داده‌محور ارائه می‌دهد.

### ۲. Ant Design Dashboard Template for Figma
- [Ant Design Dashboard Template for Figma](https://www.antforfigma.com/templates/dashboard-template)
- ساخته‌شده برای اپلیکیشن‌های ادمین/داده‌سنگین.
- شامل جدول‌ها، جدول‌های مرتب‌شده، کارت‌های خلاصه آمار، وضعیت‌های ناوبری سایدبار، پنل‌های فیلتر، ظروف نمودار، Figma Variables و Tokens Studio.
- پایه گرید ۴ پیکسلی.

### ۳. TailAdmin Figma Dashboard UI Kits Roundup
- [TailAdmin Figma Dashboard UI Kits Roundup](https://tailadmin.com/blog/figma-dashboard-ui-kits)
- کیت‌های داشبورد با سبک Tailwind: فاصله‌گذاری، تایپوگرافی و رنگ‌های یکپارچه.
- مناسب handoff به توسعه‌دهنده، لایه‌بندی واکنش‌گرا، ساختار auto-layout/design-system.
- جدول‌ها، فرم‌ها، نمودارها و کامپوننت‌های مقیاس‌پذیر.

## جهت طراحی انتخاب‌شده برای PKSP

- **RTL فارسی**: رابط راست‌به‌چپ با فونت Vazirmatn.
- **ERP / داده‌سنگین**: تمرکز بر جداول، فیلترها، نوار ابزار و آمار.
- **فشرده (Compact)**: فاصله‌گذاری کم، ارتفاع ردیف پایدار، بدون فضای هدر تبلیغاتی.
- **جدول‌محور (Table-first)**: جدول به‌عنوان عنصر اصلی صفحات سند و گردش کار.
- **ساده و مدرن**: الگوهای آشنا Ant/Tailwind، بدون blob/gradient تزئینی.
- **تم روشن اول**: پس‌زمینه خنثی روشن، سطح‌ها با سفید/خاکستری بسیار ملایم.
- **کارت‌ها**: شعاع گوشه حداکثر ۸ پیکسل.

## الگوهای ترجیحی

- App shell با سایدبار و تاپ‌بار فشرده.
- نوار فیلتر/ابزار بالای جدول با input، select، دکمه اکشن و آیکون.
- ردیف آمار کوتاه (summary rail) بالای جدول.
- تگ‌های وضعیت (status badges) با رنگ‌های معنادار.
- تب‌ها / segmented controls برای جابجایی بین نماها.
- پنل جزئیات/حسابرسی کنار جدول برای گردش کار سند.

## الگوهای غیرمجاز

- هیروهای تبلیغاتی با تصویر/gradient.
- blob/bokeh SVG تزئینی.
- landing-page feel با کارت‌های بزرگ و فضای خالی زیاد.
- شعاع گوشه بیش از ۸ پیکسل.
