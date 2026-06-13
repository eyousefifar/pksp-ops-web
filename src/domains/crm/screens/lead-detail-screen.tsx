import Link from "next/link";
import { notFound } from "next/navigation";
import { getLeadDetail } from "../adapters/frappe/get-lead-detail";
import { getCommunicationsList } from "../adapters/frappe/get-communications-list";
import { leadSchema, communicationListResponseSchema, type Lead } from "../model";
import { LeadStatusBadge } from "../components/lead-status-badge";
import { ActivityTimeline } from "../components/activity-timeline";
import { CommunicationForm } from "../components/communication-form";
import { Button } from "@/components/ui/button";
import { DetailLoadErrorState, RelatedSectionErrorState } from "@/components/ui/detail-load-error-state";
import { crmCopy } from "../copy";
import { formatJalaliDateTime } from "@/lib/jalali/format";
import { Phone, Mail, MapPin, Globe, Building2, Edit, ArrowRightLeft } from "lucide-react";

interface LeadDetailScreenProps {
  name: string;
}

export async function LeadDetailScreen({ name }: LeadDetailScreenProps) {
  let lead: Lead | null = null;
  let communications: ReturnType<typeof communicationListResponseSchema.parse>["data"] = [];
  let communicationsError = false;

  try {
    const leadRaw = await getLeadDetail(name);
    lead = leadSchema.parse(leadRaw);
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="سرنخ" />;
  }

  if (!lead) {
    notFound();
  }

  try {
    const commsRaw = await getCommunicationsList({ referenceDoctype: "Lead", referenceName: name });
    communications = communicationListResponseSchema.parse({ data: commsRaw }).data;
  } catch {
    communicationsError = true;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold">{lead.lead_name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <LeadStatusBadge status={lead.status} />
            {lead.company_name && (
              <span className="flex items-center gap-1 text-sm text-text-muted">
                <Building2 size={14} />
                {lead.company_name}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/crm/opportunities/new?party=${encodeURIComponent(lead.name)}&from=Lead`}>
            <Button variant="primary" size="sm">
              <ArrowRightLeft size={14} className="ml-1" />
              {crmCopy.actions.convert_to_opportunity}
            </Button>
          </Link>
          <Link href={`/crm/leads/${encodeURIComponent(name)}/edit`}>
            <Button variant="secondary" size="sm">
              <Edit size={14} className="ml-1" />
              ویرایش
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2">
        {lead.email_id && (
          <div className="flex items-center gap-2 text-sm">
            <Mail size={16} className="text-text-muted" />
            <span>{lead.email_id}</span>
          </div>
        )}
        {lead.phone && (
          <div className="flex items-center gap-2 text-sm">
            <Phone size={16} className="text-text-muted" />
            <span>{lead.phone}</span>
          </div>
        )}
        {lead.mobile_no && (
          <div className="flex items-center gap-2 text-sm">
            <Phone size={16} className="text-text-muted" />
            <span>{lead.mobile_no}</span>
          </div>
        )}
        {lead.utm_source && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-text-muted">منبع:</span>
            <span>{lead.utm_source}</span>
          </div>
        )}
        {lead.territory && (
          <div className="flex items-center gap-2 text-sm">
            <MapPin size={16} className="text-text-muted" />
            <span>{lead.territory}</span>
          </div>
        )}
        {lead.industry && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-text-muted">صنعت:</span>
            <span>{lead.industry}</span>
          </div>
        )}
        {lead.website && (
          <div className="flex items-center gap-2 text-sm">
            <Globe size={16} className="text-text-muted" />
            <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
              {lead.website}
            </a>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-text-soft">
          <span>آخرین بروزرسانی:</span>
          <span>{formatJalaliDateTime(lead.modified)}</span>
        </div>
      </div>

      {lead.notes && lead.notes.length > 0 && (
        <div className="rounded-lg border border-border bg-surface p-4">
          <h3 className="mb-2 text-sm font-medium">یادداشت‌ها</h3>
          <ul className="list-inside list-disc text-sm text-text-muted">
            {lead.notes.map((note, index) => (
              <li key={index}>{note.note}</li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3 className="mb-3 text-sm font-medium">فعالیت‌ها</h3>
        <CommunicationForm referenceDoctype="Lead" referenceName={name} />
        <div className="mt-4">
          {communicationsError ? (
            <RelatedSectionErrorState title="فعالیت‌های سرنخ بارگذاری نشد." />
          ) : (
            <ActivityTimeline communications={communications} />
          )}
        </div>
      </div>
    </div>
  );
}
