export const attendanceCopy = {
  title: "حضور و غیاب",
  subtitle: "مدیریت ثبت حضور و غیاب کارمندان",
  create: "ثبت حضور و غیاب",
  edit: "ویرایش حضور و غیاب",
  empty: {
    title: "رکوردی یافت نشد",
    description:
      "هنوز رکورد حضور و غیابی ثبت نشده است. با کلیک روی دکمه زیر اولین رکورد را ایجاد کنید.",
    actionLabel: "ثبت رکورد جدید",
  },
  statuses: {
    Present: "حاضر",
    Absent: "غایب",
    "On Leave": "مرخصی",
    "Half Day": "نیم‌روز",
    "Work From Home": "دورکاری",
  } as Record<string, string>,
  fields: {
    employee: "کارمند",
    employee_name: "نام کارمند",
    attendance_date: "تاریخ",
    status: "وضعیت",
    shift: "شیفت",
    in_time: "ساعت ورود",
    out_time: "ساعت خروج",
    working_hours: "ساعت کاری",
    leave_type: "نوع مرخصی",
    remarks: "توضیحات",
  },
  actions: {
    back: "بازگشت",
  },
};
