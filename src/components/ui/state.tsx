import type { ReactNode } from "react";
import { AlertCircle, Lock, Loader2, SearchX } from "lucide-react";
import { cn } from "@/lib/utils";

type StateBlockProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  className?: string;
};

export function StateBlock({ title, description, icon, className }: StateBlockProps) {
  return (
    <div className={cn("grid min-h-36 place-items-center rounded-lg border border-border bg-surface p-6 text-center", className)}>
      <div className="grid justify-items-center gap-2">
        {icon ? <div className="flex h-10 w-10 items-center justify-center rounded-md bg-surface-subtle text-text-muted">{icon}</div> : null}
        <div className="text-sm font-semibold text-text">{title}</div>
        {description ? <div className="max-w-md text-sm text-text-muted">{description}</div> : null}
      </div>
    </div>
  );
}

export function EmptyState() {
  return <StateBlock title="موردی برای نمایش وجود ندارد." description="پس از ثبت اطلاعات، نتیجه در همین بخش دیده می‌شود." icon={<SearchX size={20} />} />;
}

export function LoadingState() {
  return <StateBlock title="در حال بارگذاری..." icon={<Loader2 size={20} className="animate-spin" />} />;
}

export function ErrorState() {
  return <StateBlock title="خطایی رخ داد." description="لطفا دوباره تلاش کنید یا موضوع را به پشتیبانی اطلاع دهید." icon={<AlertCircle size={20} />} />;
}

export function PermissionState() {
  return <StateBlock title="شما به این بخش دسترسی ندارید." description="اگر فکر می‌کنید این دسترسی لازم است، با مدیر سامانه هماهنگ کنید." icon={<Lock size={20} />} />;
}
