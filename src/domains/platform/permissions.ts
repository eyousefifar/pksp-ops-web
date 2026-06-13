export const platformModules = [
  { code: "CRM", labelFa: "مدیریت ارتباط با مشتری", href: "/crm/leads", requiredRoles: ["Sales User", "Sales Manager", "System Manager"] },
  { code: "CORR", labelFa: "مکاتبات", href: "/correspondence", requiredRoles: ["PKSP Correspondence User", "System Manager"] },
  { code: "DOC", labelFa: "مستندات", href: "/documents", requiredRoles: ["PKSP Document User", "System Manager"] },
  { code: "TASK", labelFa: "کارها", href: "/tasks", requiredRoles: ["PKSP Task User", "System Manager"] },
  { code: "MEET", labelFa: "جلسات", href: "/meetings", requiredRoles: ["PKSP Meeting User", "System Manager"] },
  { code: "HR", labelFa: "منابع انسانی", href: "/hr/leave", requiredRoles: ["PKSP HR User", "System Manager"] },
  { code: "PROJ", labelFa: "پروژه‌ها", href: "/projects", requiredRoles: ["PKSP Project User", "System Manager"] },
  { code: "REPORT", labelFa: "گزارش‌ها", href: "/reports", requiredRoles: ["PKSP Report User", "System Manager"] },
] as const;

export type PlatformModuleCode = (typeof platformModules)[number]["code"];

export type PlatformModuleAccess = {
  code: string;
  labelFa: string;
  href: string;
  canRead: boolean;
};

export function buildModuleAccess(roles: string[]): PlatformModuleAccess[] {
  const roleSet = new Set(roles);

  return platformModules.map((module) => ({
    code: module.code,
    labelFa: module.labelFa,
    href: module.href,
    canRead: module.requiredRoles.some((role) => roleSet.has(role)),
  }));
}

export function canReadModule(modules: PlatformModuleAccess[], code: string) {
  return modules.some((module) => module.code === code && module.canRead);
}

export function fixtureModuleAccess() {
  return platformModules.map((module) => ({
    code: module.code,
    labelFa: module.labelFa,
    href: module.href,
    canRead: true,
  }));
}
