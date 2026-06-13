export const hrCopy = {
  leave: {
    title: "درخواست مرخصی",
    subtitle: "ثبت و پیگیری درخواست‌های مرخصی",
    create: "ثبت درخواست مرخصی",
    edit: "ویرایش درخواست مرخصی",
    empty: {
      title: "درخواستی یافت نشد",
      description: "هنوز درخواست مرخصی ثبت نشده است.",
      actionLabel: "ثبت درخواست جدید",
    },
    statuses: {
      Draft: "پیش‌نویس",
      Open: "در انتظار تایید",
      Approved: "تایید شده",
      Rejected: "رد شده",
      Cancelled: "لغو شده",
    } as Record<string, string>,
    types: {
      "Casual Leave": "مرخصی استحقاقی",
      "Sick Leave": "مرخصی استعلاجی",
      "Annual Leave": "مرخصی سالانه",
      "Unpaid Leave": "مرخصی بدون حقوق",
      Other: "سایر",
    } as Record<string, string>,
    fields: {
      employee: "کارمند",
      employee_name: "نام کارمند",
      leave_type: "نوع مرخصی",
      from_date: "تاریخ شروع",
      to_date: "تاریخ پایان",
      half_day: "نیم روز",
      total_leave_days: "تعداد روز",
      reason: "دلیل",
      status: "وضعیت",
      leave_approver: "تایید کننده",
    },
  },
};
