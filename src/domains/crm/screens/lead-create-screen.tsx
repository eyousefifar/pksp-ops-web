import { LeadForm } from "../components/lead-form";
import { crmCopy } from "../copy";
import { getLinkFieldOptionsMap } from "@/lib/frappe/link-options";

export async function LeadCreateScreen() {
  const linkOptions = await getLinkFieldOptionsMap({
    territories: { doctype: "Territory" },
    utmSources: { doctype: "UTM Source" },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{crmCopy.lead.create}</h1>
      <LeadForm linkOptions={linkOptions} />
    </div>
  );
}
