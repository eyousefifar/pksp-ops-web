import { notFound } from "next/navigation";
import { getOpportunityDetail } from "../adapters/frappe/get-opportunity-detail";
import { getCommunicationsList } from "../adapters/frappe/get-communications-list";
import { opportunitySchema, communicationListResponseSchema, type Opportunity } from "../model";
import { OpportunityStatusBadge } from "../components/opportunity-status-badge";
import { ActivityTimeline } from "../components/activity-timeline";
import { CommunicationForm } from "../components/communication-form";
import { DetailLoadErrorState, RelatedSectionErrorState } from "@/components/ui/detail-load-error-state";
import { formatJalaliDateTime, formatIrr } from "@/lib/jalali/format";
import { Calendar, TrendingUp, User } from "lucide-react";

interface OpportunityDetailScreenProps {
  name: string;
}

export async function OpportunityDetailScreen({ name }: OpportunityDetailScreenProps) {
  let opportunity: Opportunity | null = null;
  let communications: ReturnType<typeof communicationListResponseSchema.parse>["data"] = [];
  let communicationsError = false;

  try {
    const oppRaw = await getOpportunityDetail(name);
    opportunity = opportunitySchema.parse(oppRaw);
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="فرصت" />;
  }

  if (!opportunity) {
    notFound();
  }

  try {
    const commsRaw = await getCommunicationsList({ referenceDoctype: "Opportunity", referenceName: name });
    communications = communicationListResponseSchema.parse({ data: commsRaw }).data;
  } catch {
    communicationsError = true;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold">
            {opportunity.customer_name || opportunity.title || opportunity.name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <OpportunityStatusBadge status={opportunity.status} />
            {opportunity.sales_stage && (
              <span className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 text-xs text-text-muted">
                {opportunity.sales_stage}
              </span>
            )}
          </div>
        </div>
        {/* QA-017: hide edit until an implemented opportunity edit route exists. */}
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2">
        {opportunity.opportunity_amount !== undefined && opportunity.opportunity_amount > 0 && (
          <div className="flex items-center gap-2 text-sm font-medium">
            <TrendingUp size={16} className="text-text-muted" />
            <span>{formatIrr(opportunity.opportunity_amount)}</span>
          </div>
        )}
        {opportunity.probability !== undefined && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-text-muted">احتمال موفقیت:</span>
            <span>{opportunity.probability}%</span>
          </div>
        )}
        {opportunity.expected_closing && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar size={16} className="text-text-muted" />
            <span>تاریخ پیش‌بینی: {opportunity.expected_closing}</span>
          </div>
        )}
        {opportunity.contact_person && (
          <div className="flex items-center gap-2 text-sm">
            <User size={16} className="text-text-muted" />
            <span>{opportunity.contact_person}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-text-soft">
          <span>آخرین بروزرسانی:</span>
          <span>{formatJalaliDateTime(opportunity.modified)}</span>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-medium">فعالیت‌ها</h3>
        <CommunicationForm referenceDoctype="Opportunity" referenceName={name} />
        <div className="mt-4">
          {communicationsError ? (
            <RelatedSectionErrorState title="فعالیت‌های فرصت بارگذاری نشد." />
          ) : (
            <ActivityTimeline communications={communications} />
          )}
        </div>
      </div>
    </div>
  );
}
