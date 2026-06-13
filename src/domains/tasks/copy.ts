export const taskCopy = {
  title: "کارها",
  subtitle: "مدیریت وظایف و پیگیری اقدامات",
  create: "ثبت وظیفه جدید",
  edit: "ویرایش وظیفه",
  empty: {
    title: "وظیفه‌ای یافت نشد",
    description: "هنوز وظیفه‌ای ثبت نشده است. با کلیک روی دکمه زیر اولین وظیفه را ایجاد کنید.",
    actionLabel: "ثبت وظیفه جدید",
  },
  list: {
    myTasks: "وظایف من",
    assignedByMe: "محول شده توسط من",
    allTasks: "همه وظایف",
    overdue: "سررسید گذشته",
  },
  statuses: {
    Open: "باز",
    Closed: "بسته",
    Cancelled: "لغو شده",
  } as Record<string, string>,
  priorities: {
    Low: "پایین",
    Medium: "متوسط",
    High: "بالا",
  } as Record<string, string>,
  fields: {
    description: "شرح وظیفه",
    status: "وضعیت",
    priority: "اولویت",
    date: "تاریخ سررسید",
    allocated_to: "محول به",
    assigned_by: "محول کننده",
    reference: "مرجع",
    reference_name: "نام مرجع",
  },
  actions: {
    markComplete: "علامت‌گذاری بعنوان انجام شده",
    reopen: "بازگشایی",
    cancel: "لغو",
  },
};
