import Link from "next/link";
import { getOpportunitiesList } from "../adapters/frappe/get-opportunities-list";
import { opportunityListResponseSchema, type Opportunity } from "../model";
import { OpportunityStatusBadge } from "../components/opportunity-status-badge";
import { formatIrr } from "@/lib/jalali/format";
import { ListLoadErrorState } from "@/components/ui/list-load-error-state";
import { crmCopy } from "../copy";

export async function PipelineScreen() {
  let opportunities: Opportunity[] = [];
  let loadError: unknown = null;

  try {
    const raw = await getOpportunitiesList({ status: "Open", limit: 500 });
    const parsed = opportunityListResponseSchema.parse({ data: raw });
    opportunities = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={crmCopy.pipeline.title}
        entityLabel="پایپ‌لاین"
        sourceLabel="Opportunity"
        retryHref="/crm/pipeline"
      />
    );
  }

  // Group by sales stage
  const stagesMap = new Map<
    string,
    { stage: string; opportunities: typeof opportunities; totalAmount: number; avgProbability: number }
  >();

  for (const opp of opportunities) {
    const stage = opp.sales_stage || "بدون مرحله";
    if (!stagesMap.has(stage)) {
      stagesMap.set(stage, { stage, opportunities: [], totalAmount: 0, avgProbability: 0 });
    }
    const group = stagesMap.get(stage)!;
    group.opportunities.push(opp);
    group.totalAmount += opp.opportunity_amount || 0;
    group.avgProbability += opp.probability || 0;
  }

  for (const group of stagesMap.values()) {
    group.avgProbability = group.opportunities.length > 0
      ? Math.round(group.avgProbability / group.opportunities.length)
      : 0;
  }

  const stages = Array.from(stagesMap.values());
  const totalRevenue = opportunities.reduce((sum, o) => sum + (o.opportunity_amount || 0), 0);
  const weightedForecast = opportunities.reduce(
    (sum, o) => sum + (o.opportunity_amount || 0) * ((o.probability || 0) / 100),
    0,
  );

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold">{crmCopy.pipeline.title}</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-xs text-text-muted">{crmCopy.pipeline.total_opportunities}</p>
          <p className="mt-1 text-2xl font-semibold">{opportunities.length}</p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-xs text-text-muted">{crmCopy.pipeline.total_revenue}</p>
          <p className="mt-1 text-2xl font-semibold">{formatIrr(totalRevenue)}</p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-xs text-text-muted">{crmCopy.pipeline.weighted_forecast}</p>
          <p className="mt-1 text-2xl font-semibold">{formatIrr(Math.round(weightedForecast))}</p>
        </div>
      </div>

      {stages.length === 0 ? (
        <p className="py-16 text-center text-sm text-text-muted">فرصت فعالی وجود ندارد.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {stages.map((group) => (
            <div key={group.stage} className="rounded-lg border border-border bg-surface">
              <div className="border-b border-border bg-surface-subtle px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{group.stage}</span>
                  <span className="rounded-md bg-accent px-2 py-0.5 text-xs text-white">
                    {group.opportunities.length}
                  </span>
                </div>
                <div className="mt-1 text-xs text-text-soft">
                  {formatIrr(group.totalAmount)} — میانگین {group.avgProbability}%
                </div>
              </div>
              <div className="space-y-2 p-3">
                {group.opportunities.map((opp) => (
                  <Link
                    key={opp.name}
                    href={`/crm/opportunities/${encodeURIComponent(opp.name)}`}
                    className="block rounded-md border border-border bg-page p-3 transition-colors hover:bg-surface-subtle"
                  >
                    <div className="flex items-center justify-between">
                      <span className="truncate text-sm font-medium">
                        {opp.customer_name || opp.title || opp.name}
                      </span>
                    </div>
                    {opp.opportunity_amount !== undefined && opp.opportunity_amount > 0 && (
                      <p className="mt-1 text-xs font-medium text-text">
                        {formatIrr(opp.opportunity_amount)}
                      </p>
                    )}
                    <div className="mt-1 flex items-center gap-2">
                      <OpportunityStatusBadge status={opp.status} />
                      {opp.probability !== undefined && (
                        <span className="text-xs text-text-soft">{opp.probability}%</span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
