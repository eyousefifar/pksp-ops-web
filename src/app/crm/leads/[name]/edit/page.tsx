import { LeadForm } from "@/domains/crm/components/lead-form";
import { getLeadDetail } from "@/domains/crm/adapters/frappe/get-lead-detail";
import { leadSchema } from "@/domains/crm/model";
import { notFound } from "next/navigation";
import { getLinkFieldOptionsMap } from "@/lib/frappe/link-options";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function LeadEditPage({ params }: PageProps) {
  const { name } = await params;
  let lead: ReturnType<typeof leadSchema.parse> | null = null;

  try {
    const raw = await getLeadDetail(decodeURIComponent(name));
    lead = leadSchema.parse(raw);
  } catch {
    notFound();
  }

  if (!lead) {
    notFound();
  }

  const { notes: _notes, ...rest } = lead;
  void _notes;
  const linkOptions = await getLinkFieldOptionsMap({
    territories: { doctype: "Territory" },
    utmSources: { doctype: "UTM Source" },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">ویرایش سرنخ</h1>
      <LeadForm initialData={{ ...rest, name: lead.name }} linkOptions={linkOptions} />
    </div>
  );
}
