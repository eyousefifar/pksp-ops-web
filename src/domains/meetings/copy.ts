export const meetingCopy = {
  title: "جلسات",
  subtitle: "مدیریت جلسات و مصوبات",
  create: "ثبت جلسه جدید",
  edit: "ویرایش جلسه",
  empty: {
    title: "جلسه‌ای یافت نشد",
    description: "هنوز جلسه‌ای ثبت نشده است. با کلیک روی دکمه زیر اولین جلسه را ایجاد کنید.",
    actionLabel: "ثبت جلسه جدید",
  },
  statuses: {
    Open: "باز",
    Completed: "تکمیل شده",
    Closed: "بسته",
    Cancelled: "لغو شده",
  } as Record<string, string>,
  categories: {
    Event: "رویداد",
    Meeting: "جلسه",
    Call: "تماس",
    "Sent/Received Email": "ایمیل",
    Other: "سایر",
  } as Record<string, string>,
  types: {
    Private: "خصوصی",
    Public: "عمومی",
  } as Record<string, string>,
  fields: {
    subject: "موضوع",
    category: "دسته‌بندی",
    type: "نوع",
    starts_on: "زمان شروع",
    ends_on: "زمان پایان",
    location: "مکان",
    description: "توضیحات",
    all_day: "تمام روز",
    status: "وضعیت",
  },
};
