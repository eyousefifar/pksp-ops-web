import { CustomerForm } from "../components/customer-form";
import { crmCopy } from "../copy";
import { getLinkFieldOptionsMap } from "@/lib/frappe/link-options";

export async function CustomerCreateScreen() {
  const linkOptions = await getLinkFieldOptionsMap({
    customerGroups: { doctype: "Customer Group" },
    territories: { doctype: "Territory" },
    users: { doctype: "User", labelField: "full_name" },
    currencies: { doctype: "Currency" },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{crmCopy.customer.create}</h1>
      <CustomerForm linkOptions={linkOptions} />
    </div>
  );
}
