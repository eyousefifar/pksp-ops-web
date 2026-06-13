import { OpportunityForm } from "../components/opportunity-form";
import { crmCopy } from "../copy";
import { getLinkFieldOptionsMap } from "@/lib/frappe/link-options";

interface OpportunityCreateScreenProps {
  partyName?: string;
  opportunityFrom?: "Lead" | "Customer";
}

export async function OpportunityCreateScreen({ partyName, opportunityFrom = "Lead" }: OpportunityCreateScreenProps) {
  const partyDoctype = opportunityFrom === "Customer" ? "Customer" : "Lead";
  const partyLabelField = opportunityFrom === "Customer" ? "customer_name" : "lead_name";
  const linkOptions = await getLinkFieldOptionsMap({
    parties: { doctype: partyDoctype, labelField: partyLabelField, limit: 50, orderBy: "modified desc" },
    opportunityTypes: { doctype: "Opportunity Type" },
    salesStages: { doctype: "Sales Stage" },
    currencies: { doctype: "Currency" },
    utmSources: { doctype: "UTM Source" },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{crmCopy.opportunity.create}</h1>
      <OpportunityForm partyName={partyName} opportunityFrom={opportunityFrom} linkOptions={linkOptions} />
    </div>
  );
}
